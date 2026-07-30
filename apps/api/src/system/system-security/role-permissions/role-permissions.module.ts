//=======================================================================================
// apps\api\src\system\system-security\role-permissions\role-permissions.module.ts
//=======================================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { RolePermissionEntity } from "./entity/role-permission.entity";
import { RolePermissionsService } from "./role-permissions.service";
import { RolePermissionsController } from "./role-permissions.controller";

@Module({
  imports: [TypeOrmModule.forFeature([RolePermissionEntity])],
  controllers: [RolePermissionsController],
  providers: [RolePermissionsService],
})
export class RolePermissionsModule {}