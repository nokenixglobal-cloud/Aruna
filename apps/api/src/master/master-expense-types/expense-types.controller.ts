//=====================================================================
// apps\api\src\master\master-expense-types\expense-types.controller.ts
//=====================================================================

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

import { ExpenseTypesService } from "./expense-types.service";

import { CreateExpenseTypeDto } from "./dto/create-expense-type.dto";
import { UpdateExpenseTypeDto } from "./dto/update-expense-type.dto";

/* =====================================================
   CONTROLLER
===================================================== */

@UseGuards(AdminGuard)
@Controller("master/expense-types")
export class ExpenseTypesController {
  constructor(
    private readonly service: ExpenseTypesService,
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
    dto: CreateExpenseTypeDto,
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
    dto: UpdateExpenseTypeDto,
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

