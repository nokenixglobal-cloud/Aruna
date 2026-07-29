//=====================================================================================
// D:\aruna\apps\api\src\company\accounting\cash-transfers\cash-transfers.controller.ts
//=====================================================================================

import {
  Controller,
  Post,
  Body,
  Req,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { CompanyGuard } from "../../company.guard";
import { CashTransfersService } from "./cash-transfers.service";

@UseGuards(AuthGuard("jwt-user"), CompanyGuard)
@Controller("company/accounting/cash-transfers")
export class CashTransfersController {
  constructor(private readonly service: CashTransfersService) {}

  @Post()
  transfer(@Req() req: any, @Body() body: any) {
    return this.service.transfer({
      companyId: req.companyId,
      fromAccountId: body.from_account_id,
      toAccountId: body.to_account_id,
      amount: Number(body.amount),
      description: body.description,
      transferDate: body.transfer_date,
    });
  }
}
