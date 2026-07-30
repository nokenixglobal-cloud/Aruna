//===================================================
// apps\api\src\app-users\profile\profile.module.ts
//===================================================

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// CONTROLLER & SERVICE
import { ProfileController } from './profile.controller';
import { ProfileService } from './profile.service';

// OPTIONAL: kalau ProfileService pakai entity
// import { UserProfileEntity } from './entities/user-profile.entity';

@Module({
  imports: [
    // Kalau pakai entity, aktifkan ini
    // TypeOrmModule.forFeature([UserProfileEntity]),
  ],

  controllers: [
    ProfileController,
  ],

  providers: [
    ProfileService,
  ],

  exports: [
    ProfileService, // ⬅️ INI KUNCI agar bisa dipakai AuthModule
  ],
})
export class ProfileModule {}
