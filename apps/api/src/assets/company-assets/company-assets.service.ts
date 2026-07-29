//======================================================================
// D:\aruna\apps\api\src\assets\company-assets\company-assets.service.ts
//======================================================================

import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";

import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { CompanyAssets } from "./entities/company-assets.entity";
import { CreateCompanyAssetsDto } from "./dto/create-company-assets.dto";
@Injectable()
export class CompanyAssetsService {
  constructor(
    @InjectRepository(CompanyAssets)
    private repo: Repository<CompanyAssets>,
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
  async update(id: string, dto: CreateCompanyAssetsDto) {
    const asset = await this.repo.findOne({
      where: { id },
    });
    if (!asset) {
      throw new NotFoundException("Asset tidak ditemukan");
    }
    Object.assign(asset, {
      ...dto,
      jumlah: dto.jumlah ?? asset.jumlah,
      satuan: dto.satuan ?? asset.satuan,
      pic_manpower_id: dto.pic_manpower_id ?? asset.pic_manpower_id,
      foto: dto.foto ?? asset.foto,
      dokumen: dto.dokumen ?? asset.dokumen,
    });
    return this.repo.save(asset);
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
  async findOne(id: string) {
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
      .where("a.id = :id", { id })
      .getOne();

    if (!asset) {
      throw new NotFoundException("Asset tidak ditemukan");
    }
    return asset;
  }

  /* =========================================================
     DELETE ASSET
  ========================================================= */
  async remove(id: string) {
    const asset = await this.repo.findOne({
      where: { id },
    });
    if (!asset) {
      throw new NotFoundException("Asset tidak ditemukan");
    }
    await this.repo.delete(id);
    return {
      message: "Asset deleted",
    };
  }
}