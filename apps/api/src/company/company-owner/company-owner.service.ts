//=====================================================================
// D:\aruna\apps\api\src\company\company-owner\company-owner.service.ts
//=====================================================================

import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { CompanyOwner } from "./entity/company-owner.entity";
import { CreateCompanyOwnerDto } from "./dto/create-company-owner.dto";
import { UpdateCompanyOwnerDto } from "./dto/update-company-owner.dto";

@Injectable()
export class CompanyOwnerService {
  constructor(
    @InjectRepository(CompanyOwner)
    private readonly repo: Repository<CompanyOwner>
  ) {}

  findAll(companyId: string) {
    return this.repo.find({
      where: { company_id: companyId, is_active: true },
      order: { created_at: "ASC" },
    });
  }

  create(companyId: string, dto: CreateCompanyOwnerDto) {
    const data = this.repo.create({
      ...dto,
      company_id: companyId,
    });
    return this.repo.save(data);
  }

  update(id: string, dto: UpdateCompanyOwnerDto) {
    return this.repo.update(id, dto);
  }

  softDelete(id: string) {
    return this.repo.update(id, { is_active: false });
  }
}
