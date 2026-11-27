//=====================================================================
// apps/api/src/master/company-type/company-type.public.controller.ts
//=====================================================================

import {
  Controller,
  Get,
} from "@nestjs/common";


import {
  CompanyTypeService,
} from "./company-type.service";


@Controller("master/public/company-types")
export class CompanyTypePublicController {


  constructor(

    private readonly service:
      CompanyTypeService,

  ) {}



  /* =====================================================
     PUBLIC LIST
  ===================================================== */

  @Get()
  async findAll() {

    return this.service.findAll();

  }

}