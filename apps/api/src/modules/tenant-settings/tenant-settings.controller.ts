//=========================================================================
// apps\api\src\modules\tenant-settings\tenant-settings.controller.ts sector_id
//=========================================================================

import {
  Controller,
  Get,
  Put,
  Post,
  Delete,
  Param,
  Body,
} from '@nestjs/common';
import { TenantSettingsService } from './tenant-settings.service';
import { UpdateTenantSettingsDto } from './dto/update-tenant-settings.dto';
import { TenantIdentityService } from '../../system/onboarding/tenant-identity/tenant-identity.service';

@Controller('seller/:tenantId/settings')
export class TenantSettingsController {
  constructor(
    private readonly service: TenantSettingsService,
    private readonly tenantIdentityService: TenantIdentityService, // ⬅ tambah
  ) {}

  // ======================================================
  // GET SETTINGS + IDENTITAS USAHA
  // ======================================================
  @Get()
  async getSettings(
    @Param('tenantId') tenantId: string,
  ) {
    const settings = await this.service.getByTenantId(tenantId);
    const tenant = await this.tenantIdentityService.getById(tenantId);

    return {
      ...settings,

      // 🔥 DATA IDENTITAS USAHA
      tagline: tenant.tagline,
      jam_buka: tenant.jam_buka,
      jam_tutup: tenant.jam_tutup,
      alamat_detail: tenant.alamat_detail,
      telepon: tenant.telepon,
      email: tenant.email,
      facebook: tenant.facebook,
      instagram: tenant.instagram,
      tiktok: tenant.tiktok,
      sector_name: tenant.sector_name,
    };
  }

  // ======================================================
  // UPDATE SETTINGS (SELLER SAFE)
  // ======================================================
  @Put()
  updateSettings(
    @Param('tenantId') tenantId: string,
    @Body() dto: UpdateTenantSettingsDto,
  ) {
    return this.service.update(tenantId, dto);
  }

  // ======================================================
  // RESET TO DEFAULT
  // ======================================================
  @Post('reset')
  resetSettings(
    @Param('tenantId') tenantId: string,
  ) {
    return this.service.resetToDefault(tenantId);
  }

  // ======================================================
  // DELETE SETTINGS
  // ======================================================
  @Delete()
  deleteSettings(
    @Param('tenantId') tenantId: string,
  ) {
    return this.service.remove(tenantId);
  }
}
