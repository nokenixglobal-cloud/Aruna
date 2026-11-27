//==========================================================================================
// apps/api/src/productions/product-unit-configuration/product-unit-configuration.service.ts
//==========================================================================================

import {
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import {
  InjectRepository,
} from "@nestjs/typeorm";

import {
  IsNull,
  Repository,
} from "typeorm";

import {
  ProductUnitConfigurationEntity,
} from "./entities/product-unit-configuration.entity";

import {
  SaveProductUnitConfigurationDto,
} from "./dto/create-configuration.dto";

import {
  CompanyUnitEntity,
} from "../../company-units/entities/company-units.entity";

import {
  ProductUnitEntity,
} from "../../master/master-product-units/entities/product-unit.entity";

@Injectable()
export class ProductUnitConfigurationService {
  constructor(
    // ===================================================
    // PRODUCT UNIT CONFIGURATION
    // ===================================================

    @InjectRepository(
      ProductUnitConfigurationEntity,
    )
    private readonly repo: Repository<ProductUnitConfigurationEntity>,

    // ===================================================
    // COMPANY UNIT
    // ===================================================

    @InjectRepository(
      CompanyUnitEntity,
    )
    private readonly companyUnitRepo: Repository<CompanyUnitEntity>,

    // ===================================================
    // MASTER PRODUCT UNIT
    // ===================================================

    @InjectRepository(
      ProductUnitEntity,
    )
    private readonly masterProductUnitRepo: Repository<ProductUnitEntity>,
  ) {}

  // =====================================================
  // TENANT
  // =====================================================

  async findByTenant(
    tenantId: string,
  ) {
    return this.repo.find({
      where: {
        scope: "tenant",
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
  // SAVE TENANT CONFIGURATION
  // =====================================================

  async saveForTenant(
    tenantId: string,
    dto: SaveProductUnitConfigurationDto,
  ) {
    const configurations =
      await Promise.all(
        dto.unit_ids.map(
          async (item) => {
            let name = item.name;
            let symbol = item.symbol ?? null;
            let description = item.description ?? null;

            // ===================================================
            // MASTER PRODUCT UNIT
            // ===================================================

            if (item.master_product_unit_id) {
              const master =
                await this.masterProductUnitRepo.findOne({
                  where: {
                    id: item.master_product_unit_id,
                    is_active: true,
                  },
                });

              if (!master) {
                throw new NotFoundException(
                  "Master product unit tidak ditemukan",
                );
              }

              name = master.name;
              symbol = master.symbol ?? null;
              description = master.description ?? null;
            }

            // ===================================================
            // UPDATE EXISTING CONFIGURATION
            // ===================================================

            if (item.id) {
              const existing =
                await this.repo.findOne({
                  where: {
                    id: item.id,
                    scope: "tenant",
                    tenant_id: tenantId,
                    unit_uuid: IsNull(),
                  },
                });

              if (!existing) {
                throw new NotFoundException(
                  "Konfigurasi satuan tenant tidak ditemukan",
                );
              }

              existing.master_product_unit_id =
                item.master_product_unit_id ?? null;

              existing.name =
                name;

              existing.symbol =
                symbol;

              existing.description =
                description;

              return existing;
            }

            // ===================================================
            // CREATE NEW CONFIGURATION
            // ===================================================

            return this.repo.create({
              scope: "tenant",

              tenant_id: tenantId,
              unit_uuid: null,

              master_product_unit_id:
                item.master_product_unit_id ?? null,

              name,
              symbol,
              description,

              is_active: true,
            });
          },
        ),
      );

    return this.repo.save(
      configurations,
    );
  }

  // =====================================================
  // CREATE CUSTOM TENANT PRODUCT UNIT
  // =====================================================

  async createCustomForTenant(
    tenantId: string,
    dto: {
      name: string;
      symbol?: string;
      description?: string;
    },
  ) {
    const existing =
      await this.findExistingByNameForTenant(
        tenantId,
        dto.name,
      );

    if (existing) {
      return existing;
    }

    const configuration =
      this.repo.create({
        scope: "tenant",

        tenant_id: tenantId,
        unit_uuid: null,

        master_product_unit_id: null,

        name:
          dto.name,

        symbol:
          dto.symbol ??
          null,

        description:
          dto.description ??
          null,

        is_active: true,
      });

    return this.repo.save(
      configuration,
    );
  }

  // =====================================================
  // APPLY MASTER DEFAULT → TENANT
  //
  // IMPORTANT:
  // - TIDAK DELETE EXISTING
  // - HANYA TAMBAH MASTER YANG BELUM ADA
  // - CUSTOM TETAP ADA
  // - INACTIVE EXISTING TETAP INACTIVE
  // =====================================================

  async applyMasterDefaultsForTenant(
    tenantId: string,
  ) {
    const masterUnits =
      await this.getActiveMasterUnits();

    if (!masterUnits.length) {
      return this.findAllByTenant(
        tenantId,
      );
    }

    // ===================================================
    // AMBIL SEMUA CONFIGURATION EXISTING
    //
    // Jangan filter is_active di sini.
    // Karena record inactive tetap dianggap sudah ada.
    // ===================================================

    const existingConfigurations =
      await this.repo.find({
        where: {
          scope: "tenant",
          tenant_id: tenantId,
          unit_uuid: IsNull(),
        },

        order: {
          name: "ASC",
        },
      });

    // ===================================================
    // SET MASTER ID YANG SUDAH ADA
    // ===================================================

    const existingMasterIds =
      new Set(
        existingConfigurations
          .map(
            (configuration) =>
              configuration.master_product_unit_id,
          )
          .filter(
            (
              masterId,
            ): masterId is string =>
              Boolean(masterId),
          ),
      );

    // ===================================================
    // SET NAMA YANG SUDAH ADA
    //
    // Dipakai sebagai proteksi tambahan terhadap duplicate
    // jika sebelumnya configuration dibuat tanpa
    // master_product_unit_id.
    // ===================================================

    const existingNames =
      new Set(
        existingConfigurations.map(
          (configuration) =>
            this.normalizeName(
              configuration.name,
            ),
        ),
      );

    // ===================================================
    // HANYA MASTER YANG BELUM ADA
    // ===================================================

    const missingConfigurations =
      masterUnits
        .filter(
          (master) => {
            const masterAlreadyExists =
              existingMasterIds.has(
                master.id,
              );

            const nameAlreadyExists =
              existingNames.has(
                this.normalizeName(
                  master.name,
                ),
              );

            return (
              !masterAlreadyExists &&
              !nameAlreadyExists
            );
          },
        )
        .map(
          (master) =>
            this.repo.create({
              scope: "tenant",

              tenant_id: tenantId,
              unit_uuid: null,

              master_product_unit_id:
                master.id,

              name:
                master.name,

              symbol:
                master.symbol ??
                null,

              description:
                master.description ??
                null,

              is_active: true,
            }),
        );

    // ===================================================
    // TIDAK ADA YANG PERLU DITAMBAHKAN
    // ===================================================

    if (!missingConfigurations.length) {
      return this.findAllByTenant(
        tenantId,
      );
    }

    // ===================================================
    // SIMPAN HANYA YANG MISSING
    // ===================================================

    await this.repo.save(
      missingConfigurations,
    );

    // ===================================================
    // RETURN CONFIGURATION TERKINI
    // ===================================================

    return this.findAllByTenant(
      tenantId,
    );
  }

  // =====================================================
  // COMPANY UNIT
  // =====================================================

  async findByUnit(
    unitUuid: string,
  ) {
    await this.ensureCompanyUnit(
      unitUuid,
    );

    return this.repo.find({
      where: {
        scope: "unit",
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
  // SAVE COMPANY UNIT CONFIGURATION
  // =====================================================

  async saveForUnit(
    unitUuid: string,
    dto: SaveProductUnitConfigurationDto,
  ) {
    await this.ensureCompanyUnit(
      unitUuid,
    );

    const configurations =
      await Promise.all(
        dto.unit_ids.map(
          async (item) => {
            let name = item.name;
            let symbol = item.symbol ?? null;
            let description = item.description ?? null;

            // ===================================================
            // MASTER PRODUCT UNIT
            // ===================================================

            if (item.master_product_unit_id) {
              const master =
                await this.masterProductUnitRepo.findOne({
                  where: {
                    id: item.master_product_unit_id,
                    is_active: true,
                  },
                });

              if (!master) {
                throw new NotFoundException(
                  "Master product unit tidak ditemukan",
                );
              }

              name = master.name;
              symbol = master.symbol ?? null;
              description = master.description ?? null;
            }

            // ===================================================
            // UPDATE EXISTING CONFIGURATION
            // ===================================================

            if (item.id) {
              const existing =
                await this.repo.findOne({
                  where: {
                    id: item.id,
                    scope: "unit",
                    unit_uuid: unitUuid,
                    tenant_id: IsNull(),
                  },
                });

              if (!existing) {
                throw new NotFoundException(
                  "Konfigurasi satuan unit tidak ditemukan",
                );
              }

              existing.master_product_unit_id =
                item.master_product_unit_id ?? null;

              existing.name =
                name;

              existing.symbol =
                symbol;

              existing.description =
                description;

              return existing;
            }

            // ===================================================
            // CREATE NEW CONFIGURATION
            // ===================================================

            return this.repo.create({
              scope: "unit",

              tenant_id: null,
              unit_uuid: unitUuid,

              master_product_unit_id:
                item.master_product_unit_id ?? null,

              name,
              symbol,
              description,

              is_active: true,
            });
          },
        ),
      );

    return this.repo.save(
      configurations,
    );
  }

  // =====================================================
  // CREATE CUSTOM COMPANY UNIT PRODUCT UNIT
  // =====================================================

  async createCustomForUnit(
    unitUuid: string,
    dto: {
      name: string;
      symbol?: string;
      description?: string;
    },
  ) {
    await this.ensureCompanyUnit(
      unitUuid,
    );

    const existing =
      await this.findExistingByNameForUnit(
        unitUuid,
        dto.name,
      );

    if (existing) {
      return existing;
    }

    const configuration =
      this.repo.create({
        scope: "unit",

        tenant_id: null,
        unit_uuid: unitUuid,

        master_product_unit_id: null,

        name:
          dto.name,

        symbol:
          dto.symbol ??
          null,

        description:
          dto.description ??
          null,

        is_active: true,
      });

    return this.repo.save(
      configuration,
    );
  }

  // =====================================================
  // APPLY MASTER DEFAULT → COMPANY UNIT
  //
  // IMPORTANT:
  // - TIDAK DELETE EXISTING
  // - HANYA TAMBAH MASTER YANG BELUM ADA
  // - CUSTOM TETAP ADA
  // - INACTIVE EXISTING TETAP INACTIVE
  // =====================================================

  async applyMasterDefaults(
    unitUuid: string,
  ) {
    await this.ensureCompanyUnit(
      unitUuid,
    );

    const masterUnits =
      await this.getActiveMasterUnits();

    if (!masterUnits.length) {
      return this.findAllByUnit(
        unitUuid,
      );
    }

    // ===================================================
    // AMBIL SEMUA CONFIGURATION EXISTING
    //
    // Jangan filter is_active.
    // Inactive tetap dianggap sudah dikonfigurasi.
    // ===================================================

    const existingConfigurations =
      await this.repo.find({
        where: {
          scope: "unit",
          unit_uuid: unitUuid,
          tenant_id: IsNull(),
        },

        order: {
          name: "ASC",
        },
      });

    // ===================================================
    // SET MASTER ID YANG SUDAH ADA
    // ===================================================

    const existingMasterIds =
      new Set(
        existingConfigurations
          .map(
            (configuration) =>
              configuration.master_product_unit_id,
          )
          .filter(
            (
              masterId,
            ): masterId is string =>
              Boolean(masterId),
          ),
      );

    // ===================================================
    // SET NAMA YANG SUDAH ADA
    // ===================================================

    const existingNames =
      new Set(
        existingConfigurations.map(
          (configuration) =>
            this.normalizeName(
              configuration.name,
            ),
        ),
      );

    // ===================================================
    // HANYA MASTER YANG BELUM ADA
    // ===================================================

    const missingConfigurations =
      masterUnits
        .filter(
          (master) => {
            const masterAlreadyExists =
              existingMasterIds.has(
                master.id,
              );

            const nameAlreadyExists =
              existingNames.has(
                this.normalizeName(
                  master.name,
                ),
              );

            return (
              !masterAlreadyExists &&
              !nameAlreadyExists
            );
          },
        )
        .map(
          (master) =>
            this.repo.create({
              scope: "unit",

              tenant_id: null,
              unit_uuid: unitUuid,

              master_product_unit_id:
                master.id,

              name:
                master.name,

              symbol:
                master.symbol ??
                null,

              description:
                master.description ??
                null,

              is_active: true,
            }),
        );

    // ===================================================
    // TIDAK ADA YANG PERLU DITAMBAHKAN
    // ===================================================

    if (!missingConfigurations.length) {
      return this.findAllByUnit(
        unitUuid,
      );
    }

    // ===================================================
    // SIMPAN HANYA YANG MISSING
    // ===================================================

    await this.repo.save(
      missingConfigurations,
    );

    // ===================================================
    // RETURN CONFIGURATION TERKINI
    // ===================================================

    return this.findAllByUnit(
      unitUuid,
    );
  }

  // =====================================================
  // TOGGLE
  // =====================================================

  async toggle(
    id: string,
    tenantId?: string,
    unitUuid?: string,
  ) {
    const where: any = {
      id,
    };

    // ===================================================
    // TENANT
    // ===================================================

    if (tenantId) {
      where.scope = "tenant";
      where.tenant_id = tenantId;
      where.unit_uuid = IsNull();
    }

    // ===================================================
    // COMPANY UNIT
    // ===================================================

    if (unitUuid) {
      where.scope = "unit";
      where.unit_uuid = unitUuid;
      where.tenant_id = IsNull();
    }

    const configuration =
      await this.repo.findOne({
        where,
      });

    if (!configuration) {
      throw new NotFoundException(
        "Konfigurasi satuan tidak ditemukan",
      );
    }

    // ===================================================
    // HANYA UBAH STATUS CONFIGURATION
    //
    // MASTER TIDAK DISENTUH
    // ===================================================

    configuration.is_active =
      !configuration.is_active;

    return this.repo.save(
      configuration,
    );
  }

  // =====================================================
  // REMOVE
  // =====================================================

  async remove(
    id: string,
    tenantId?: string,
    unitUuid?: string,
  ) {
    const where: any = {
      id,
    };

    // ===================================================
    // TENANT
    // ===================================================

    if (tenantId) {
      where.scope = "tenant";
      where.tenant_id = tenantId;
      where.unit_uuid = IsNull();
    }

    // ===================================================
    // COMPANY UNIT
    // ===================================================

    if (unitUuid) {
      where.scope = "unit";
      where.unit_uuid = unitUuid;
      where.tenant_id = IsNull();
    }

    const configuration =
      await this.repo.findOne({
        where,
      });

    if (!configuration) {
      throw new NotFoundException(
        "Konfigurasi satuan tidak ditemukan",
      );
    }

    return this.repo.remove(
      configuration,
    );
  }

  // =====================================================
  // PRIVATE
  // =====================================================

  /**
   * Ambil semua Master Product Unit yang aktif.
   */
  private async getActiveMasterUnits() {
    return this.masterProductUnitRepo.find({
      where: {
        is_active: true,
      },

      order: {
        name: "ASC",
      },
    });
  }

  // =====================================================
  // FIND ALL TENANT
  // =====================================================

  private async findAllByTenant(
    tenantId: string,
  ) {
    return this.repo.find({
      where: {
        scope: "tenant",
        tenant_id: tenantId,
        unit_uuid: IsNull(),
      },

      order: {
        name: "ASC",
      },
    });
  }

  // =====================================================
  // FIND ALL UNIT
  // =====================================================

  private async findAllByUnit(
    unitUuid: string,
  ) {
    return this.repo.find({
      where: {
        scope: "unit",
        unit_uuid: unitUuid,
        tenant_id: IsNull(),
      },

      order: {
        name: "ASC",
      },
    });
  }

  // =====================================================
  // FIND EXISTING TENANT BY NAME
  // =====================================================

  private async findExistingByNameForTenant(
    tenantId: string,
    name: string,
  ) {
    const configurations =
      await this.repo.find({
        where: {
          scope: "tenant",
          tenant_id: tenantId,
          unit_uuid: IsNull(),
        },
      });

    const normalizedName =
      this.normalizeName(
        name,
      );

    return (
      configurations.find(
        (configuration) =>
          this.normalizeName(
            configuration.name,
          ) === normalizedName,
      ) ?? null
    );
  }

  // =====================================================
  // FIND EXISTING UNIT BY NAME
  // =====================================================

  private async findExistingByNameForUnit(
    unitUuid: string,
    name: string,
  ) {
    const configurations =
      await this.repo.find({
        where: {
          scope: "unit",
          unit_uuid: unitUuid,
          tenant_id: IsNull(),
        },
      });

    const normalizedName =
      this.normalizeName(
        name,
      );

    return (
      configurations.find(
        (configuration) =>
          this.normalizeName(
            configuration.name,
          ) === normalizedName,
      ) ?? null
    );
  }

  // =====================================================
  // NORMALIZE NAME
  // =====================================================

  private normalizeName(
    value: string,
  ) {
    return value
      .trim()
      .toLowerCase();
  }

  // =====================================================
  // ENSURE COMPANY UNIT
  // =====================================================

  private async ensureCompanyUnit(
    unitUuid: string,
  ) {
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
}