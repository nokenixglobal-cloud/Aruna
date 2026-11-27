//=======================================================
// apps/api/src/core/company-addon-module/company-addon.service.ts
//=======================================================

import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { CompanyAddonRepository } from './repositories/company-addon.repository';

@Injectable()
export class CompanyAddonService {
  constructor(
    private readonly repository:
      CompanyAddonRepository,
  ) {}

  //=======================================================
  // GET ACTIVE ADDONS BY COMPANY
  //=======================================================

  async findActiveByCompany(
    companyId: string,
  ) {
    if (!companyId?.trim()) {
      throw new BadRequestException(
        'Company ID wajib diisi.',
      );
    }

    return this.repository.findByCompany(
      companyId.trim(),
      false,
    );
  }

  //=======================================================
  // GET ALL ADDONS BY COMPANY
  //=======================================================

  async findByCompany(
    companyId: string,
    includeInactive = true,
  ) {
    if (!companyId?.trim()) {
      throw new BadRequestException(
        'Company ID wajib diisi.',
      );
    }

    return this.repository.findByCompany(
      companyId.trim(),
      includeInactive,
    );
  }

  //=======================================================
  // GET ONE
  //=======================================================

  async findOne(
    id: string,
  ) {
    if (!id?.trim()) {
      throw new BadRequestException(
        'ID company addon wajib diisi.',
      );
    }

    const addon =
      await this.repository.findOne(
        id.trim(),
      );

    if (!addon) {
      throw new NotFoundException(
        'Company addon module tidak ditemukan.',
      );
    }

    return addon;
  }

  //=======================================================
  // ASSIGN ADDON TO COMPANY
  //
  // Dipakai ketika addon diberikan ke company.
  //=======================================================

  async assign(
    companyId: string,
    addonModuleId: string,
  ) {
    if (!companyId?.trim()) {
      throw new BadRequestException(
        'Company ID wajib diisi.',
      );
    }

    if (!addonModuleId?.trim()) {
      throw new BadRequestException(
        'Addon module ID wajib diisi.',
      );
    }

    const existing =
      await this.repository.findByCompanyAndAddon(
        companyId.trim(),
        addonModuleId.trim(),
      );

    // Sudah ada → aktifkan kembali
    if (existing) {
      if (existing.is_active) {
        throw new ConflictException(
          'Addon module sudah terpasang pada company.',
        );
      }

      return this.repository.activate(
        existing.id,
      );
    }

    return this.repository.create({
      company_id:
        companyId.trim(),

      addon_module_id:
        addonModuleId.trim(),

      is_active: true,
    });
  }

  //=======================================================
  // DEACTIVATE
  //=======================================================

  async deactivate(
    id: string,
  ) {
    await this.findOne(id);

    const updated =
      await this.repository.deactivate(
        id,
      );

    if (!updated) {
      throw new NotFoundException(
        'Company addon module tidak ditemukan.',
      );
    }

    return updated;
  }

  //=======================================================
  // ACTIVATE
  //=======================================================

  async activate(
    id: string,
  ) {
    await this.findOne(id);

    const updated =
      await this.repository.activate(
        id,
      );

    if (!updated) {
      throw new NotFoundException(
        'Company addon module tidak ditemukan.',
      );
    }

    return updated;
  }

  //=======================================================
  // REMOVE
  //=======================================================

  async remove(
    id: string,
  ) {
    await this.findOne(id);

    await this.repository.remove(id);

    return {
      success: true,
    };
  }
}