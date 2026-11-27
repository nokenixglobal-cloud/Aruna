//=============================================================
// apps\api\src\assets\company-assets\company-assets.service.ts
//=============================================================

import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";

import { InjectRepository } from "@nestjs/typeorm";
import { DataSource, In, IsNull, Repository } from "typeorm";
import { CompanyAssets } from "./entities/company-assets.entity";
import { CreateCompanyAssetsDto } from "./dto/create-company-assets.dto";
import { UpdateCompanyAssetsDto } from "./dto/update-company-assets.dto";
import { AssetCondition } from "../asset-conditions/entities/asset-condition.entity";
import { AssetLocation } from "../asset-locations/entities/asset-location.entity";
import { AssetConditionHistory } from "../asset-condition-history/entities/asset-condition-history.entity";
import { AssetLocationHistory } from "../asset-location-history/entities/asset-location-history.entity";
@Injectable()
export class CompanyAssetsService {
  constructor(
    @InjectRepository(CompanyAssets)
    private repo: Repository<CompanyAssets>,
    private readonly dataSource: DataSource,
  ) {}

  /* =========================================================
    CREATE ASSET
  ========================================================= */

  async create(dto: CreateCompanyAssetsDto, companyId: string) {
    if (!companyId) {
      throw new BadRequestException("company_id tidak ditemukan");
    }
    const asset = this.repo.create();
    Object.assign(asset, dto, {
      company_id: companyId,
      // Keep the legacy field in sync while the API uses `tipe_aset` as canonical.
      ownership_type: dto.tipe_aset ?? "milik",
      jumlah: dto.jumlah ?? 1,
      satuan: dto.satuan ?? null,
      pic_manpower_id: dto.pic_manpower_id ?? null,
      keterangan: dto.keterangan ?? null,
      foto: dto.foto ?? [],
      dokumen: dto.dokumen ?? [],
    });
    return this.repo.save(asset);
  }

  /* =========================================================
     UPDATE ASSET
  ========================================================= */
  async update(id: string, dto: UpdateCompanyAssetsDto, companyId: string, userId?: string) {
    if (!companyId) {
      throw new BadRequestException("company_id tidak ditemukan");
    }

    const effectiveDate = dto.tanggal_update
      ? new Date(dto.tanggal_update)
      : new Date();
    if (Number.isNaN(effectiveDate.getTime())) {
      throw new BadRequestException("Tanggal perubahan tidak valid");
    }
    const dateOnly = effectiveDate.toISOString().slice(0, 10);
    const note = dto.keterangan_mutasi?.trim() || dto.keterangan?.trim() || null;

    return this.dataSource.transaction(async (manager) => {
      const assets = manager.getRepository(CompanyAssets);
      const conditions = manager.getRepository(AssetCondition);
      const locations = manager.getRepository(AssetLocation);
      const conditionHistory = manager.getRepository(AssetConditionHistory);
      const locationHistory = manager.getRepository(AssetLocationHistory);

      const asset = await assets
        .createQueryBuilder("asset")
        .setLock("pessimistic_write")
        .where("asset.id = :id AND asset.company_id = :companyId", { id, companyId })
        .getOne();
      if (!asset) throw new NotFoundException("Aset tidak ditemukan pada company ini");

      const conditionChanged = dto.kondisi_id !== undefined && dto.kondisi_id !== asset.kondisi_id;
      const locationChanged = dto.location_id !== undefined && dto.location_id !== asset.location_id;

      if (dto.kondisi_id) {
        const condition = await conditions
          .createQueryBuilder("condition")
          .where("condition.id = :conditionId", { conditionId: dto.kondisi_id })
          .andWhere("condition.is_active = true")
          .andWhere("(condition.company_id = :companyId OR condition.company_id IS NULL)", { companyId })
          .getOne();
        if (!condition) throw new BadRequestException("Kondisi aset tidak aktif atau bukan milik company ini");
      }

      if (dto.location_id) {
        const location = await locations
          .createQueryBuilder("location")
          .where("location.id = :locationId", { locationId: dto.location_id })
          .andWhere("location.is_active = true")
          .andWhere("(location.company_id = :companyId OR location.company_id IS NULL)", { companyId })
          .getOne();
        if (!location) throw new BadRequestException("Lokasi aset tidak aktif atau bukan milik company ini");
      }

      if (conditionChanged && dto.kondisi_id) {
        const latestConditionHistory = await conditionHistory.findOne({
          where: { company_id: companyId, asset_id: asset.id },
          order: { tanggal: "DESC" },
        });
        const previousConditionDate = latestConditionHistory?.tanggal
          ?? (asset.tanggal_perolehan ?? asset.created_at).toISOString().slice(0, 10);
        if (previousConditionDate && dateOnly < previousConditionDate) {
          throw new BadRequestException("Tanggal perubahan kondisi tidak boleh mendahului riwayat kondisi terakhir");
        }
        if (!latestConditionHistory && asset.kondisi_id) {
          const baseline = (asset.tanggal_perolehan ?? asset.created_at).toISOString().slice(0, 10);
          await conditionHistory.save(conditionHistory.create({
            company_id: companyId,
            asset_id: asset.id,
            kondisi_id: asset.kondisi_id,
            tanggal: baseline,
            keterangan: "Kondisi awal saat aset diregistrasikan",
            created_by: userId,
          }));
        }
        await conditionHistory.save(conditionHistory.create({
          company_id: companyId,
          asset_id: asset.id,
          kondisi_id: dto.kondisi_id,
          tanggal: dateOnly,
          keterangan: note ?? undefined,
          created_by: userId,
        }));
      }

      if (locationChanged) {
        let currentLocation = await locationHistory.findOne({
          where: { company_id: companyId, asset_id: asset.id, tanggal_selesai: IsNull() },
          order: { tanggal_mulai: "DESC" },
        });
        if (!currentLocation && asset.location_id) {
          const baseline = (asset.tanggal_perolehan ?? asset.created_at).toISOString().slice(0, 10);
          currentLocation = await locationHistory.save(locationHistory.create({
            company_id: companyId,
            asset_id: asset.id,
            location_id: asset.location_id,
            tanggal_mulai: baseline,
            tanggal_selesai: null,
            keterangan: "Lokasi awal saat aset diregistrasikan",
            created_by: userId,
          }));
        }
        if (currentLocation && dateOnly < currentLocation.tanggal_mulai) {
          throw new BadRequestException("Tanggal mutasi tidak boleh mendahului awal penempatan lokasi saat ini");
        }
        if (currentLocation) {
          currentLocation.tanggal_selesai = dateOnly;
          currentLocation.updated_by = userId;
          await locationHistory.save(currentLocation);
        }
        if (dto.location_id) {
          await locationHistory.save(locationHistory.create({
            company_id: companyId,
            asset_id: asset.id,
            location_id: dto.location_id,
            tanggal_mulai: dateOnly,
            tanggal_selesai: null,
            keterangan: note ?? undefined,
            created_by: userId,
          }));
        }
      }

      const { tanggal_update: _tanggalUpdate, keterangan_mutasi: _keteranganMutasi, ...assetFields } = dto;
      Object.assign(asset, assetFields, {
        company_id: companyId,
        tipe_aset: dto.tipe_aset ?? asset.tipe_aset ?? asset.ownership_type ?? "milik",
        ownership_type: dto.tipe_aset ?? asset.tipe_aset ?? asset.ownership_type ?? "milik",
        jumlah: dto.jumlah ?? asset.jumlah,
        satuan: dto.satuan ?? asset.satuan,
        pic_manpower_id: dto.pic_manpower_id ?? asset.pic_manpower_id,
        foto: dto.foto ?? asset.foto,
        dokumen: dto.dokumen ?? asset.dokumen,
        updated_by: userId ?? asset.updated_by,
      });
      if (dto.kondisi_id !== undefined) asset.kondisi_id = dto.kondisi_id as any;
      if (dto.location_id !== undefined) asset.location_id = dto.location_id as any;
      await assets.save(asset);
      return asset;
    });
  }

  /* =========================================================
     LIST ASSETS
  ========================================================= */

  async findAll(companyId: string) {
    if (!companyId) {
      throw new BadRequestException("company_id tidak ditemukan");
    }
    return this.repo
      .createQueryBuilder("a")
      .leftJoinAndSelect("a.kategori", "kategori")
      .leftJoinAndSelect("a.kondisi", "kondisi")
      .leftJoinAndSelect("a.status", "status")
      .leftJoinAndSelect("a.location", "location")   // ← TAMBAHAN
      .leftJoinAndSelect("a.pic_manpower", "pic")
      .leftJoinAndSelect("a.asset_pic", "asset_pic")
      .where("a.company_id = :companyId", { companyId })
      .orderBy("a.created_at", "DESC")
      .getMany();
  }

  async findLocationHistory(companyId: string) {
    if (!companyId) throw new BadRequestException("company_id tidak ditemukan");

    const histories = await this.dataSource.getRepository(AssetLocationHistory).find({
      where: { company_id: companyId },
      order: { asset_id: "ASC", tanggal_mulai: "ASC", created_at: "ASC" },
    });
    if (histories.length === 0) return [];

    const assetIds = [...new Set(histories.map((row) => row.asset_id))];
    const locationIds = [...new Set(histories.map((row) => row.location_id))];
    const [assets, locations] = await Promise.all([
      this.repo
        .createQueryBuilder("asset")
        .leftJoinAndSelect("asset.kategori", "kategori")
        .where("asset.company_id = :companyId", { companyId })
        .andWhere("asset.id IN (:...assetIds)", { assetIds })
        .getMany(),
      this.dataSource.getRepository(AssetLocation)
        .createQueryBuilder("location")
        .where("location.id IN (:...locationIds)", { locationIds })
        .andWhere("(location.company_id = :companyId OR location.company_id IS NULL)", { companyId })
        .getMany(),
    ]);

    const assetById = new Map(assets.map((asset) => [asset.id, asset]));
    const locationById = new Map(locations.map((location) => [location.id, location]));
    const previousByAsset = new Map<string, AssetLocationHistory>();
    const movements: Array<Record<string, unknown>> = [];

    for (const history of histories) {
      const previous = previousByAsset.get(history.asset_id);
      const isRegistrationBaseline = history.keterangan === "Lokasi awal saat aset diregistrasikan";

      if (!isRegistrationBaseline) {
        movements.push({
          ...history,
          asset: assetById.get(history.asset_id) ?? null,
          dari_lokasi: previous ? locationById.get(previous.location_id) ?? null : null,
          ke_lokasi: locationById.get(history.location_id) ?? null,
          tanggal_mutasi: history.tanggal_mulai,
          status: "completed",
        });
      }

      previousByAsset.set(history.asset_id, history);
    }

    return movements.reverse();
  }

  /* =========================================================
     KATEGORI DAFTAR ASET
  ========================================================= */

  async getUsedCategories(companyId: string) {

    return this.repo.query(`
      SELECT DISTINCT
        ac.id,
        ac.name
      FROM assets.company_assets ca
      JOIN assets.asset_categories ac
        ON ac.id = ca.kategori_id
      WHERE ca.company_id = $1
      ORDER BY ac.name
    `, [companyId]);

  }
    
  /* =========================================================
    DETAIL ASSET
  ========================================================= */
  async findOne(id: string, companyId: string) {
    if (!companyId) {
      throw new BadRequestException("company_id tidak ditemukan");
    }
    const asset = await this.repo
      .createQueryBuilder("a")
      .leftJoinAndSelect("a.kategori", "kategori")
      .leftJoinAndSelect("a.kondisi", "kondisi")
      .leftJoinAndSelect("a.status", "status")
      .leftJoinAndSelect("a.location", "location")
      .leftJoinAndSelect("a.pic_manpower", "pic")
      .leftJoinAndSelect("pic.jabatan", "jabatan")
      .leftJoinAndSelect("pic.unit_usaha", "unit_usaha")
      .leftJoinAndSelect("a.asset_pic", "asset_pic")
      .where("a.id = :id AND a.company_id = :companyId", { id, companyId })
      .getOne();

    if (!asset) {
      throw new NotFoundException("Asset tidak ditemukan");
    }
    return asset;
  }

  /* =========================================================
     DELETE ASSET
  ========================================================= */
  async remove(id: string, companyId: string) {
    if (!companyId) {
      throw new BadRequestException("company_id tidak ditemukan");
    }
    const asset = await this.repo.findOne({
      where: { id, company_id: companyId },
    });
    if (!asset) {
      throw new NotFoundException("Asset tidak ditemukan");
    }
    await this.repo.delete({ id, company_id: companyId });
    return {
      message: "Asset deleted",
    };
  }
}
