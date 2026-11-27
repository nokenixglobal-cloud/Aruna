//===================================================================
// apps\api\src\master\master-income-types\income-types.controller.ts
//===================================================================

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";

import { AdminGuard } from "../../system/guards/admin.guard";

import { IncomeTypesService } from "./income-types.service";

import { CreateIncomeTypeDto } from "./dto/create-income-type.dto";
import { UpdateIncomeTypeDto } from "./dto/update-income-type.dto";


/* =====================================================
   CONTROLLER
===================================================== */

@UseGuards(AdminGuard)

@Controller("master/income-types")

export class IncomeTypesController {

  constructor(
    private readonly service: IncomeTypesService,
  ) {}


  /* ===================================================
     GET ALL
  =================================================== */

  @Get()
  async findAll(
    @Query("category_id")
    categoryId?: string,
  ) {

    return this.service.findAll(
      categoryId,
    );
  }


  /* ===================================================
     GET ONE
  =================================================== */

  @Get(":id")
  async findOne(
    @Param("id")
    id: string,
  ) {

    return this.service.findOne(
      id,
    );
  }


  /* ===================================================
     CREATE
  =================================================== */

  @Post()
  async create(
    @Body()
    dto: CreateIncomeTypeDto,
  ) {

    return this.service.create(
      dto,
    );
  }


  /* ===================================================
     UPDATE
  =================================================== */

  @Patch(":id")
  async update(
    @Param("id")
    id: string,

    @Body()
    dto: UpdateIncomeTypeDto,
  ) {

    return this.service.update(
      id,
      dto,
    );
  }


  /* ===================================================
     DELETE
  =================================================== */

  @Delete(":id")
  async remove(
    @Param("id")
    id: string,
  ) {

    return this.service.remove(
      id,
    );
  }

}