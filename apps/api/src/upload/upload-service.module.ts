import { Module } from '@nestjs/common';
import { UploadService } from './company-logo/upload.service';

/**
 * Shared provider module for UploadService.
 * Keep this module independent from feature modules to avoid import cycles
 * between profile/authentication and the full UploadModule.
 */
@Module({
  providers: [UploadService],
  exports: [UploadService],
})
export class UploadServiceModule {}
