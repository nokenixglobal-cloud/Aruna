//==========================================================
// apps/api/src/company/approval-config/approval-config.controller.ts
//==========================================================

import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Put,
} from '@nestjs/common';

import { ApprovalConfigService } from './approval-config.service';
import { UpdateApprovalConfigDto } from './dto/update-approval-config.dto';


@Controller(
  'company/:companyId/approval-config',
)
export class ApprovalConfigController {

  constructor(
    private readonly service:
      ApprovalConfigService,
  ) {}


  //========================================================
  // GET COMPANY APPROVAL CONFIGURATION
  //
  // GET
  // /company/:companyId/approval-config
  //
  // Mengambil:
  //
  // - menu company yang support approval
  // - company approval config
  // - company roles
  // - workflow steps
  //
  // GET TIDAK membuat konfigurasi baru.
  //========================================================

  @Get()
  async getByCompany(
    @Param('companyId')
    companyId: string,
  ) {

    if (!companyId) {
      throw new BadRequestException(
        'Company ID wajib diisi',
      );
    }


    return this.service.getByCompany(
      companyId,
    );

  }

  @Get('addon-status')
  async getAddonStatus(
    @Param('companyId') companyId: string,
  ) {
    if (!companyId) {
      throw new BadRequestException('Company ID wajib diisi');
    }
    return this.service.getAddonStatus(companyId);
  }


  //========================================================
  // GET COMPANY ROLES
  //
  // GET
  // /company/:companyId/approval-config/roles
  //
  // Hanya mengambil role milik company.
  //
  // Sumber:
  // core.company_roles
  //========================================================

  @Get('roles')
  async getCompanyRoles(
    @Param('companyId')
    companyId: string,
  ) {

    if (!companyId) {
      throw new BadRequestException(
        'Company ID wajib diisi',
      );
    }


    return this.service.getCompanyRoles(
      companyId,
    );

  }


  //========================================================
  // GET WORKFLOW BY MODULE
  //
  // GET
  // /company/:companyId/approval-config/:menuId/workflow
  //
  // Mengambil workflow module tertentu.
  //
  // Role yang dikembalikan hanya role milik company.
  //========================================================

  @Get(':menuId/workflow')
  async getWorkflow(
    @Param('companyId')
    companyId: string,

    @Param('menuId')
    menuId: string,
  ) {

    if (!companyId) {
      throw new BadRequestException(
        'Company ID wajib diisi',
      );
    }


    if (!menuId) {
      throw new BadRequestException(
        'Menu ID wajib diisi',
      );
    }


    return this.service.getWorkflow(
      companyId,
      menuId,
    );

  }


  //========================================================
  // UPDATE COMPANY APPROVAL CONFIGURATION
  //
  // PUT
  // /company/:companyId/approval-config
  //
  // Body:
  //
  // {
  //   "menu_id": "uuid",
  //   "need_approval": true,
  //   "workflow_mode": "SEQ"
  // }
  //
  // Hanya menu yang:
  //
  // 1. Dimiliki company
  // 2. Support approval secara global
  //
  // yang boleh disimpan.
  //========================================================

  @Put()
  async update(
    @Param('companyId')
    companyId: string,

    @Body()
    dto: UpdateApprovalConfigDto,
  ) {

    if (!companyId) {
      throw new BadRequestException(
        'Company ID wajib diisi',
      );
    }


    if (!dto?.menu_id) {
      throw new BadRequestException(
        'Menu ID wajib diisi',
      );
    }


    if (
      typeof dto.need_approval !==
      'boolean'
    ) {
      throw new BadRequestException(
        'need_approval wajib berupa boolean',
      );
    }


    return this.service.update(
      companyId,
      dto,
    );

  }

}
