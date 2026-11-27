//==============================================================
// apps/api/src/core/menu-company-type/menu-company-type.controller.ts
//==============================================================

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
} from "@nestjs/common";

import { MenuCompanyTypeService } from "./menu-company-type.service";
import { CreateMenuCompanyTypeDto } from "./dto/create-menu-company-type.dto";

@Controller("menu-company-type")
export class MenuCompanyTypeController {

  constructor(

    private readonly service: MenuCompanyTypeService,

  ) {}

  /* =====================================================
     LIST COMPANY CONFIG
  ===================================================== */

  @Get()
  findAll() {

    return this.service.findAll();

  }

  /* =====================================================
     DETAIL COMPANY TYPE
  ===================================================== */

  @Get(":companyTypeKode")
  findOne(

    @Param("companyTypeKode")
    companyTypeKode: string,

  ) {

    return this.service.findOne(
      companyTypeKode,
    );

  }

  /* =====================================================
     CREATE CONFIGURATION
  ===================================================== */

  @Post()
  create(

    @Body()
    dto: CreateMenuCompanyTypeDto,

  ) {

    return this.service.create(
      dto,
    );

  }

  /* =====================================================
     REPLACE CONFIGURATION
  ===================================================== */

  @Put(":companyTypeKode")
  update(

    @Param("companyTypeKode")
    companyTypeKode: string,

    @Body()
    dto: CreateMenuCompanyTypeDto,

  ) {

    return this.service.update(
      companyTypeKode,
      dto,
    );

  }

  /* =====================================================
     DELETE SINGLE MENU FROM COMPANY TYPE
  ===================================================== */

  @Delete(":companyTypeKode/:menuId")
  remove(

    @Param("companyTypeKode")
    companyTypeKode: string,

    @Param("menuId")
    menuId: string,

  ) {

    return this.service.remove(
      companyTypeKode,
      menuId,
    );

  }

}