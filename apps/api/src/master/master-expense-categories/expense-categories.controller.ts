//===============================================================================
// apps\api\src\master\master-expense-categories\expense-categories.controller.ts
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

import { ExpenseCategoriesService } from "./expense-categories.service";

import { CreateExpenseCategoryDto } from "./dto/create-expense-category.dto";
import { UpdateExpenseCategoryDto } from "./dto/update-expense-category.dto";

/* =====================================================
   CONTROLLER
===================================================== */

@Controller("master/expense-categories")
@UseGuards(AdminGuard)
export class ExpenseCategoriesController {
  constructor(
    private readonly service: ExpenseCategoriesService,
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
    dto: CreateExpenseCategoryDto,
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
    dto: UpdateExpenseCategoryDto,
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

