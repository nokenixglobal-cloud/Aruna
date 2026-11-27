//======================================================
// apps/api/src/core/level-menus/level-menus.module.ts
//======================================================

import {

  Module,

} from "@nestjs/common";

import {

  TypeOrmModule,

} from "@nestjs/typeorm";

import {

  LevelMenuEntity,

} from "./entities/level-menu.entity";

import {

  MenuEntity,

} from "../base-menus/entities/menu.entity";

import {

  LevelMenusController,

} from "./level-menus.controller";

import {

  LevelMenusService,

} from "./level-menus.service";

/* =====================================================
   MODULE
===================================================== */

@Module({

  imports: [

    TypeOrmModule.forFeature([

      LevelMenuEntity,

      MenuEntity,

    ]),

  ],

  controllers: [

    LevelMenusController,

  ],

  providers: [

    LevelMenusService,

  ],

  exports: [

    LevelMenusService,

  ],

})

export class LevelMenusModule {}