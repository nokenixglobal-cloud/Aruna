import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { DataSource, Repository } from "typeorm";

import { AssetLocation } from "../asset-locations/entities/asset-location.entity";
import { CompanyAssets } from "../company-assets/entities/company-assets.entity";
import { Manpower } from "../../company-hrd/manpower/entities/manpower.entity";
import { AssetPic } from "./entities/asset-pic.entity";
import { CreateAssetPicDto } from "./dto/create-asset-pic.dto";
import { UpdateAssetPicDto } from "./dto/update-asset-pic.dto";

@Injectable()
export class AssetPicService {
  constructor(
    @InjectRepository(AssetPic)
    private readonly repo: Repository<AssetPic>,
    private readonly dataSource: DataSource,
  ) {}

  async create(companyId: string, dto: CreateAssetPicDto) {
    if (!companyId) throw new BadRequestException("company_id tidak ditemukan");

    const handoverDate = new Date(dto.tanggal_penyerahan);
    if (Number.isNaN(handoverDate.getTime())) {
      throw new BadRequestException("Tanggal serah terima tidak valid");
    }

    return this.dataSource.transaction(async (manager) => {
      const assetRepository = manager.getRepository(CompanyAssets);
      const manpowerRepository = manager.getRepository(Manpower);
      const locationRepository = manager.getRepository(AssetLocation);
      const assignmentRepository = manager.getRepository(AssetPic);

      // Lock the asset so concurrent handovers cannot leave two active PIC rows.
      const asset = await assetRepository
        .createQueryBuilder("asset")
        .setLock("pessimistic_write")
        .where("asset.id = :assetId AND asset.company_id = :companyId", {
          assetId: dto.asset_id,
          companyId,
        })
        .getOne();
      if (!asset) throw new NotFoundException("Aset tidak ditemukan pada company ini");

      const manpower = await manpowerRepository.findOne({
        where: { id: dto.manpower_id, company_id: companyId, employment_status: "active" },
      });
      if (!manpower) {
        throw new BadRequestException("PIC harus merupakan karyawan aktif pada company ini");
      }

      if (dto.location_id) {
        const location = await locationRepository.findOne({
          where: { id: dto.location_id, company_id: companyId, is_active: true },
        });
        if (!location) throw new BadRequestException("Lokasi tidak aktif atau bukan milik company ini");
      }

      const current = await assignmentRepository.findOne({
        where: { asset_id: dto.asset_id, company_id: companyId, is_active: true },
        order: { created_at: "DESC" },
      });

      if (current && handoverDate < new Date(current.tanggal_mulai)) {
        throw new BadRequestException("Tanggal serah terima tidak boleh mendahului penugasan aktif");
      }

      if (current) {
        current.is_active = false;
        current.tanggal_selesai = handoverDate;
        await assignmentRepository.save(current);
      }

      const assignment = assignmentRepository.create({
        company_id: companyId,
        asset_id: asset.id,
        manpower_id: manpower.id,
        location_id: dto.location_id ?? undefined,
        tanggal_mulai: handoverDate,
        keterangan: dto.keterangan?.trim() || undefined,
        is_active: true,
        foto: dto.foto ?? [],
        dokumen: dto.dokumen ?? [],
      });

      return assignmentRepository.save(assignment);
    });
  }

  async findAll(companyId: string) {
    if (!companyId) throw new BadRequestException("company_id tidak ditemukan");

    return this.repo
      .createQueryBuilder("pic")
      .leftJoinAndSelect("pic.manpower", "manpower")
      .leftJoinAndSelect("manpower.jabatan", "jabatan")
      .leftJoinAndSelect("manpower.unit_usaha", "unit_usaha")
      .leftJoinAndSelect("pic.asset", "asset")
      .leftJoinAndSelect("asset.kategori", "kategori")
      .leftJoinAndSelect("pic.location", "location")
      .where("pic.company_id = :companyId", { companyId })
      .orderBy("pic.tanggal_mulai", "DESC")
      .addOrderBy("pic.created_at", "DESC")
      .getMany();
  }

  async findOne(companyId: string, id: string) {
    if (!companyId) throw new BadRequestException("company_id tidak ditemukan");

    const assignment = await this.repo
      .createQueryBuilder("pic")
      .leftJoinAndSelect("pic.asset", "asset")
      .leftJoinAndSelect("asset.kategori", "kategori")
      .leftJoinAndSelect("asset.kondisi", "asset_condition")
      .leftJoinAndSelect("asset.status", "asset_status")
      .leftJoinAndSelect("asset.location", "asset_location")
      .leftJoinAndSelect("pic.manpower", "manpower")
      .leftJoinAndSelect("manpower.jabatan", "jabatan")
      .leftJoinAndSelect("manpower.unit_usaha", "unit_usaha")
      .leftJoinAndSelect("pic.location", "location")
      .where("pic.id = :id AND pic.company_id = :companyId", { id, companyId })
      .getOne();

    if (!assignment) throw new NotFoundException("Riwayat penugasan PIC tidak ditemukan");
    return assignment;
  }

  async update(companyId: string, id: string, dto: UpdateAssetPicDto) {
    if (!companyId) throw new BadRequestException("company_id tidak ditemukan");

    const assignment = await this.repo.findOne({
      where: { id, company_id: companyId, is_active: true },
    });
    if (!assignment) throw new NotFoundException("Penugasan PIC aktif tidak ditemukan");

    if (dto.location_id) {
      const location = await this.dataSource.getRepository(AssetLocation).findOne({
        where: { id: dto.location_id, company_id: companyId, is_active: true },
      });
      if (!location) throw new BadRequestException("Lokasi tidak aktif atau bukan milik company ini");
    }

    if (dto.tanggal_mulai) {
      const startDate = new Date(dto.tanggal_mulai);
      if (Number.isNaN(startDate.getTime())) throw new BadRequestException("Tanggal serah terima tidak valid");

      const previousAssignment = await this.repo.findOne({
        where: { asset_id: assignment.asset_id, company_id: companyId, is_active: false },
        order: { tanggal_selesai: "DESC" },
      });
      if (previousAssignment?.tanggal_selesai && startDate < new Date(previousAssignment.tanggal_selesai)) {
        throw new BadRequestException("Tanggal mulai tidak boleh mendahului akhir penugasan sebelumnya");
      }

      assignment.tanggal_mulai = startDate;
    }
    if (dto.location_id !== undefined) assignment.location_id = dto.location_id || undefined;
    if (dto.keterangan !== undefined) assignment.keterangan = dto.keterangan?.trim() || undefined;
    if (dto.foto !== undefined) assignment.foto = dto.foto;
    if (dto.dokumen !== undefined) assignment.dokumen = dto.dokumen;

    return this.repo.save(assignment);
  }

  async endAssignment(companyId: string, id: string) {
    if (!companyId) throw new BadRequestException("company_id tidak ditemukan");

    const assignment = await this.repo.findOne({
      where: { id, company_id: companyId, is_active: true },
    });
    if (!assignment) throw new NotFoundException("Penugasan PIC aktif tidak ditemukan");

    assignment.is_active = false;
    const today = new Date();
    const startedAt = new Date(assignment.tanggal_mulai);
    assignment.tanggal_selesai = today < startedAt ? startedAt : today;
    return this.repo.save(assignment);
  }
}
