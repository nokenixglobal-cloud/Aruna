//===============================================================================
// apps\api\src\master\master-income-categories\income-categories.controller.ts
//===============================================================================

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from "@nestjs/common";

import { AdminGuard } from "../../system/guards/admin.guard";

import { IncomeCategoriesService } from "./income-categories.service";

import { CreateIncomeCategoryDto } from "./dto/create-income-category.dto";
import { UpdateIncomeCategoryDto } from "./dto/update-income-category.dto";


/* =====================================================
   CONTROLLER
===================================================== */

@Controller("master/income-categories")

@UseGuards(AdminGuard)

export class IncomeCategoriesController {

  constructor(
    private readonly service: IncomeCategoriesService,
  ) {}


  /* ===================================================
     GET ALL
  =================================================== */

  @Get()
  async findAll() {
    return this.service.findAll();
  }


  /* ===================================================
     GET ONE
  =================================================== */

  @Get(":id")
  async findOne(
    @Param("id") id: string,
  ) {
    return this.service.findOne(id);
  }


  /* ===================================================
     CREATE
  =================================================== */

  @Post()
  async create(
    @Body()
    dto: CreateIncomeCategoryDto,
  ) {
    return this.service.create(dto);
  }


  /* ===================================================
     UPDATE
  =================================================== */

  @Patch(":id")
  async update(
    @Param("id") id: string,

    @Body()
    dto: UpdateIncomeCategoryDto,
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
    @Param("id") id: string,
  ) {
    return this.service.remove(id);
  }

}