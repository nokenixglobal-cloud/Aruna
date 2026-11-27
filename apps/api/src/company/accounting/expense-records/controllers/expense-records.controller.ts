//=============================================================================================
// apps\api\src\company\accounting\expense-records\controllers\expense-records.controller.ts
//=============================================================================================

import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Req,
  Param,
  UseGuards,
} from "@nestjs/common";

import { AuthGuard } from "@nestjs/passport";
import { CompanyGuard } from "../../../../system/guards/company.guard";

import { ExpenseRecordsService } from "../services/expense-records.service";
import { CreateExpenseRecordDto } from "../dto/create-expense.records";

@UseGuards(AuthGuard("jwt-user"), CompanyGuard)
@Controller("company/accounting/expense-records")
export class ExpenseRecordsController {

  constructor(
    private readonly service: ExpenseRecordsService
  ) {}

  /* =========================================================
     CREATE EXPENSE
  ========================================================= */

  @Post()
  create(
    @Req() req: any,
    @Body() dto: CreateExpenseRecordDto
  ) {
    return this.service.create({
      companyId: req.companyId,
      userId: req.user?.id,
      dto
    });
  }

  /* =========================================================
     LIST EXPENSE
  ========================================================= */

  @Get()
  findAll(
    @Req() req: any
  ) {
    return this.service.findAll(
      req.companyId
    );
  }

  /* =========================================================
     DELETE EXPENSE
  ========================================================= */

  @Delete(":id")
  remove(
    @Param("id") id: string,
    @Req() req: any
  ) {
    return this.service.remove(
      req.companyId,
      id
    );
  }

  /* =========================================================
     SUMMARY DASHBOARD
  ========================================================= */

  @Get("summary")
  getSummary(
    @Req() req: any
  ) {
    return this.service.getSummary(
      req.companyId
    );
  }
}