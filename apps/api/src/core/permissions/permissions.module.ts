//====================================================
// apps\api\src\core\permissions\permissions.module.ts
//====================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { PermissionsController } from "./permissions.controller";
import { PermissionsService } from "./permissions.service";

import { PermissionEntity } from "./entities/permission.entity";

import {
  MenuEntity,
} from "../../core/base-menus/entities/menu.entity";

import {
  LevelMenuEntity,
} from "../../core/level-menus/entities/level-menu.entity";


@Module({

  imports: [

    TypeOrmModule.forFeature([

      PermissionEntity,

      MenuEntity,

      LevelMenuEntity,

    ]),

  ],

  controllers: [
    PermissionsController,
  ],

  providers: [
    PermissionsService,
  ],

})

export class PermissionsModule {}