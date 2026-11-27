//=====================================================================
// apps/api/src/core/menu_bidang_usaha/menu-bidang-usaha.module.ts
//=====================================================================

import {
  Module,
} from "@nestjs/common";

import {
  TypeOrmModule,
} from "@nestjs/typeorm";

import { MenuBidangUsahaEntity } from "./entities/menu-bidang-usaha.entity";
import { MenuEntity } from "../base-menus/entities/menu.entity";
import { BidangUsahaEntity } from "../../master/bidang-usaha/entities/bidang-usaha.entity";

import { MenuBidangUsahaController } from "./menu-bidang-usaha.controller";
import { MenuBidangUsahaService } from "./menu-bidang-usaha.service";

@Module({

  imports: [

    TypeOrmModule.forFeature([

      MenuBidangUsahaEntity,

      MenuEntity,

      BidangUsahaEntity,

    ]),

  ],

  controllers: [

    MenuBidangUsahaController,

  ],

  providers: [

    MenuBidangUsahaService,

  ],

  exports: [

    MenuBidangUsahaService,

  ],

})

export class MenuBidangUsahaModule {}