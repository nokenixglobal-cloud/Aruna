//=================================================================
// apps\api\src\company\company-supplier\company-supplier.service.ts
//=================================================================

import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { SupplierEntity } from "./entities/supplier.entity";
import { CreateSupplierDto } from "./dto/create-supplier.dto";
import { UpdateSupplierDto } from "./dto/update-supplier.dto";

@Injectable()
export class CompanySupplierService {
  constructor(
    @InjectRepository(SupplierEntity)
    private repo: Repository<SupplierEntity>
  ) {}

  async findAll(companyId: string) {
    return this.repo.find({
      where: { company_id: companyId },
      order: { created_at: "DESC" },
    });
  }

  async create(companyId: string, dto: CreateSupplierDto) {
    const data = this.repo.create({
      ...dto,
      company_id: companyId,
    });

    return this.repo.save(data);
  }

  async update(companyId: string, dto: UpdateSupplierDto) {
    const exist = await this.repo.findOne({
      where: {
        supplier_uuid: dto.supplier_uuid,
        company_id: companyId,
      },
    });

    if (!exist) throw new NotFoundException("Supplier tidak ditemukan");

    Object.assign(exist, dto);
    return this.repo.save(exist);
  }

  async remove(companyId: string, id: string) {
    const exist = await this.repo.findOne({
      where: {
        supplier_uuid: id,
        company_id: companyId,
      },
    });

    if (!exist) throw new NotFoundException("Supplier tidak ditemukan");

    return this.repo.remove(exist);
  }
}