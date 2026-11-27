//================================================
// apps\api\src\settings\settings-system.module.ts
//================================================

import { Module } from '@nestjs/common';

import { BrandingModule } from './branding/branding.module';
import { FormatSettingModule } from './format-setting/format-setting.module';
import { NotificationsModule } from './notifications/notifications.module';
import { PeriodeModule } from './periode/periode.module';
import { RolesModule } from './roles/roles.module'; 
import { SecurityModule } from './security/security.module';
import { SystemModule } from './system/system.module';
import { TemplatesModule } from './templates/templates.module';


@Module({
  imports: [
    BrandingModule,
    FormatSettingModule,
    NotificationsModule,
    PeriodeModule,
    RolesModule,
    SecurityModule,
    TemplatesModule,
    SystemModule,    
  ],
})
export class SettingsSystemsModule {}
