//==============================================================
// D:\aruna\apps\api\src\app-users\bootstrap\bootstrap.module.ts
//==============================================================

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AppUserController } from './bootstrap.controller';
import { AppUserService } from './bootstrap.service';
import { UserEntity } from './entities/user.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserEntity, // ⬅️ MASTER USER ENTITY
    ]),
  ],
  controllers: [
    AppUserController,
  ],
  providers: [
    AppUserService,
  ],
  exports: [
    TypeOrmModule, // ⬅️ supaya bisa dipakai module lain (tenant, products, dll)
    AppUserService,
  ],
})
export class BootstrapModule {}
