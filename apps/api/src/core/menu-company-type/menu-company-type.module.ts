//==============================================================
// apps/api/src/core/menu-company-type/menu-company-type.module.ts
//==============================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { MenuCompanyTypeEntity } from "./entities/menu-company-type.entity";

import { MenuCompanyTypeController } from "./menu-company-type.controller";
import { MenuCompanyTypeService } from "./menu-company-type.service";

@Module({

  imports: [

    TypeOrmModule.forFeature([

      MenuCompanyTypeEntity,

    ]),

  ],

  controllers: [

    MenuCompanyTypeController,

  ],

  providers: [

    MenuCompanyTypeService,

  ],

  exports: [

    MenuCompanyTypeService,

  ],

})

export class MenuCompanyTypeModule {}