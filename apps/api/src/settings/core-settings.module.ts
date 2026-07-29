//=======================================================
// D:\aruna\apps\api\src\settings\core-settings.module.ts
//=======================================================

import { Module } from '@nestjs/common';

import { SecurityModule } from './security/security.module';
import { SettingsSystemModule } from './system/settings-system.module';
import { NotificationsModule } from './notifications/notifications.module';
import { RolesModule } from './roles/roles.module'; 

@Module({
  imports: [
    SettingsSystemModule,    
    SecurityModule,
    NotificationsModule,
    RolesModule, // 
  ],
})
export class CoreSettingsModule {}
