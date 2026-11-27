//======================================================
// apps/api/src/master/addon-modules/addon-module.service.ts
//======================================================

import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import {
  AddonModuleRepository,
} from "./repositories/addon-module.repository";

import {
  CreateAddonModuleDto,
} from "./dto/create-addon-module.dto";

import {
  UpdateAddonModuleDto,
} from "./dto/update-addon-module.dto";


/* =====================================================
   SERVICE
===================================================== */

@Injectable()
export class AddonModuleService {

  constructor(
    private readonly repository:
      AddonModuleRepository,
  ) {}


  /* ===================================================
     PUBLIC LIST
  =================================================== */

  async getPublicModules() {

    return this.repository.findAll(
      false,
    );

  }


  /* ===================================================
     ADMIN LIST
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

    if (!id?.trim()) {

      throw new BadRequestException(
        "ID addon module wajib diisi.",
      );

    }


    const module =
      await this.repository.findById(
        id,
      );


    if (!module) {

      throw new NotFoundException(
        "Addon module tidak ditemukan.",
      );

    }


    return module;

  }


  /* ===================================================
     FIND BY KODE
  =================================================== */

  async findByKode(
    kode: string,
  ) {

    if (!kode?.trim()) {

      throw new BadRequestException(
        "Kode addon module wajib diisi.",
      );

    }


    return this.repository.findByKode(
      kode
        .trim()
        .toUpperCase(),
    );

  }


  /* ===================================================
     FIND BY MODULE KEY
     
     module_key berasal dari:
     
     core.menus.module
  =================================================== */

  async findByModuleKey(
    moduleKey: string,
  ) {

    const normalizedKey =
      this.normalizeModuleKey(
        moduleKey,
      );


    if (!normalizedKey) {

      throw new BadRequestException(
        "Module key wajib diisi.",
      );

    }


    return this.repository.findByModuleKey(
      normalizedKey,
    );

  }


  /* ===================================================
     GET OR CREATE BY MODULE KEY
     
     Ini resolver utama untuk pricing addon.
     
     Alur:
     
     core.menus.module
          ↓
     module_key
          ↓
     master.addon_modules
     
     Jika belum ada:
          ↓
     otomatis dibuat
     
     Dengan demikian menu baru level 4
     tidak perlu dibuat manual lagi di
     master.addon_modules.
  =================================================== */

  async getOrCreateByModuleKey(
    moduleKey: string,
    data?: {
      kode?: string;
      nama?: string;
      description?: string | null;
      icon?: string | null;
    },
  ) {

    const normalizedKey =
      this.normalizeModuleKey(
        moduleKey,
      );


    if (!normalizedKey) {

      throw new BadRequestException(
        "Module key wajib diisi.",
      );

    }


    /* ===============================================
       SUDAH ADA
    =============================================== */

    const existing =
      await this.repository.findByModuleKey(
        normalizedKey,
      );


    if (existing) {

      /*
       * Jika inactive, aktifkan kembali.
       * Karena menu masih aktif berarti
       * addon module harus dapat digunakan.
       */

      if (
        existing.is_active !== true
      ) {

        const reactivated =
          await this.repository.update(
            existing.id,
            {
              is_active: true,
            },
          );


        return (
          reactivated ??
          existing
        );

      }


      return existing;

    }


    /* ===============================================
       BELUM ADA
       
       Generate kode dari module_key
       jika caller tidak memberikan kode.
    =============================================== */

    const kode =
      this.buildAddonKode(
        data?.kode ??
          normalizedKey,
      );


    const existingKode =
      await this.repository.findByKode(
        kode,
      );


    if (existingKode) {

      /*
       * Kode sudah digunakan tetapi
       * module_key berbeda.
       *
       * Jangan mengambil record yang salah.
       */

      throw new ConflictException(
        `Kode addon module ${kode} sudah digunakan oleh module lain.`,
      );

    }


    /* ===============================================
       CREATE
    =============================================== */

    return this.repository.create({

      kode,

      nama:
        data?.nama?.trim() ||
        this.buildAddonName(
          normalizedKey,
        ),

      description:
        data?.description?.trim() ??
        null,

      icon:
        data?.icon?.trim() ??
        null,

      module_key:
        normalizedKey,

      is_active:
        true,

    });

  }


  /* ===================================================
     CREATE
     
     CREATE manual tetap tersedia untuk admin.
     
     Tetapi module_key tetap dinormalisasi dan
     menjadi identifier utama.
  =================================================== */

  async create(
    dto: CreateAddonModuleDto,
  ) {

    const kode =
      dto.kode
        .trim()
        .toUpperCase();


    const existingKode =
      await this.repository.findByKode(
        kode,
      );


    if (existingKode) {

      throw new ConflictException(
        `Addon module dengan kode ${kode} sudah ada.`,
      );

    }


    const moduleKey =
      this.normalizeModuleKey(
        dto.module_key,
      );


    if (!moduleKey) {

      throw new BadRequestException(
        "Module key wajib diisi dan harus mengikuti core.menus.module.",
      );

    }


    const existingKey =
      await this.repository.findByModuleKey(
        moduleKey,
      );


    if (existingKey) {

      throw new ConflictException(
        `Module key ${moduleKey} sudah digunakan.`,
      );

    }


    return this.repository.create({

      kode,

      nama:
        dto.nama.trim(),

      description:
        dto.description?.trim() ??
        null,

      icon:
        dto.icon?.trim() ??
        null,

      module_key:
        moduleKey,

      is_active:
        dto.is_active ??
        true,

    });

  }


  /* ===================================================
     UPDATE
  =================================================== */

  async update(
    id: string,
    dto: UpdateAddonModuleDto,
  ) {

    await this.findOne(
      id,
    );


    let kode:
      string | undefined;


    if (
      dto.kode !==
      undefined
    ) {

      kode =
        dto.kode
          .trim()
          .toUpperCase();


      if (!kode) {

        throw new BadRequestException(
          "Kode addon module tidak boleh kosong.",
        );

      }


      const existing =
        await this.repository.findByKode(
          kode,
        );


      if (
        existing &&
        existing.id !== id
      ) {

        throw new ConflictException(
          `Addon module dengan kode ${kode} sudah ada.`,
        );

      }

    }


    let moduleKey:
      string | undefined;


    if (
      dto.module_key !==
      undefined
    ) {

      moduleKey =
        this.normalizeModuleKey(
          dto.module_key,
        );


      if (!moduleKey) {

        throw new BadRequestException(
          "Module key tidak boleh kosong.",
        );

      }


      const existing =
        await this.repository.findByModuleKey(
          moduleKey,
        );


      if (
        existing &&
        existing.id !== id
      ) {

        throw new ConflictException(
          `Module key ${moduleKey} sudah digunakan.`,
        );

      }

    }


    const updated =
      await this.repository.update(
        id,
        {

          kode,

          nama:
            dto.nama !==
            undefined
              ? dto.nama.trim()
              : undefined,

          description:
            dto.description !==
            undefined
              ? dto.description.trim()
              : undefined,

          icon:
            dto.icon !==
            undefined
              ? dto.icon.trim()
              : undefined,

          module_key:
            moduleKey,

          is_active:
            dto.is_active,

        },
      );


    if (!updated) {

      throw new NotFoundException(
        "Addon module tidak ditemukan.",
      );

    }


    return updated;

  }


  /* ===================================================
     DEACTIVATE
  =================================================== */

  async deactivate(
    id: string,
  ) {

    await this.findOne(
      id,
    );


    const updated =
      await this.repository.deactivate(
        id,
      );


    if (!updated) {

      throw new NotFoundException(
        "Addon module tidak ditemukan.",
      );

    }


    return updated;

  }


  /* ===================================================
     NORMALIZE MODULE KEY
     
     core.menus.module:
     
       "Approvals-Center"
     
     menjadi:
     
       "approvals-center"
  =================================================== */

  private normalizeModuleKey(
    moduleKey?:
      string | null,
  ): string {

    return (
      moduleKey
        ?.trim()
        .toLowerCase()
        .replace(/\s+/g, "-")
        .trim() ??
      ""
    );

  }


  /* ===================================================
     BUILD ADDON KODE
     
     Contoh:
     
     approvals-center
          ↓
     APPROVALS_CENTER
  =================================================== */

  private buildAddonKode(
    moduleKey: string,
  ): string {

    const kode =
      moduleKey
        .trim()
        .toUpperCase()
        .replace(
          /[^A-Z0-9]+/g,
          "_",
        )
        .replace(
          /^_+|_+$/g,
          "",
        );


    return kode.slice(
      0,
      50,
    );

  }


  /* ===================================================
     BUILD ADDON NAME
     
     Contoh:
     
     approvals-center
          ↓
     Approvals Center
  =================================================== */

  private buildAddonName(
    moduleKey: string,
  ): string {

    return moduleKey
      .split("-")
      .filter(Boolean)
      .map(
        part =>
          part.charAt(0).toUpperCase() +
          part.slice(1),
      )
      .join(" ");

  }

}