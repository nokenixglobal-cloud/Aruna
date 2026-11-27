//=====================================================================
// apps/api/src/master/company-type/company-type.module.ts
//=====================================================================

import {
  Module,
} from "@nestjs/common";


import {
  TypeOrmModule,
} from "@nestjs/typeorm";


import {
  CompanyTypeEntity,
} from "./entities/company-type.entity";


import {
  CompanyTypeController,
} from "./company-type.controller";


import {
  CompanyTypePublicController,
} from "./company-type.public.controller";


import {
  CompanyTypeService,
} from "./company-type.service";


@Module({

  imports: [

    TypeOrmModule.forFeature([
      CompanyTypeEntity,
    ]),

  ],


  controllers: [

    CompanyTypeController,

    CompanyTypePublicController,

  ],


  providers: [

    CompanyTypeService,

  ],


  exports: [

    CompanyTypeService,

    TypeOrmModule,

  ],

})


export class CompanyTypeModule {}