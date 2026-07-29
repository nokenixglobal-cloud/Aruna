//=====================================================================================
// D:\aruna\apps\api\src\assets\asset-location-history\asset-location-history.service.ts
//=====================================================================================

import { Injectable, BadRequestException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, IsNull } from "typeorm";
import { AssetLocationHistory } from "./entities/asset-location-history.entity";

@Injectable()
export class AssetLocationHistoryService {

  constructor(
    @InjectRepository(AssetLocationHistory)
    private repo: Repository<AssetLocationHistory>
  ) {}

  /* =========================================================
     CREATE LOCATION HISTORY (AUTO CLOSE PREVIOUS)
  ========================================================= */
  async create(dto: any, companyId: string) {

    if (!dto.asset_id || !dto.location_id || !dto.tanggal_mulai) {
      throw new BadRequestException("Data tidak lengkap");
    }

    const today = new Date().toISOString().split("T")[0];

    /* ================================
       TUTUP LOKASI SEBELUMNYA
    ================================ */
    await this.repo.update(
      {
        asset_id: dto.asset_id,
        tanggal_selesai: IsNull(), // 🔥 FIX TS + TYPEORM
      },
      {
        tanggal_selesai: today,
      }
    );

    /* ================================
       INSERT DATA BARU
    ================================ */
    const data = this.repo.create({
      asset_id: dto.asset_id,
      location_id: dto.location_id,
      tanggal_mulai: dto.tanggal_mulai || today,
      tanggal_selesai: null,
      keterangan: dto.keterangan || null,
      company_id: companyId,
    });

    return this.repo.save(data);
  }

  /* =========================================================
     GET HISTORY BY ASSET
  ========================================================= */
  async findByAsset(assetId: string) {

    if (!assetId) {
      throw new BadRequestException("asset_id wajib diisi");
    }

    return this.repo.find({
      where: { asset_id: assetId },
      order: { tanggal_mulai: "DESC" },
    });
  }

	/* =========================================================
		GET ALL LOCATION HISTORY
	========================================================= */
	async findAll() {
		return this.repo.find({
			order: {
				tanggal_mulai: "DESC",
			},
		});
	}
  /* =========================================================
     GET CURRENT LOCATION (ACTIVE)
  ========================================================= */
  async getCurrent(assetId: string) {

    return this.repo.findOne({
      where: {
        asset_id: assetId,
        tanggal_selesai: IsNull(),
      },
      order: { tanggal_mulai: "DESC" },
    });
  }
}