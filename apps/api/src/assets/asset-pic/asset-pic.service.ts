//============================================================
// D:\aruna\apps\api\src\assets\asset-pic\asset-pic.service.ts
//============================================================


import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { AssetPic } from "./entities/asset-pic.entity";
import { CreateAssetPicDto } from "./dto/create-asset-pic.dto";

@Injectable()
export class AssetPicService {

  constructor(
    @InjectRepository(AssetPic)
    private repo: Repository<AssetPic>,
  ) {}

  /* =========================================================
     CREATE PIC ASSET
  ========================================================= */

  async create(company_id: string, dto: CreateAssetPicDto) {

    /* =============================================
      TUTUP PIC LAMA
    ============================================= */

    const current = await this.repo.findOne({
      where: {
        asset_id: dto.asset_id,
        is_active: true,
      },
    });

    if (current) {
      current.is_active = false;
      current.tanggal_selesai = new Date(dto.tanggal_penyerahan);
      await this.repo.save(current);
    }

    /* =============================================
      BUAT PIC BARU
    ============================================= */

    const data = this.repo.create({
      company_id,
      asset_id: dto.asset_id,
      manpower_id: dto.manpower_id,
      location_id: dto.location_id,
      keterangan: dto.keterangan,
      tanggal_mulai: new Date(dto.tanggal_penyerahan),
      is_active: true,

      /* dokumentasi serah terima */
      foto: dto.foto || [],
      dokumen: dto.dokumen || [],
    });

    return this.repo.save(data);
  }
  /* =========================================================
     LIST PIC ASSET
  ========================================================= */
  async findAll(company_id: string) {
    const rows = await this.repo
      .createQueryBuilder("pic")
      .leftJoinAndSelect("pic.manpower", "manpower")
      .leftJoinAndSelect("manpower.jabatan", "jabatan")
      .leftJoinAndSelect("pic.asset", "asset")
      .leftJoinAndSelect("pic.location", "location")
      .where("pic.company_id = :company_id", { company_id })
      .andWhere("pic.is_active = true")
      .orderBy("pic.created_at", "DESC")
      .getMany();
    return rows;
  }

  /* =========================================================
     LIST DETAIL PIC ASSET
  ========================================================= */
  async findOne(company_id: string, id: string) {
    const data = await this.repo
      .createQueryBuilder("pic")
      .leftJoinAndSelect("pic.asset", "asset")
      .leftJoinAndSelect("pic.manpower", "manpower")
      .leftJoinAndSelect("manpower.jabatan", "jabatan")
      .leftJoinAndSelect("pic.location", "location")
      .where("pic.id = :id", { id })
      .andWhere("pic.company_id = :company_id", { company_id })
      .getOne();

    return data;
  }
  /* =========================================================
     DELETE
  ========================================================= */

  async remove(id: string) {

    const data = await this.repo.findOne({
      where:{ id }
    });

    if(!data) return null;

    data.is_active = false;
    data.tanggal_selesai = new Date();

    return this.repo.save(data);
  }

}