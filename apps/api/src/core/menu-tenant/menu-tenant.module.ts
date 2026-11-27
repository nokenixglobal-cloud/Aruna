//====================================================
// apps\api\src\core\menu-tenant\menu-tenant.module.ts
//====================================================

import {
  Module,
} from "@nestjs/common";

import {
  TypeOrmModule,
} from "@nestjs/typeorm";

import {
  MenuTenantEntity,
} from "./entities/menu-tenant.entity";

import {
  MenuEntity,
} from "../base-menus/entities/menu.entity";

import {
  MenuTenantController,
} from "./menu-tenant.controller";

import {
  MenuTenantService,
} from "./menu-tenant.service";

/* =====================================================
   MODULE
===================================================== */

@Module({

  imports: [

    TypeOrmModule.forFeature([

      MenuTenantEntity,

      MenuEntity,

    ]),

  ],

  controllers: [

    MenuTenantController,

  ],

  providers: [

    MenuTenantService,

  ],

  exports: [

    MenuTenantService,

  ],

})
export class MenuTenantModule {}
