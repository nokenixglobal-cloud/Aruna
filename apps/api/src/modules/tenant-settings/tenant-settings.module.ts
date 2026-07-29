//========================================================================
// D:\aruna\apps\api\src\modules\tenant-settings\tenant-settings.module.ts
//========================================================================

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TenantSettingsEntity } from './entity/tenant-settings.entity';
import { TenantSettingsService } from './tenant-settings.service';
import { TenantSettingsController } from './tenant-settings.controller';

// ⬇️ IMPORT MODULE IDENTITAS TENANT (BUKAN SERVICE LANGSUNG)
import { TenantIdentityModule } from '../../tenant/tenant-identity/tenant-identity.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([TenantSettingsEntity]),
    TenantIdentityModule, // 🔥 supaya bisa inject TenantIdentityService
  ],
  controllers: [TenantSettingsController],
  providers: [TenantSettingsService],
  exports: [TenantSettingsService],
})
export class TenantSettingsModule {}
