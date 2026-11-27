//=====================================================================
// apps/api/src/master/company-type/company-type.controller.ts
//=====================================================================

import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
} from "@nestjs/common";


import { AdminGuard } from "../../system/guards/admin.guard";
import { CompanyTypeService } from "./company-type.service";
import { CreateCompanyTypeDto } from "./dto/create-company-type.dto";
import { UpdateCompanyTypeDto } from "./dto/update-company-type.dto";


@Controller("/master/company-types")
@UseGuards(AdminGuard)
export class CompanyTypeController {


  constructor(
    private readonly service:
      CompanyTypeService,

  ) {}



  /* =====================================================
     LIST ADMIN
  ===================================================== */

  @Get()
  async findAll() {
    return this.service.findAll();

  }



  /* =====================================================
     CREATE
  ===================================================== */

  @Post()
  async create(
    @Body()
    dto: CreateCompanyTypeDto,

  ) {
    return this.service.create(
      dto,
    );

  }



  /* =====================================================
     UPDATE
  ===================================================== */

  @Put(":id")
  async update(

    @Param("id")
    id: string,

    @Body()
    dto: UpdateCompanyTypeDto,

  ) {

    return this.service.update(
      id,
      dto,

    );

  }



  /* =====================================================
     TOGGLE ACTIVE
  ===================================================== */

  @Patch(":id")
  async toggle(

    @Param("id")
    id: string,


    @Body()
    body: {

      is_active: boolean;

    },

  ) {

    return this.service.toggle(

      id,

      body.is_active,

    );

  }



  /* =====================================================
     DELETE
  ===================================================== */

  @Delete(":id")
  async delete(

    @Param("id")
    id: string,

  ) {

    return this.service.delete(
      id,
    );

  }

}