//==================================================================
// apps\api\src\company-units\unit-settings\unit-settings.service.ts
//==================================================================

import {
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import {
  InjectRepository,
} from "@nestjs/typeorm";
import {
  Repository,
  IsNull,
} from "typeorm";

import {
  UnitSettingsEntity,
} from "./entities/unit-settings.entity";
import {
  UpdateUnitSettingsDto,
} from "./dto/update-unit-settings.dto";
import {
  PosPricingSettingsEntity,
} from "./entities/pos-pricing-settings.entity";

export type SettingsMode = "TENANT" | "UNIT";

@Injectable()
export class UnitSettingsService {
  constructor(
    @InjectRepository(UnitSettingsEntity)
    private readonly settingsRepo: Repository<UnitSettingsEntity>,

    @InjectRepository(UnitSettingsEntity)
    private readonly unitRepo: Repository<UnitSettingsEntity>,

    @InjectRepository(PosPricingSettingsEntity)
    private readonly posPricingRepo: Repository<PosPricingSettingsEntity>,
  ) {}

  // =====================================================
  // GET UNIT SETTINGS
  // =====================================================

  async get(unitUuid: string) {
    const unit = await this.unitRepo.findOne({
      where: {
        unit_uuid: unitUuid,
      },
    });

    if (!unit) {
      throw new NotFoundException(
        "Company unit not found",
      );
    }

    const settings =
      await this.settingsRepo.findOne({
        where: {
          unit_uuid: unitUuid,
        },
      });

    if (!settings) {
      throw new NotFoundException(
        "Unit settings not initialized",
      );
    }

    return settings;
  }

  // =====================================================
  // CREATE UNIT SETTINGS
  // =====================================================

  async createIfNotExists(
    unitUuid: string,
  ) {
    const unit =
      await this.unitRepo.findOne({
        where: {
          unit_uuid: unitUuid,
        },
      });

    if (!unit) {
      throw new NotFoundException(
        "Company unit not found",
      );
    }

    let settings =
      await this.settingsRepo.findOne({
        where: {
          unit_uuid: unitUuid,
        },
      });

    if (!settings) {
      settings =
        this.settingsRepo.create({
          unit_uuid: unitUuid,
          is_published: true,
        });

      settings =
        await this.settingsRepo.save(
          settings,
        );
    }

    return settings;
  }

  // =====================================================
  // UPDATE UNIT SETTINGS
  // =====================================================

  async update(
    unitUuid: string,
    dto: UpdateUnitSettingsDto,
  ) {
    const settings =
      await this.get(unitUuid);

    Object.assign(settings, dto);

    return this.settingsRepo.save(
      settings,
    );
  }

  // =====================================================
  // DELETE UNIT SETTINGS
  // =====================================================

  async remove(unitUuid: string) {
    const settings =
      await this.settingsRepo.findOne({
        where: {
          unit_uuid: unitUuid,
        },
      });

    if (!settings) {
      throw new NotFoundException(
        "Unit settings not found",
      );
    }

    await this.settingsRepo.remove(
      settings,
    );

    return {
      success: true,
    };
  }

  // =====================================================
  // POS PRICING
  // =====================================================

  async getPosPricing(
    mode: SettingsMode,
    entityId: string,
  ) {
    if (!entityId) {
      throw new NotFoundException(
        "Invalid settings entity",
      );
    }

  const where =
    mode === "TENANT"
      ? {
          tenant_id: entityId,
          unit_id: IsNull(),
        }
      : {
          tenant_id: IsNull(),
          unit_id: entityId,
        };

    let config =
      await this.posPricingRepo.findOne({
        where,
      });

    if (!config) {
      config =
        this.posPricingRepo.create({
          tenant_id:
            mode === "TENANT"
              ? entityId
              : null,

          unit_id:
            mode === "UNIT"
              ? entityId
              : null,

          is_tax_enabled: true,
          tax_rate: 11,

          is_service_enabled: false,
          service_rate: 0,

          is_discount_enabled: true,
          default_discount: 0,
        });

      config =
        await this.posPricingRepo.save(
          config,
        );
    }

    return config;
  }

  // =====================================================
  // UPDATE POS PRICING
  // =====================================================

  async updatePosPricing(
    mode: SettingsMode,
    entityId: string,
    dto: Partial<PosPricingSettingsEntity>,
  ) {
    const config =
      await this.getPosPricing(
        mode,
        entityId,
      );

    const {
      id,
      tenant_id,
      unit_id,
      created_at,
      updated_at,
      ...allowedFields
    } = dto;

    Object.assign(
      config,
      allowedFields,
    );

    return this.posPricingRepo.save(
      config,
    );
  }

  // =====================================================
  // DELETE POS PRICING
  // =====================================================

  async removePosPricing(
    mode: SettingsMode,
    entityId: string,
  ) {
    const where =
      mode === "TENANT"
        ? {
            tenant_id: entityId,
            unit_id: IsNull(),
          }
        : {
            tenant_id: IsNull(),
            unit_id: entityId,
          };

    const config =
      await this.posPricingRepo.findOne({
        where,
      });

    if (!config) {
      throw new NotFoundException(
        "POS pricing settings not found",
      );
    }

    await this.posPricingRepo.remove(
      config,
    );

    return {
      success: true,
    };
  }
}