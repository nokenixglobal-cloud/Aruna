//===========================================================================
// D:\aruna\apps\api\src\company-units\unit-settings\unit-settings.service.ts
//===========================================================================

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { UnitSettingsEntity } from './entities/unit-settings.entity';
import { UpdateUnitSettingsDto } from './dto/update-unit-settings.dto';

// ✅ TAMBAHAN
import { PosPricingSettingsEntity } from './entities/pos-pricing-settings.entity';

@Injectable()
export class UnitSettingsService {
  constructor(
    @InjectRepository(UnitSettingsEntity)
    private readonly settingsRepo: Repository<UnitSettingsEntity>,

    @InjectRepository(UnitSettingsEntity)
    private readonly unitRepo: Repository<UnitSettingsEntity>,

    // ✅ POS PRICING REPO
    @InjectRepository(PosPricingSettingsEntity)
    private readonly posPricingRepo: Repository<PosPricingSettingsEntity>,
  ) {}

  // =========================
  // GET UNIT SETTINGS
  // =========================
  async get(unitUuid: string) {
    const unit = await this.unitRepo.findOne({
      where: { unit_uuid: unitUuid },
    });

    if (!unit) {
      throw new NotFoundException('Company unit not found');
    }

    const settings = await this.settingsRepo.findOne({
      where: { unit_uuid: unitUuid },
    });

    if (!settings) {
      throw new NotFoundException('Unit settings not initialized');
    }

    return settings;
  }

  // =========================
  // CREATE (INIT)
  // =========================
  async createIfNotExists(unitUuid: string) {
    const unit = await this.unitRepo.findOne({
      where: { unit_uuid: unitUuid },
    });

    if (!unit) {
      throw new NotFoundException('Company unit not found');
    }

    let settings = await this.settingsRepo.findOne({
      where: { unit_uuid: unitUuid },
    });

    if (!settings) {
      settings = this.settingsRepo.create({
        unit_uuid: unitUuid,
        is_published: true,
      });
      settings = await this.settingsRepo.save(settings);
    }

    return settings;
  }

  // =========================
  // UPDATE UNIT SETTINGS
  // =========================
  async update(unitUuid: string, dto: UpdateUnitSettingsDto) {
    const settings = await this.get(unitUuid);
    Object.assign(settings, dto);
    return this.settingsRepo.save(settings);
  }

  // =========================
  // DELETE
  // =========================
  async remove(unitUuid: string) {
    const settings = await this.settingsRepo.findOne({
      where: { unit_uuid: unitUuid },
    });

    if (!settings) {
      throw new NotFoundException('Unit settings not found');
    }

    await this.settingsRepo.remove(settings);
    return { success: true };
  }

  // =====================================================
  // 🔥 POS PRICING SECTION
  // =====================================================

  async getPosPricing(unitUuid: string) {
    let config = await this.posPricingRepo.findOne({
      where: { unit_id: unitUuid },
    });

    // auto create kalau belum ada
    if (!config) {
      config = this.posPricingRepo.create({
        unit_id: unitUuid,
        is_tax_enabled: true,
        tax_rate: 11,
        is_service_enabled: false,
        service_rate: 0,
        is_discount_enabled: true,
        default_discount: 0,
      });

      config = await this.posPricingRepo.save(config);
    }

    return config;
  }

  async updatePosPricing(unitUuid: string, dto: Partial<PosPricingSettingsEntity>) {
    const config = await this.getPosPricing(unitUuid);

    Object.assign(config, dto);

    return this.posPricingRepo.save(config);
  }

  async removePosPricing(unitUuid: string) {
    const config = await this.posPricingRepo.findOne({
      where: { unit_id: unitUuid },
    });

    if (!config) {
      throw new NotFoundException('POS pricing settings not found');
    }

    await this.posPricingRepo.remove(config);

    return { success: true };
  }
}