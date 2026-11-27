//============================================================================
// apps/api/src/productions/brand-configuration/brand-configuration.service.ts
//============================================================================

import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { InjectRepository } from "@nestjs/typeorm";
import { IsNull, Repository } from "typeorm";
import { BrandConfigurationEntity } from "./entities/brand-configuration.entity";
import { CreateBrandConfigurationDto } from "./dto/create-brand-configuration.dto";
import { UpdateBrandConfigurationDto } from "./dto/update-brand-configuration.dto";
import { CompanyUnitEntity } from "../../company-units/entities/company-units.entity";
import { BrandEntity } from "../../master/master-brands/entities/brand.entity";

@Injectable()
export class BrandConfigurationService {
  constructor(
    // ===================================================
    // BRAND CONFIGURATION
    // ===================================================

    @InjectRepository(
      BrandConfigurationEntity,
    )
    private readonly repo: Repository<BrandConfigurationEntity>,

    // ===================================================
    // COMPANY UNIT
    // ===================================================

    @InjectRepository(
      CompanyUnitEntity,
    )
    private readonly companyUnitRepo: Repository<CompanyUnitEntity>,

    // ===================================================
    // MASTER BRAND
    // ===================================================

    @InjectRepository(
      BrandEntity,
    )
    private readonly masterBrandRepo: Repository<BrandEntity>,
  ) {}

  // =====================================================
  // TENANT
  //
  // tenant_id = UUID
  // unit_uuid = NULL
  //
  // Tenant dapat:
  // - melihat brand
  // - membuat custom brand
  // - mengubah brand
  // - toggle brand
  // - menghapus brand
  // - apply master brand
  //
  // Default:
  // - TIDAK menghapus konfigurasi lama
  // - HANYA menambahkan Master Brand yang belum ada
  // =====================================================

  async findByTenant(
    tenantId: string,
  ) {
    this.validateTenantId(
      tenantId,
    );

    return this.repo.find({
      where: {
        tenant_id: tenantId,
        unit_uuid: IsNull(),
        is_active: true,
      },

      order: {
        name: "ASC",
      },
    });
  }

  // =====================================================
  // CREATE CUSTOM TENANT BRAND
  // =====================================================

  async createCustomForTenant(
    tenantId: string,
    dto: CreateBrandConfigurationDto,
  ) {
    this.validateTenantId(
      tenantId,
    );

    const name =
      this.normalizeName(
        dto.name,
      );

    await this.ensureTenantBrandNameAvailable(
      tenantId,
      name,
    );

    const configuration =
      this.repo.create({
        tenant_id: tenantId,
        unit_uuid: null,

        // Custom Tenant Brand
        master_brand_id: null,

        name,
        kode:
          dto.kode?.trim() || null,
        description:
          dto.description?.trim() || null,

        is_active: true,
      });

    return this.repo.save(
      configuration,
    );
  }

  // =====================================================
  // UPDATE TENANT BRAND
  // =====================================================

  async updateForTenant(
    tenantId: string,
    id: string,
    dto: UpdateBrandConfigurationDto,
  ) {
    this.validateTenantId(
      tenantId,
    );

    const configuration =
      await this.repo.findOne({
        where: {
          id,
          tenant_id: tenantId,
          unit_uuid: IsNull(),
        },
      });

    if (!configuration) {
      throw new NotFoundException(
        "Konfigurasi brand tenant tidak ditemukan",
      );
    }

    const name =
      this.normalizeName(
        dto.name,
      );

    if (
      name.toLowerCase() !==
      configuration.name.toLowerCase()
    ) {
      await this.ensureTenantBrandNameAvailable(
        tenantId,
        name,
        id,
      );
    }

    configuration.name =
      name;

    configuration.kode =
      dto.kode?.trim() || null;

    configuration.description =
      dto.description?.trim() || null;

    /*
     * PENTING:
     *
     * Jangan otomatis mengosongkan master_brand_id.
     *
     * Jika brand berasal dari Master melalui tombol Default,
     * hubungan:
     *
     * master_brand_id = master.id
     *
     * tetap dipertahankan.
     *
     * Jika brand memang custom:
     *
     * master_brand_id = NULL
     *
     * tetap NULL.
     */

    return this.repo.save(
      configuration,
    );
  }

  // =====================================================
  // APPLY MASTER DEFAULT → TENANT
  //
  // master.brands
  //       ↓
  // inventory.brand_configuration
  //
  // tenant_id = tenantId
  // unit_uuid = NULL
  // master_brand_id = master.id
  //
  // PERILAKU:
  // - Tidak menghapus konfigurasi Tenant.
  // - Tidak mengubah konfigurasi Tenant yang sudah ada.
  // - Hanya menambahkan Master Brand yang belum ada.
  // - Custom brand tetap aman.
  // - Master Brand yang sudah ada tidak dibuat duplikat.
  // =====================================================

  async applyMasterDefaultsForTenant(
    tenantId: string,
  ) {
    this.validateTenantId(
      tenantId,
    );

    // ===================================================
    // 1. AMBIL MASTER BRAND AKTIF
    // ===================================================

    const masterBrands =
      await this.masterBrandRepo.find({
        where: {
          is_active: true,
        },

        order: {
          name: "ASC",
        },
      });

    // ===================================================
    // 2. TIDAK ADA MASTER
    // ===================================================

    if (!masterBrands.length) {
      return this.findByTenant(
        tenantId,
      );
    }

    // ===================================================
    // 3. AMBIL SEMUA KONFIGURASI TENANT
    //
    // Jangan hanya mengambil is_active = true.
    //
    // Data inactive tetap dianggap sudah ada agar
    // tombol Default tidak membuat duplikat atau
    // mengaktifkan kembali data yang sengaja dimatikan.
    // ===================================================

    const existingConfigurations =
      await this.repo.find({
        where: {
          tenant_id: tenantId,
          unit_uuid: IsNull(),
        },
      });

    // ===================================================
    // 4. SET MASTER BRAND ID YANG SUDAH ADA
    // ===================================================

    const existingMasterBrandIds =
      new Set(
        existingConfigurations
          .filter(
            (configuration) =>
              configuration.master_brand_id !== null,
          )
          .map(
            (configuration) =>
              configuration.master_brand_id,
          ),
      );

    // ===================================================
    // 5. SET NAMA BRAND YANG SUDAH ADA
    //
    // Ini penting untuk mencegah:
    //
    // Custom "Nike"
    // +
    // Master "Nike"
    //
    // menjadi dua brand dengan nama yang sama.
    // ===================================================

    const existingBrandNames =
      new Set(
        existingConfigurations.map(
          (configuration) =>
            configuration.name
              .trim()
              .toLowerCase(),
        ),
      );

    // ===================================================
    // 6. HANYA TAMBAHKAN MASTER YANG BELUM ADA
    // ===================================================

    const configurationsToCreate =
      masterBrands
        .filter(
          (master) => {
            const masterName =
              master.name
                .trim()
                .toLowerCase();

            // Sudah memiliki referensi Master
            if (
              existingMasterBrandIds.has(
                master.id,
              )
            ) {
              return false;
            }

            // Sudah ada brand dengan nama yang sama
            // baik custom maupun master.
            if (
              existingBrandNames.has(
                masterName,
              )
            ) {
              return false;
            }

            return true;
          },
        )
        .map(
          (master) =>
            this.repo.create({
              tenant_id: tenantId,
              unit_uuid: null,

              master_brand_id:
                master.id,

              name:
                master.name,

              kode:
                master.kode ??
                null,

              description:
                master.description ??
                null,

              is_active: true,
            }),
        );

    // ===================================================
    // 7. TIDAK ADA DATA BARU
    // ===================================================

    if (
      !configurationsToCreate.length
    ) {
      return this.findByTenant(
        tenantId,
      );
    }

    // ===================================================
    // 8. TAMBAHKAN MASTER → TENANT
    // ===================================================

    await this.repo.save(
      configurationsToCreate,
    );

    // ===================================================
    // 9. KEMBALIKAN DATA TERBARU
    // ===================================================

    return this.findByTenant(
      tenantId,
    );
  }

  // =====================================================
  // COMPANY UNIT
  //
  // tenant_id = NULL
  // unit_uuid = UUID
  //
  // Unit dapat:
  // - melihat brand
  // - membuat custom brand
  // - mengubah brand
  // - toggle brand
  // - menghapus brand
  // - apply master brand
  // =====================================================

  async findByUnit(
    unitUuid: string,
  ) {
    await this.ensureCompanyUnit(
      unitUuid,
    );

    return this.repo.find({
      where: {
        unit_uuid: unitUuid,
        tenant_id: IsNull(),
        is_active: true,
      },

      order: {
        name: "ASC",
      },
    });
  }

  // =====================================================
  // CREATE CUSTOM UNIT BRAND
  // =====================================================

  async createCustomForUnit(
    unitUuid: string,
    dto: CreateBrandConfigurationDto,
  ) {
    await this.ensureCompanyUnit(
      unitUuid,
    );

    const name =
      this.normalizeName(
        dto.name,
      );

    await this.ensureUnitBrandNameAvailable(
      unitUuid,
      name,
    );

    const configuration =
      this.repo.create({
        tenant_id: null,
        unit_uuid: unitUuid,

        // Custom Unit Brand
        master_brand_id: null,

        name,
        kode:
          dto.kode?.trim() || null,
        description:
          dto.description?.trim() || null,

        is_active: true,
      });

    return this.repo.save(
      configuration,
    );
  }

  // =====================================================
  // UPDATE UNIT BRAND
  // =====================================================

  async updateForUnit(
    unitUuid: string,
    id: string,
    dto: UpdateBrandConfigurationDto,
  ) {
    await this.ensureCompanyUnit(
      unitUuid,
    );

    const configuration =
      await this.repo.findOne({
        where: {
          id,
          unit_uuid: unitUuid,
          tenant_id: IsNull(),
        },
      });

    if (!configuration) {
      throw new NotFoundException(
        "Konfigurasi brand unit tidak ditemukan",
      );
    }

    const name =
      this.normalizeName(
        dto.name,
      );

    if (
      name.toLowerCase() !==
      configuration.name.toLowerCase()
    ) {
      await this.ensureUnitBrandNameAvailable(
        unitUuid,
        name,
        id,
      );
    }

    /*
     * master_brand_id hanya boleh diisi
     * dengan Master Brand yang benar-benar ada
     * dan masih aktif.
     *
     * Jika tidak dikirim, pertahankan nilai sebelumnya.
     */
    if (
      dto.master_brand_id !== undefined
    ) {
      await this.ensureActiveMasterBrand(
        dto.master_brand_id,
      );

      configuration.master_brand_id =
        dto.master_brand_id;
    }

    configuration.name =
      name;

    configuration.kode =
      dto.kode?.trim() || null;

    configuration.description =
      dto.description?.trim() || null;

    return this.repo.save(
      configuration,
    );
  }

  // =====================================================
  // APPLY MASTER DEFAULT → UNIT
  //
  // master.brands
  //       ↓
  // inventory.brand_configuration
  //
  // tenant_id = NULL
  // unit_uuid = unitUuid
  // master_brand_id = master.id
  //
  // PERILAKU:
  // - Tidak menghapus konfigurasi Unit.
  // - Tidak mengubah konfigurasi Unit yang sudah ada.
  // - Hanya menambahkan Master Brand yang belum ada.
  // - Custom brand tetap aman.
  // - Master Brand yang sudah ada tidak dibuat duplikat.
  // =====================================================

  async applyMasterDefaults(
    unitUuid: string,
  ) {
    await this.ensureCompanyUnit(
      unitUuid,
    );

    // ===================================================
    // 1. AMBIL MASTER BRAND AKTIF
    // ===================================================

    const masterBrands =
      await this.masterBrandRepo.find({
        where: {
          is_active: true,
        },

        order: {
          name: "ASC",
        },
      });

    // ===================================================
    // 2. TIDAK ADA MASTER
    // ===================================================

    if (!masterBrands.length) {
      return this.findByUnit(
        unitUuid,
      );
    }

    // ===================================================
    // 3. AMBIL SEMUA KONFIGURASI UNIT
    //
    // Data inactive tetap dianggap sudah ada.
    // ===================================================

    const existingConfigurations =
      await this.repo.find({
        where: {
          unit_uuid: unitUuid,
          tenant_id: IsNull(),
        },
      });

    // ===================================================
    // 4. SET MASTER BRAND ID YANG SUDAH ADA
    // ===================================================

    const existingMasterBrandIds =
      new Set(
        existingConfigurations
          .filter(
            (configuration) =>
              configuration.master_brand_id !== null,
          )
          .map(
            (configuration) =>
              configuration.master_brand_id,
          ),
      );

    // ===================================================
    // 5. SET NAMA BRAND YANG SUDAH ADA
    // ===================================================

    const existingBrandNames =
      new Set(
        existingConfigurations.map(
          (configuration) =>
            configuration.name
              .trim()
              .toLowerCase(),
        ),
      );

    // ===================================================
    // 6. HANYA TAMBAHKAN MASTER YANG BELUM ADA
    // ===================================================

    const configurationsToCreate =
      masterBrands
        .filter(
          (master) => {
            const masterName =
              master.name
                .trim()
                .toLowerCase();

            // Sudah memiliki referensi Master
            if (
              existingMasterBrandIds.has(
                master.id,
              )
            ) {
              return false;
            }

            // Sudah ada brand dengan nama yang sama
            if (
              existingBrandNames.has(
                masterName,
              )
            ) {
              return false;
            }

            return true;
          },
        )
        .map(
          (master) =>
            this.repo.create({
              tenant_id: null,
              unit_uuid: unitUuid,

              master_brand_id:
                master.id,

              name:
                master.name,

              kode:
                master.kode ??
                null,

              description:
                master.description ??
                null,

              is_active: true,
            }),
        );

    // ===================================================
    // 7. TIDAK ADA DATA BARU
    // ===================================================

    if (
      !configurationsToCreate.length
    ) {
      return this.findByUnit(
        unitUuid,
      );
    }

    // ===================================================
    // 8. TAMBAHKAN MASTER → UNIT
    // ===================================================

    await this.repo.save(
      configurationsToCreate,
    );

    // ===================================================
    // 9. KEMBALIKAN DATA TERBARU
    // ===================================================

    return this.findByUnit(
      unitUuid,
    );
  }

  // =====================================================
  // TOGGLE TENANT / UNIT
  // =====================================================

  async toggle(
    id: string,
    tenantId?: string,
    unitUuid?: string,
  ) {
    const where =
      this.buildScopeWhere(
        id,
        tenantId,
        unitUuid,
      );

    const configuration =
      await this.repo.findOne({
        where,
      });

    if (!configuration) {
      throw new NotFoundException(
        "Konfigurasi brand tidak ditemukan",
      );
    }

    configuration.is_active =
      !configuration.is_active;

    return this.repo.save(
      configuration,
    );
  }

  // =====================================================
  // REMOVE TENANT / UNIT
  // =====================================================

  async remove(
    id: string,
    tenantId?: string,
    unitUuid?: string,
  ) {
    const where =
      this.buildScopeWhere(
        id,
        tenantId,
        unitUuid,
      );

    const configuration =
      await this.repo.findOne({
        where,
      });

    if (!configuration) {
      throw new NotFoundException(
        "Konfigurasi brand tidak ditemukan",
      );
    }

    return this.repo.remove(
      configuration,
    );
  }

  // =====================================================
  // PRIVATE
  // =====================================================

  private validateTenantId(
    tenantId: string,
  ) {
    if (!tenantId?.trim()) {
      throw new NotFoundException(
        "Tenant tidak ditemukan",
      );
    }
  }

  // =====================================================
  // ENSURE COMPANY UNIT
  // =====================================================

  private async ensureCompanyUnit(
    unitUuid: string,
  ) {
    if (!unitUuid?.trim()) {
      throw new NotFoundException(
        "Unit usaha tidak ditemukan",
      );
    }

    const companyUnit =
      await this.companyUnitRepo.findOne({
        where: {
          unit_uuid: unitUuid,
        },
      });

    if (!companyUnit) {
      throw new NotFoundException(
        "Unit usaha tidak ditemukan",
      );
    }

    return companyUnit;
  }

  // =====================================================
  // ENSURE MASTER BRAND
  // =====================================================

  private async ensureActiveMasterBrand(
    masterBrandId: string,
  ) {
    const masterBrand =
      await this.masterBrandRepo.findOne({
        where: {
          id: masterBrandId,
          is_active: true,
        },
      });

    if (!masterBrand) {
      throw new NotFoundException(
        "Master brand aktif tidak ditemukan",
      );
    }

    return masterBrand;
  }

  // =====================================================
  // TENANT DUPLICATE NAME
  // =====================================================

  private async ensureTenantBrandNameAvailable(
    tenantId: string,
    name: string,
    excludeId?: string,
  ) {
    const existing =
      await this.repo.findOne({
        where: {
          tenant_id: tenantId,
          unit_uuid: IsNull(),
          name,
        },
      });

    if (
      existing &&
      existing.id !== excludeId
    ) {
      throw new ConflictException(
        "Nama brand tenant sudah digunakan",
      );
    }
  }

  // =====================================================
  // UNIT DUPLICATE NAME
  // =====================================================

  private async ensureUnitBrandNameAvailable(
    unitUuid: string,
    name: string,
    excludeId?: string,
  ) {
    const existing =
      await this.repo.findOne({
        where: {
          unit_uuid: unitUuid,
          tenant_id: IsNull(),
          name,
        },
      });

    if (
      existing &&
      existing.id !== excludeId
    ) {
      throw new ConflictException(
        "Nama brand unit sudah digunakan",
      );
    }
  }

  // =====================================================
  // NORMALIZE NAME
  // =====================================================

  private normalizeName(
    value: string,
  ) {
    const name =
      value?.trim();

    if (!name) {
      throw new ConflictException(
        "Nama brand wajib diisi",
      );
    }

    return name;
  }

  // =====================================================
  // BUILD SCOPE WHERE
  //
  // Hanya boleh salah satu:
  //
  // TENANT → tenantId
  // UNIT   → unitUuid
  // =====================================================

  private buildScopeWhere(
    id: string,
    tenantId?: string,
    unitUuid?: string,
  ) {
    if (
      tenantId &&
      unitUuid
    ) {
      throw new ConflictException(
        "Scope brand tidak valid",
      );
    }

    if (
      !tenantId &&
      !unitUuid
    ) {
      throw new ConflictException(
        "Scope brand wajib ditentukan",
      );
    }

    if (tenantId) {
      this.validateTenantId(
        tenantId,
      );

      return {
        id,
        tenant_id: tenantId,
        unit_uuid: IsNull(),
      };
    }

    return {
      id,
      unit_uuid: unitUuid,
      tenant_id: IsNull(),
    };
  }
}
