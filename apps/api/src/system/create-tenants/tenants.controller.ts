//============================================================
// D:\aruna\apps\api\src\modules\tenants\tenants.controller.ts
//============================================================

import {
  Controller,
  Post,
  Get,
  Put,
  Param,
  Body,
  Req,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { TenantsService } from './tenants.service';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from '../../app-users/bootstrap/entities/user.entity';
import { AuthGuard } from '@nestjs/passport';

@Controller('tenant')
@UseGuards(AuthGuard('jwt-user')) // USER LOGIN
export class TenantsController {
  constructor(
    private readonly service: TenantsService,
    @InjectRepository(UserEntity)
    private readonly usersRepo: Repository<UserEntity>,
  ) {}

  // ==================================================
  // CREATE TENANT (SETUP AWAL / BUKA TOKO)
  // ==================================================
  @Post()
  async create(@Req() req, @Body() dto: CreateTenantDto) {
    const userId = req.user?.id;

    if (!userId) {
      throw new BadRequestException('User tidak valid');
    }

    const result = await this.service.create(dto, userId);

    // simpan tenant aktif ke user (opsional, tapi rapi)
    await this.usersRepo.update(userId, {
      tenant_id: result.tenant.id,
    });

    return result;
  }

  // ==================================================
  // READ TENANT (SELLER SETTINGS)
  // ==================================================
  @Get(':tenantId')
  async getTenant(@Param('tenantId') tenantId: string) {
    if (!tenantId) {
      throw new BadRequestException('Tenant ID tidak valid');
    }

    const data = await this.service.findSettingsByTenantId(tenantId);
    return { data };
  }

  // ==================================================
  // READ ALIAS (OPTIONAL)
  // ==================================================
  @Get(':tenantId/settings')
  async getSettings(@Param('tenantId') tenantId: string) {
    if (!tenantId) {
      throw new BadRequestException('Tenant ID tidak valid');
    }

    const data = await this.service.findSettingsByTenantId(tenantId);
    return { data };
  }

  // ==================================================
  // UPDATE TENANT SETTINGS (SELLER)
  // dipakai oleh:
  // PUT /seller/[tenantId]/settings
  // ==================================================
  @Put(':tenantId/settings')
  async updateSettings(
    @Param('tenantId') tenantId: string,
    @Body() dto: any,
  ) {
    if (!tenantId) {
      throw new BadRequestException('Tenant ID tidak valid');
    }

    return this.service.updateSettings(tenantId, dto);
  }
}
