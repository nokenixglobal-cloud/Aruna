//==============================================================
// apps\api\src\core\role-permissions\role-permissions.module.ts
//==============================================================

import { Module } from "@nestjs/common";

import { TypeOrmModule } from "@nestjs/typeorm";

import {
  RolePermissionEntity,
} from "./entities/role-permission.entity";

import {
  RolePermissionsService,
} from "./role-permissions.service";

import {
  RolePermissionsController,
} from "./role-permissions.controller";

import {
  RoleEntity,
} from "../roles/entities/role.entity";

import {
  PermissionEntity,
} from "../permissions/entities/permission.entity";


@Module({

  imports: [

    TypeOrmModule.forFeature([

      RolePermissionEntity,

      RoleEntity,

      PermissionEntity,

    ]),

  ],

  controllers: [
    RolePermissionsController,
  ],

  providers: [
    RolePermissionsService,
  ],

  exports: [
    RolePermissionsService,
  ],

})
export class RolePermissionsModule {}