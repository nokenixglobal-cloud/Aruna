//==================================================================
// apps\api\src\company-units\unit-identity\unit-identity.service.ts
//==================================================================

import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { CompanyUnitEntity } from "../entities/company-units.entity";
import { UnitSettingsEntity } from "../unit-settings/entities/unit-settings.entity";
import { UpdateUnitIdentityDto } from "./dto/update-unit-identity.dto";

@Injectable()
export class UnitIdentityService {
  constructor(
    @InjectRepository(CompanyUnitEntity)
    private readonly unitRepo: Repository<CompanyUnitEntity>,

    @InjectRepository(UnitSettingsEntity)
    private readonly settingsRepo: Repository<UnitSettingsEntity>,
  ) {}

  async getIdentity(unitUuid: string) {
    const unit = await this.unitRepo.findOne({
      where: { unit_uuid: unitUuid },
    });

    if (!unit) throw new NotFoundException("Unit tidak ditemukan");

    const settings = await this.settingsRepo.findOne({
      where: { unit_uuid: unitUuid },
    });

    const bidang = unit.bidang_usaha_id
      ? await this.unitRepo.manager.query(
          `SELECT nama FROM operations.bidang_usaha WHERE sector_uuid = $1 LIMIT 1`,
          [unit.bidang_usaha_id]
        )
      : null;

    const wilayah = await this.unitRepo.manager.query(
      `
      SELECT
        p.name AS provinsi_name,
        k.name AS kabupaten_name,
        c.name AS kecamatan_name,
        d.name AS desa_name
      FROM wilayah.provinsi p
      LEFT JOIN wilayah.kabupaten k ON k.id = $2
      LEFT JOIN wilayah.kecamatan c ON c.id = $3
      LEFT JOIN wilayah.desa d ON d.id = $4
      WHERE p.id = $1
      `,
      [unit.provinsi_id, unit.kabupaten_id, unit.kecamatan_id, unit.desa_id]
    );

    return {
      id: unit.unit_uuid,
      name: unit.unit_name,
      tagline: unit.tagline ?? null,                 // 🔥 FIX
      sector_name: bidang?.[0]?.nama ?? null,
      logo_url: unit.unit_logo ?? null,
      description: settings?.description ?? null,

      jam_buka: unit.jam_buka ?? null,
      jam_tutup: unit.jam_tutup ?? null,
      alamat_detail: unit.unit_address ?? null,

      provinsi_id: unit.provinsi_id ?? null,
      kabupaten_id: unit.kabupaten_id ?? null,
      kecamatan_id: unit.kecamatan_id ?? null,
      desa_id: unit.desa_id ?? null,

      provinsi_name: wilayah[0]?.provinsi_name ?? null,
      kabupaten_name: wilayah[0]?.kabupaten_name ?? null,
      kecamatan_name: wilayah[0]?.kecamatan_name ?? null,
      desa_name: wilayah[0]?.desa_name ?? null,

      telepon: unit.telepon ?? null,
      email: unit.email ?? null,

      facebook: unit.facebook ?? null,               // 🔥 FIX
      instagram: unit.instagram ?? null,             // 🔥 FIX
      tiktok: unit.tiktok ?? null,                   // 🔥 FIX
    };
  }

  async updateIdentity(unitUuid: string, dto: UpdateUnitIdentityDto) {
    const unit = await this.unitRepo.findOne({ where: { unit_uuid: unitUuid } });
    if (!unit) throw new NotFoundException("Unit tidak ditemukan");

    await this.unitRepo.update(unitUuid, {
      unit_name: dto.name ?? unit.unit_name,
      tagline: dto.tagline ?? unit.tagline,           // 🔥 FIX
      jam_buka: dto.jam_buka ?? unit.jam_buka,
      jam_tutup: dto.jam_tutup ?? unit.jam_tutup,
      unit_address: dto.alamat_detail ?? unit.unit_address,
      provinsi_id: dto.provinsi_id ?? unit.provinsi_id,
      kabupaten_id: dto.kabupaten_id ?? unit.kabupaten_id,
      kecamatan_id: dto.kecamatan_id ?? unit.kecamatan_id,
      desa_id: dto.desa_id ?? unit.desa_id,
      telepon: dto.telepon ?? unit.telepon,
      email: dto.email ?? unit.email,
      unit_logo: dto.logo_url ?? unit.unit_logo,

      facebook: dto.facebook ?? unit.facebook,       // 🔥 FIX
      instagram: dto.instagram ?? unit.instagram,    // 🔥 FIX
      tiktok: dto.tiktok ?? unit.tiktok,             // 🔥 FIX
    });

    const existing = await this.settingsRepo.findOne({
      where: { unit_uuid: unitUuid },
    });

    if (existing) {
      await this.settingsRepo.update(existing.id, {
        description: dto.description ?? existing.description,
      });
    } else {
      await this.settingsRepo.save({
        unit_uuid: unitUuid,
        description: dto.description ?? "",
      });
    }

    return this.getIdentity(unitUuid);
  }
}
