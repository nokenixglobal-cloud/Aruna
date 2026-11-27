//===============================================================
// apps\api\src\assets\asset-disposals\asset-disposals.service.ts
//===============================================================


import { Injectable, NotFoundException, BadRequestException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { AssetDisposals } from "./entities/asset-disposals.entity";
import { CompanyAssets } from "../company-assets/entities/company-assets.entity";
import { CreateAssetDisposalDto } from "./dto/create-asset-disposal.dto";

@Injectable()
export class AssetDisposalsService {

  constructor(
    @InjectRepository(AssetDisposals)
    private repo: Repository<AssetDisposals>,
    @InjectRepository(CompanyAssets)
    private readonly assetsRepo: Repository<CompanyAssets>,
  ) {}

  async create(dto: CreateAssetDisposalDto, companyId: string, userId?: string) {
    if (!companyId || !dto.asset_id || typeof dto.alasan !== "string" || !dto.alasan.trim()) {
      throw new BadRequestException("Aset, tanggal pengajuan, dan alasan wajib diisi");
    }
    if (typeof dto.tanggal_pengajuan !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dto.tanggal_pengajuan)) {
      throw new BadRequestException("Tanggal pengajuan tidak valid");
    }
    const parsedDate = new Date(`${dto.tanggal_pengajuan}T00:00:00Z`);
    if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== dto.tanggal_pengajuan) {
      throw new BadRequestException("Tanggal pengajuan tidak valid");
    }
    const asset = await this.assetsRepo.findOne({ where: { id: dto.asset_id, company_id: companyId } });
    if (!asset) throw new NotFoundException("Aset tidak ditemukan pada company ini");
    const nilaiBuku = Number(dto.nilai_buku);
    const nilaiSisa = Number(dto.nilai_sisa ?? 0);
    if (!Number.isFinite(nilaiBuku) || nilaiBuku < 0 || !Number.isFinite(nilaiSisa) || nilaiSisa < 0) {
      throw new BadRequestException("Nilai buku dan nilai sisa harus berupa angka nol atau lebih");
    }

    const data = this.repo.create({
      asset_id: asset.id,
      company_id: companyId,
      tanggal_pengajuan: dto.tanggal_pengajuan,
      alasan: dto.alasan.trim(),
      nilai_buku: nilaiBuku,
      nilai_sisa: nilaiSisa,
      created_by: userId,
      status: "pending",
    });

    return this.repo.save(data);
  }

  async findAll(companyId: string) {
    return this.repo.find({
      where: { company_id: companyId },
      order: { created_at: "DESC" },
    });
  }

  async findOne(id: string, companyId: string) {
    const data = await this.repo.findOne({ where: { id, company_id: companyId } });
    if (!data) throw new NotFoundException("Data tidak ditemukan");
    return data;
  }

  async approve(id: string, companyId: string, userId?: string) {
    const data = await this.findOne(id, companyId);
    if (data.status !== "pending") throw new BadRequestException("Hanya pengajuan yang menunggu yang dapat disetujui");

    data.status = "approved";
    data.approved_by = userId;

    return this.repo.save(data);
  }

  async execute(id: string, companyId: string) {
    const data = await this.findOne(id, companyId);

    if (data.status !== "approved") {
      throw new BadRequestException("Harus disetujui dulu");
    }

    data.status = "executed";
    data.tanggal_eksekusi = new Date().toISOString().split("T")[0];

    return this.repo.save(data);
  }
}
