//=======================================================================
// apps\api\src\company\accounting\budgets\controllers\budgets.controller.ts
//=======================================================================

import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Req,
  UseGuards,
  BadRequestException,
  Put,
} from "@nestjs/common";

import { AuthGuard } from "@nestjs/passport";

import { CompanyGuard } from "../../../../system/guards/company.guard";
import { BudgetsService } from "../services/budgets.service";

import { CreateBudgetDto } from "../dto/create-budget.dto";
import { ReviseBudgetDto } from "../dto/revise-budget.dto";

import { OwnerPasswordGuard } from "../../../../system/guards/owner-password.guard";

@UseGuards(AuthGuard("jwt-user"), CompanyGuard)
@Controller("company/accounting/budgets")
export class BudgetsController {
  constructor(private readonly service: BudgetsService) {}

  // ======================================================
  // LIST BUDGET
  // ======================================================
  @Get()
  async findAll(@Req() req: any) {
    return this.service.findAll(req.companyId);
  }

  // ======================================================
  // DETAIL BUDGET
  // ======================================================
  @Get(":id")
  async findOne(
    @Param("id") id: string,
    @Req() req: any,
  ) {
    return this.service.findOne(id, {
      company_id: req.companyId,
    });
  }


  // ======================================================
  // HISTORY BUDGET
  // ======================================================
  @Get(":id/history")
  async getHistory(
    @Param("id") id: string,
    @Req() req: any,
  ) {
    return this.service.getHistory(
      id,
      {
        company_id:
          req.companyId,
      },
    );
  }
    
  // ======================================================
  // CREATE BUDGET
  // ======================================================
  @Get(":id/template")
  getTemplate(@Param("id") id: string, @Req() req: any) {
    return this.service.getBudgetTemplate(id, req.user);
  }
  
  @Post()
  async create(
    @Body() dto: CreateBudgetDto,
    @Req() req: any,
  ) {

    if (!dto.allocations || dto.allocations.length === 0) {
      throw new BadRequestException(
        "Item anggaran tidak boleh kosong",
      );
    }

    return this.service.create(dto, {
      company_id: req.companyId,
    });
  }

  // ======================================================
  // UPDATE EXISTING DRAFT
  // ======================================================
  @Put(":id")
  async updateDraft(
    @Param("id") id: string,
    @Body() dto: CreateBudgetDto,
    @Req() req: any,
  ) {
    return this.service.updateDraft(id, dto, {
      company_id: req.companyId,
    });
  }


  // ======================================================
  // FINALIZE DRAFT BUDGET
  // Draft → Active / Prepared
  // ======================================================
  @Post(":id/finalize")
  async finalizeBudget(
    @Param("id") id: string,
    @Req() req: any,
  ) {
    return this.service.finalizeBudget(id, {
      company_id: req.companyId,
      user_id: String(req.user?.id ?? ""),
    });
  }
    
  // ======================================================
  // REVISE BUDGET
  // ======================================================
  @Post(":id/revise")
  @UseGuards(OwnerPasswordGuard)
  async reviseBudget(
    @Param("id") id: string,
    @Body() dto: ReviseBudgetDto,
    @Req() req: any,
  ) {

    if ((!dto.items || dto.items.length === 0) && (!dto.allocations || dto.allocations.length === 0)) {
      throw new BadRequestException(
        "Item revisi tidak boleh kosong",
      );
    }

    return this.service.reviseBudget(id, dto, {
      company_id: req.companyId,
      user_id: String(req.user?.id ?? ""),
    });
  }

  // ======================================================
  // UPDATE BUDGET ITEM
  // ======================================================
  @Put(":id/items/:itemId")
  async updateItem(
    @Param("itemId") itemId: string,
    @Body() body: {
      expense_type_name?: string;
      budget_amount?: number;
      note?: string;
    },
    @Req() req: any,
  ) {

    return this.service.updateItem(
      itemId,
      {
        expense_type_name: body.expense_type_name,
        budget_amount: body.budget_amount,
        note: body.note,
      },
      {
        company_id: req.companyId,
      },
    );
  }
}
