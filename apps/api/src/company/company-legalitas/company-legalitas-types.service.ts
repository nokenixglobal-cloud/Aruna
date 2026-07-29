//===================================================================================
// D:\aruna\apps\api\src\company\company-legalitas\company-legalitas-types.service.ts
//===================================================================================

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { CompanyLegalitasType } from './entities/company-legalitas-types.entity';
import { CreateCompanyLegalitasTypeDto } from './dto/create-company-legalitas-type.dto';
import { UpdateCompanyLegalitasTypeDto } from './dto/update-company-legalitas-type.dto';

@Injectable()
export class CompanyLegalitasTypesService {
  constructor(
    @InjectRepository(CompanyLegalitasType)
    private readonly repo: Repository<CompanyLegalitasType>,
  ) {}

  // ================= CREATE =================
  async create(dto: CreateCompanyLegalitasTypeDto, companyId: string) {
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
      order: { name: 'ASC' },
    });
  }

  // ================= FIND ONE =================
  async findOne(id: string, companyId: string) {
    const data = await this.repo.findOne({
      where: { id, company_id: companyId },
    });

    if (!data) throw new NotFoundException('Legalitas type tidak ditemukan');

    return data;
  }

  // ================= UPDATE =================
  async update(
    id: string,
    companyId: string,
    dto: UpdateCompanyLegalitasTypeDto,
  ) {
    const data = await this.findOne(id, companyId);

    Object.assign(data, dto);

    return this.repo.save(data);
  }

  // ================= DELETE =================
  async remove(id: string, companyId: string) {
    const data = await this.findOne(id, companyId);

    await this.repo.softRemove(data);

    return { message: 'Deleted successfully' };
  }
}