//===========================================================================
// D:\aruna\apps\api\src\assets\asset-disposals\asset-disposals.service.ts
//===========================================================================


import { Injectable, NotFoundException, BadRequestException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { AssetDisposals } from "./entities/asset-disposals.entity";

@Injectable()
export class AssetDisposalsService {

  constructor(
    @InjectRepository(AssetDisposals)
    private repo: Repository<AssetDisposals>
  ) {}

  async create(dto: any, companyId: string) {
    if (!dto.asset_id || !dto.tanggal_pengajuan) {
      throw new BadRequestException("Data tidak lengkap");
    }

    const data = this.repo.create({
      ...dto,
      company_id: companyId,
      status: "pending",
    });

    return this.repo.save(data);
  }

  async findAll() {
    return this.repo.find({
      order: { created_at: "DESC" },
    });
  }

  async findOne(id: string) {
    const data = await this.repo.findOne({ where: { id } });
    if (!data) throw new NotFoundException("Data tidak ditemukan");
    return data;
  }

  async approve(id: string, userId: string) {
    const data = await this.findOne(id);

    data.status = "approved";
    data.approved_by = userId;

    return this.repo.save(data);
  }

  async execute(id: string) {
    const data = await this.findOne(id);

    if (data.status !== "approved") {
      throw new BadRequestException("Harus disetujui dulu");
    }

    data.status = "executed";
    data.tanggal_eksekusi = new Date().toISOString().split("T")[0];

    return this.repo.save(data);
  }
}