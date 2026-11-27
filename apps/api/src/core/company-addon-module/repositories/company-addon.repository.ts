//=======================================================
// apps/api/src/core/company-addon-module/repositories/company-addon.repository.ts
//=======================================================

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { CompanyAddonEntity } from '../entities/company-addon.entity';

@Injectable()
export class CompanyAddonRepository {
  constructor(
    @InjectRepository(CompanyAddonEntity)
    private readonly repo: Repository<CompanyAddonEntity>,
  ) {}

  //=======================================================
  // FIND ALL BY COMPANY
  //=======================================================

  async findByCompany(
    companyId: string,
    includeInactive = false,
  ): Promise<CompanyAddonEntity[]> {
    return this.repo.find({
      where: includeInactive
        ? {
            company_id: companyId,
          }
        : {
            company_id: companyId,
            is_active: true,
          },
      order: {
        created_at: 'ASC',
      },
    });
  }

  //=======================================================
  // FIND ONE
  //=======================================================

  async findOne(
    id: string,
  ): Promise<CompanyAddonEntity | null> {
    return this.repo.findOne({
      where: {
        id,
      },
    });
  }

  //=======================================================
  // FIND BY COMPANY + ADDON
  //=======================================================

  async findByCompanyAndAddon(
    companyId: string,
    addonModuleId: string,
  ): Promise<CompanyAddonEntity | null> {
    return this.repo.findOne({
      where: {
        company_id: companyId,
        addon_module_id: addonModuleId,
      },
    });
  }

  //=======================================================
  // CREATE
  //=======================================================

  async create(
    data: Partial<CompanyAddonEntity>,
  ): Promise<CompanyAddonEntity> {
    const entity =
      this.repo.create(data);

    return this.repo.save(entity);
  }

  //=======================================================
  // UPDATE
  //=======================================================

  async update(
    id: string,
    data: Partial<CompanyAddonEntity>,
  ): Promise<CompanyAddonEntity | null> {
    await this.repo.update(
      id,
      data,
    );

    return this.findOne(id);
  }

  //=======================================================
  // DEACTIVATE
  //=======================================================

  async deactivate(
    id: string,
  ): Promise<CompanyAddonEntity | null> {
    return this.update(
      id,
      {
        is_active: false,
        deactivated_at: new Date(),
      },
    );
  }

  //=======================================================
  // ACTIVATE
  //=======================================================

  async activate(
    id: string,
  ): Promise<CompanyAddonEntity | null> {
    return this.update(
      id,
      {
        is_active: true,
        deactivated_at: null,
      },
    );
  }

  //=======================================================
  // DELETE
  //=======================================================

  async remove(
    id: string,
  ) {
    return this.repo.delete(id);
  }
}
