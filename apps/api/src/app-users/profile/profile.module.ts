//===================================================
// apps\api\src\app-users\profile\profile.module.ts
//===================================================

import { Module } from '@nestjs/common';

// CONTROLLER & SERVICE
import { ProfileController } from './profile.controller';
import { ProfileService } from './profile.service';
import { VerificationUploadService } from './verification-upload.service';
import { NotificationsModule } from '../../notifications/notifications.module';
import { UploadServiceModule } from '../../upload/upload-service.module';

@Module({
  imports: [
    NotificationsModule,
    UploadServiceModule,
  ],

  controllers: [
    ProfileController,
  ],

  providers: [
    ProfileService,
    VerificationUploadService,
  ],

  exports: [
    ProfileService, // ⬅️ INI KUNCI agar bisa dipakai AuthModule
  ],
})
export class ProfileModule {}
