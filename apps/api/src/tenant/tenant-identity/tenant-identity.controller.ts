//=========================================================================
// D:\aruna\apps\api\src\tenant\tenant-identity\tenant-identity.controller.ts
//=========================================================================

import {
  Controller,
  Get,
  Put,
  Param,
  Body,
  ParseUUIDPipe,
} from '@nestjs/common';
import { TenantIdentityService } from './tenant-identity.service';
import { UpdateTenantIdentityDto } from './dto/update-tenant-identity.dto';

@Controller('tenant')
export class TenantIdentityController {
  constructor(private readonly service: TenantIdentityService) {}

  // =========================
  // GET IDENTITAS TENANT
  // =========================
  @Get(':id')
  async getTenant(
    @Param('id', new ParseUUIDPipe()) id: string,
  ) {
    return this.service.getById(id);
  }

  // =========================
  // UPDATE IDENTITAS TENANT
  // =========================
  @Put(':id')
  async updateTenant(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateTenantIdentityDto,
  ) {
    return this.service.update(id, dto);
  }
}
