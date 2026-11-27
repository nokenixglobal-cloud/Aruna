//====================================================================
// apps\api\src\company\company-legalitas\company-legalitas.service.ts
//====================================================================

import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThanOrEqual } from 'typeorm';

import { CompanyLegalitas } from './entities/company-legalitas.entity';
import { CreateCompanyLegalitasDto } from './dto/create-company-legalitas.dto';
import { UpdateCompanyLegalitasDto } from './dto/update-company-legalitas.dto';

@Injectable()
export class CompanyLegalitasService {
  constructor(
    @InjectRepository(CompanyLegalitas)
    private readonly repo: Repository<CompanyLegalitas>,
  ) {}

  // ================= CREATE =================
  async create(dto: CreateCompanyLegalitasDto, companyId: string) {
    const normalizedName = dto.nama.trim().toLocaleLowerCase('id-ID');
    const sourceKey = normalizedName === 'npwp' ? 'npwp' : normalizedName === 'nib' ? 'nib' : null;

    if (sourceKey) {
      const existing = await this.repo.findOne({ where: { company_id: companyId, source_key: sourceKey } });
      if (existing) {
        throw new BadRequestException(`${sourceKey.toUpperCase()} sudah terdaftar. Ubah data melalui dokumen yang sudah ada.`);
      }
    }

    const entity = this.repo.create({
      ...dto,
      company_id: companyId,
      ...(sourceKey ? { source_key: sourceKey } : {}),
    });

    return this.repo.save(entity);
  }

  // ================= FIND ALL =================
  async findAll(companyId: string) {
    return this.repo.find({
      where: { company_id: companyId },
      order: { created_at: 'DESC' },
    });
  }

  // ================= FIND ONE (SECURE) =================
  async findOne(id: string, companyId: string) {
    const data = await this.repo.findOne({
      where: { id, company_id: companyId },
    });

    if (!data) {
      throw new NotFoundException('Legalitas tidak ditemukan');
    }

    return data;
  }

  // ================= UPDATE (SECURE) =================
  async update(
    id: string,
    companyId: string,
    dto: UpdateCompanyLegalitasDto,
  ) {
    const data = await this.findOne(id, companyId);

    if (data.source_key) {
      if (dto.nama !== undefined && dto.nama !== data.nama) {
        throw new BadRequestException('Jenis legalitas NIB/NPWP tidak dapat diubah.');
      }
      if (dto.nomor !== undefined) data.nomor = dto.nomor;
      if (dto.tanggal_terbit !== undefined) data.tanggal_terbit = dto.tanggal_terbit;
      if (dto.tanggal_berakhir !== undefined) data.tanggal_berakhir = dto.tanggal_berakhir;
      if (dto.instansi_penerbit !== undefined) data.instansi_penerbit = dto.instansi_penerbit;
      if (dto.file_url !== undefined) data.file_url = dto.file_url;
      if (dto.keterangan !== undefined) data.keterangan = dto.keterangan;
    } else {
      Object.assign(data, dto);
    }

    return this.repo.save(data);
  }

  // ================= DELETE (SECURE) =================
  async remove(id: string, companyId: string) {
    const data = await this.findOne(id, companyId);

    if (data.source_key) {
      throw new BadRequestException('Dokumen dari setup awal tidak dapat dihapus.');
    }

    await this.repo.softRemove(data);

    return { message: 'Deleted successfully' };
  }

  // ================= AUTO EXPIRED CHECK (OPTIONAL) =================
  async markExpired(companyId: string) {

    const today = new Date().toISOString().split("T")[0];

    const expired = await this.repo.find({
      where: {
        company_id: companyId,
        tanggal_berakhir: LessThanOrEqual(today),
      },
    });

    return {
      message: "Expired check done",
      total_expired: expired.length,
      data: expired,
    };
  }
}
