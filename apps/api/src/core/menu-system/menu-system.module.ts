//=====================================================================
// apps/api/src/core/menu_system/menu-system.module.ts
//=====================================================================

import {
  Module,
} from "@nestjs/common";

import {
  TypeOrmModule,
} from "@nestjs/typeorm";

import {
  MenuSystemEntity,
} from "./entities/menu-system.entity";

import {
  MenuEntity,
} from "../base-menus/entities/menu.entity";

import {
  MenuSystemController,
} from "./menu-system.controller";

import {
  MenuSystemService,
} from "./menu-system.service";

/* =====================================================
   MODULE
===================================================== */

@Module({

  imports: [

    TypeOrmModule.forFeature([

      MenuSystemEntity,

      MenuEntity,

    ]),

  ],

  controllers: [

    MenuSystemController,

  ],

  providers: [

    MenuSystemService,

  ],

  exports: [

    MenuSystemService,

  ],

})
export class MenuSystemModule {}

