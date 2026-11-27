//======================================================
// apps/api/src/master/pricing-addon/pricing-addon.service.ts
//======================================================

import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import {
  PricingAddonRepository,
} from "./repositories/pricing-addon.repository";

import {
  CreatePricingAddonDto,
} from "./dto/create-pricing-addon.dto";

import {
  UpdatePricingAddonDto,
} from "./dto/update-pricing-addon.dto";

import {
  AddonModuleRepository,
} from "../addon-modules/repositories/addon-module.repository";


/* =====================================================
   SERVICE
===================================================== */

@Injectable()
export class PricingAddonService {

  constructor(
    private readonly repository:
      PricingAddonRepository,

    private readonly addonModuleRepository:
      AddonModuleRepository,
  ) {}


  /* ===================================================
     PUBLIC PRICING

     Dipakai onboarding.

     Hanya pricing:
       - aktif
       - addon module aktif

     Source pricing:
       master.pricing_addon_modules

     Relation:
       pricing.addon_module_id
              ↓
       master.addon_modules.id
  =================================================== */

  async getPublicPricing() {

    return this.repository.findAll(
      false,
    );

  }


  /* ===================================================
     ADMIN LIST

     Default:
       includeInactive = true

     Admin dapat melihat pricing
     aktif maupun inactive.
  =================================================== */

  async findAll(
    includeInactive = true,
  ) {

    return this.repository.findAll(
      includeInactive,
    );

  }


  /* ===================================================
     FIND ONE
  =================================================== */

  async findOne(
    id: string,
  ) {

    if (
      !id?.trim()
    ) {

      throw new BadRequestException(
        "ID pricing addon wajib diisi.",
      );

    }


    const pricing =
      await this.repository.findById(
        id,
      );


    if (!pricing) {

      throw new NotFoundException(
        "Pricing addon tidak ditemukan.",
      );

    }


    return pricing;

  }


  /* ===================================================
     FIND BY MODULE

     GET:
       /master/pricing-addon/module/:moduleId

     Module harus benar-benar ada
     dan aktif.
  =================================================== */

  async findByModule(
    addonModuleId: string,
    includeInactive = false,
  ) {

    await this.validateAddonModule(
      addonModuleId,
    );


    return this.repository.findByModule(
      addonModuleId,
      includeInactive,
    );

  }


  /* ===================================================
     CREATE

     FLOW:

     core.menus.module
          ↓
     /master/addon-modules/resolve
          ↓
     master.addon_modules.id
          ↓
     POST /master/pricing-addon
          ↓
     master.pricing_addon_modules

     PENTING:

     Service ini TIDAK membuat UUID
     addon module.

     Resolver addon module adalah
     tanggung jawab AddonModuleService.
  =================================================== */

  async create(
    dto: CreatePricingAddonDto,
  ) {

    /* ===============================================
       VALIDATE ADDON MODULE
    =============================================== */

    const addonModule =
      await this.validateAddonModule(
        dto.addon_module_id,
      );


    /*
     * Pastikan addon module yang digunakan
     * masih aktif.
     */

    if (
      addonModule.is_active !==
      true
    ) {

      throw new BadRequestException(
        "Addon module tidak aktif.",
      );

    }


    /* ===============================================
       BILLING CYCLE
    =============================================== */

    const billingCycle =
      (
        dto.billing_cycle ??
        "YEARLY"
      ).toUpperCase() as
        | "MONTHLY"
        | "YEARLY";


    /* ===============================================
       DUPLICATE CHECK
       
       Satu addon module hanya boleh
       mempunyai satu pricing untuk
       setiap billing cycle.
    =============================================== */

    const existing =
      await this.repository
        .findByModuleAndCycle(
          dto.addon_module_id,
          billingCycle,
        );


    if (
      existing
    ) {

      /*
       * Jika record lama inactive,
       * jangan membuat record baru.
       *
       * Gunakan update untuk mengaktifkan
       * kembali record tersebut.
       */

      if (
        existing.is_active !==
        true
      ) {

        const price =
          Number(
            dto.price,
          );


        const discountRp =
          Number(
            dto.discount_rp ??
            0,
          );


        const discountPct =
          Number(
            dto.discount_pct ??
            0,
          );


        const finalPrice =
          this.calculateFinalPrice(
            price,
            discountRp,
            discountPct,
          );


        if (
          dto.final_price !==
          finalPrice
        ) {

          throw new BadRequestException(
            `Final price tidak sesuai. Nilai yang benar adalah ${finalPrice}.`,
          );

        }


        return this.repository.update(
          existing.id,
          {

            addon_module_id:
              dto.addon_module_id,

            price,

            discount_rp:
              discountRp,

            discount_pct:
              discountPct,

            final_price:
              finalPrice,

            billing_cycle:
              billingCycle,

            is_active:
              dto.is_active ??
              true,

          },
        );

      }


      throw new ConflictException(
        `Pricing ${billingCycle} untuk addon module ini sudah ada.`,
      );

    }


    /* ===============================================
       PRICE
    =============================================== */

    const price =
      Number(
        dto.price,
      );


    const discountRp =
      Number(
        dto.discount_rp ??
        0,
      );


    const discountPct =
      Number(
        dto.discount_pct ??
        0,
      );


    /* ===============================================
       CALCULATE FINAL PRICE
    =============================================== */

    const calculatedFinalPrice =
      this.calculateFinalPrice(
        price,
        discountRp,
        discountPct,
      );


    /* ===============================================
       VALIDATE FINAL PRICE
       
       Client boleh mengirim final_price,
       tetapi server tetap menjadi sumber
       perhitungan.
    =============================================== */

    if (
      dto.final_price !==
      calculatedFinalPrice
    ) {

      throw new BadRequestException(
        `Final price tidak sesuai. Nilai yang benar adalah ${calculatedFinalPrice}.`,
      );

    }


    /* ===============================================
       CREATE
    =============================================== */

    return this.repository.create({

      addon_module_id:
        dto.addon_module_id,

      price,

      discount_rp:
        discountRp,

      discount_pct:
        discountPct,

      final_price:
        calculatedFinalPrice,

      billing_cycle:
        billingCycle,

      is_active:
        dto.is_active ??
        true,

    });

  }


  /* ===================================================
     UPDATE

     Update tetap menggunakan ID pricing.

     Tidak membuat record baru.

     Jika billing cycle atau addon module
     berubah, duplicate tetap dicegah.
  =================================================== */

  async update(
    id: string,
    dto: UpdatePricingAddonDto,
  ) {

    /* ===============================================
       EXISTING PRICING
    =============================================== */

    const existing =
      await this.findOne(
        id,
      );


    /* ===============================================
       ADDON MODULE
    =============================================== */

    const addonModuleId =
      dto.addon_module_id ??
      existing.addon_module_id;


    const addonModule =
      await this.validateAddonModule(
        addonModuleId,
      );


    if (
      addonModule.is_active !==
      true
    ) {

      throw new BadRequestException(
        "Addon module tidak aktif.",
      );

    }


    /* ===============================================
       BILLING CYCLE
    =============================================== */

    const billingCycle =
      (
        dto.billing_cycle ??
        existing.billing_cycle
      ).toUpperCase() as
        | "MONTHLY"
        | "YEARLY";


    /* ===============================================
       DUPLICATE CHECK
    =============================================== */

    const duplicate =
      await this.repository
        .findByModuleAndCycle(
          addonModuleId,
          billingCycle,
        );


    if (
      duplicate &&
      duplicate.id !== id
    ) {

      throw new ConflictException(
        `Pricing ${billingCycle} untuk addon module ini sudah ada.`,
      );

    }


    /* ===============================================
       PRICE
    =============================================== */

    const price =
      dto.price ??
      Number(
        existing.price,
      );


    /* ===============================================
       DISCOUNT RP
    =============================================== */

    const discountRp =
      dto.discount_rp ??
      Number(
        existing.discount_rp ??
        0,
      );


    /* ===============================================
       DISCOUNT %
    =============================================== */

    const discountPct =
      dto.discount_pct ??
      Number(
        existing.discount_pct ??
        0,
      );


    /* ===============================================
       CALCULATE FINAL PRICE
    =============================================== */

    const finalPrice =
      this.calculateFinalPrice(
        price,
        discountRp,
        discountPct,
      );


    /* ===============================================
       VALIDATE CLIENT FINAL PRICE
    =============================================== */

    if (
      dto.final_price !==
        undefined &&
      dto.final_price !==
        finalPrice
    ) {

      throw new BadRequestException(
        `Final price tidak sesuai. Nilai yang benar adalah ${finalPrice}.`,
      );

    }


    /* ===============================================
       UPDATE
    =============================================== */

    const updated =
      await this.repository.update(
        id,
        {

          addon_module_id:
            addonModuleId,

          price,

          discount_rp:
            discountRp,

          discount_pct:
            discountPct,

          final_price:
            finalPrice,

          billing_cycle:
            billingCycle,

          is_active:
            dto.is_active,

        },
      );


    if (
      !updated
    ) {

      throw new NotFoundException(
        "Pricing addon tidak ditemukan.",
      );

    }


    return updated;

  }


  /* ===================================================
     DEACTIVATE

     Soft delete.

     Hanya pricing yang dinonaktifkan.

     Tidak menghapus:
       - core.menus
       - master.addon_modules
  =================================================== */

  async deactivate(
    id: string,
  ) {

    await this.findOne(
      id,
    );


    const result =
      await this.repository.deactivate(
        id,
      );


    if (
      !result
    ) {

      throw new NotFoundException(
        "Pricing addon tidak ditemukan.",
      );

    }


    return result;

  }


  /* ===================================================
     VALIDATE ADDON MODULE

     Source:
       master.addon_modules

     Relasi:
       pricing.addon_module_id
            ↓
       addon_modules.id

     Catatan:

     Pembentukan addon module dilakukan
     oleh AddonModuleService berdasarkan:

       core.menus.module
  =================================================== */

  private async validateAddonModule(
    addonModuleId: string,
  ) {

    if (
      !addonModuleId?.trim()
    ) {

      throw new BadRequestException(
        "Addon module wajib dipilih.",
      );

    }


    const module =
      await this.addonModuleRepository
        .findById(
          addonModuleId,
        );


    if (
      !module
    ) {

      throw new NotFoundException(
        "Addon module tidak ditemukan.",
      );

    }


    return module;

  }


  /* ===================================================
     CALCULATE FINAL PRICE

     Urutan:

       1. Harga dasar
       2. Kurangi discount_rp
       3. Kurangi discount_pct
       4. Tidak boleh negatif
       5. Dibulatkan integer

     Contoh:

       price        = 1.000.000
       discount_rp  = 100.000
       discount_pct = 10%

       1.000.000 - 100.000
       = 900.000

       900.000 - 10%
       = 810.000
  =================================================== */

  private calculateFinalPrice(
    price: number,
    discountRp = 0,
    discountPct = 0,
  ): number {

    /* ===============================================
       PRICE
    =============================================== */

    if (
      !Number.isFinite(
        price,
      )
    ) {

      throw new BadRequestException(
        "Harga harus berupa angka.",
      );

    }


    if (
      price < 0
    ) {

      throw new BadRequestException(
        "Harga tidak boleh negatif.",
      );

    }


    /* ===============================================
       DISCOUNT RP
    =============================================== */

    if (
      !Number.isFinite(
        discountRp,
      )
    ) {

      throw new BadRequestException(
        "Diskon rupiah harus berupa angka.",
      );

    }


    if (
      discountRp < 0
    ) {

      throw new BadRequestException(
        "Diskon rupiah tidak boleh negatif.",
      );

    }


    /* ===============================================
       DISCOUNT PERCENT
    =============================================== */

    if (
      !Number.isFinite(
        discountPct,
      )
    ) {

      throw new BadRequestException(
        "Diskon persen harus berupa angka.",
      );

    }


    if (
      discountPct < 0 ||
      discountPct > 100
    ) {

      throw new BadRequestException(
        "Diskon persen harus berada antara 0 sampai 100.",
      );

    }


    /* ===============================================
       BASE
    =============================================== */

    let result =
      price;


    /* ===============================================
       DISCOUNT RP
    =============================================== */

    result -=
      discountRp;


    /*
     * Harga tidak boleh negatif.
     */

    result =
      Math.max(
        result,
        0,
      );


    /* ===============================================
       DISCOUNT %
    =============================================== */

    if (
      discountPct > 0
    ) {

      result =
        result -
        (
          result *
          discountPct /
          100
        );

    }


    /* ===============================================
       FINAL
    =============================================== */

    return Math.max(
      Math.round(
        result,
      ),
      0,
    );

  }

}