//=============================================================================
// D:\aruna\apps\api\src\company\company-legalitas\company-legalitas.service.ts
//=============================================================================

import { Injectable, NotFoundException } from '@nestjs/common';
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

    const entity = this.repo.create({
      ...dto,
      company_id: companyId,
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

    Object.assign(data, dto);

    return this.repo.save(data);
  }

  // ================= DELETE (SECURE) =================
  async remove(id: string, companyId: string) {
    const data = await this.findOne(id, companyId);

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