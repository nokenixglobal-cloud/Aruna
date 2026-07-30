//=============================================================
// apps\api\src\system\system-security\permissions\permissions.module.ts
//=============================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { PermissionsController } from "./permissions.controller";
import { PermissionsService } from "./permissions.service";
import { PermissionEntity } from "./entity/permission.entity";
import { MenuEntity } from "../menus/entity/menu.entity"; // ⬅ FIX PATH SESUAI PROJECTMU

@Module({
  imports: [
    TypeOrmModule.forFeature([
      PermissionEntity,
      MenuEntity, // ⬅ WAJIB TAMBAH INI
    ]),
  ],
  controllers: [PermissionsController],
  providers: [PermissionsService],
})
export class PermissionsModule {}