//============================================================================
// apps\api\src\company\accounting\budgets\controllers\budget-items.controller.ts
//============================================================================

import {
  Controller,
  Get,
  Put,
  Param,
  Body,
  Req,
  UseGuards,
} from "@nestjs/common";

import { AuthGuard } from "@nestjs/passport";

import { CompanyGuard } from "../../../../system/guards/company.guard";

import { BudgetsService } from "../services/budgets.service";

@UseGuards(AuthGuard("jwt-user"), CompanyGuard)
@Controller("company/accounting/budget-items")
export class BudgetItemsController {
  constructor(
    private readonly service: BudgetsService,
  ) {}

  // ======================================================
  // DETAIL BUDGET ITEM
  //
  // GET:
  // /company/accounting/budget-items/:id
  // ======================================================

  @Get(":id")
  getItem(
    @Param("id") id: string,
    @Req() req: any,
  ) {
    return this.service.findItem(
      id,
      {
        company_id:
          req.companyId,
      },
    );
  }

  // ======================================================
  // UPDATE BUDGET ITEM
  //
  // PUT:
  // /company/accounting/budget-items/:id
  // ======================================================

  @Put(":id")
  updateItem(
    @Param("id") id: string,
    @Body() body: any,
    @Req() req: any,
  ) {
    return this.service.updateItem(
      id,
      {
        expense_type_name:
          body.expense_type_name,

        budget_amount:
          body.budget_amount,

        note:
          body.note,
      },
      {
        company_id:
          req.companyId,
      },
    );
  }
}