//=======================================================
// apps/api/src/core/company-addon-module/company-addon.controller.ts
//=======================================================

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';

import { CompanyAddonService } from './company-addon.service';

@Controller('company-addon-modules')
export class CompanyAddonController {
  constructor(
    private readonly service:
      CompanyAddonService,
  ) {}

  //=======================================================
  // GET ACTIVE ADDONS
  //
  // GET /company-addon-modules/company/:companyId
  //=======================================================

  @Get('company/:companyId')
  async findByCompany(
    @Param('companyId')
    companyId: string,

    @Query('includeInactive')
    includeInactive?: string,
  ) {
    return this.service.findByCompany(
      companyId,
      includeInactive === 'true',
    );
  }

  //=======================================================
  // GET ONE
  //=======================================================

  @Get(':id')
  async findOne(
    @Param('id')
    id: string,
  ) {
    return this.service.findOne(id);
  }

  //=======================================================
  // ASSIGN ADDON
  //
  // POST /company-addon-modules
  //
  // Body:
  // {
  //   "company_id": "...",
  //   "addon_module_id": "..."
  // }
  //=======================================================

  @Post()
  async assign(
    @Body()
    body: {
      company_id: string;
      addon_module_id: string;
    },
  ) {
    return this.service.assign(
      body.company_id,
      body.addon_module_id,
    );
  }

  //=======================================================
  // ACTIVATE
  //=======================================================

  @Patch(':id/activate')
  async activate(
    @Param('id')
    id: string,
  ) {
    return this.service.activate(id);
  }

  //=======================================================
  // DEACTIVATE
  //=======================================================

  @Patch(':id/deactivate')
  async deactivate(
    @Param('id')
    id: string,
  ) {
    return this.service.deactivate(id);
  }

  //=======================================================
  // DELETE
  //=======================================================

  @Delete(':id')
  async remove(
    @Param('id')
    id: string,
  ) {
    return this.service.remove(id);
  }
}