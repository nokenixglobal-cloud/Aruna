//============================================================================
// apps\api\src\company\accounting\cash-transfers\cash-transfers.controller.ts
//============================================================================

import {
  Controller,
  Post,
  Body,
  Req,
  UseGuards,
  ForbiddenException,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { CompanyGuard } from "../../../system/guards/company.guard";
import { CashTransfersService } from "./cash-transfers.service";
import { CreateCashTransferDto } from "./dto/create-cash-transfer.dto";

@UseGuards(AuthGuard("jwt-user"), CompanyGuard)
@Controller("company/accounting/cash-transfers")
export class CashTransfersController {
  constructor(private readonly service: CashTransfersService) {}

  @Post()
  transfer(@Req() req: any, @Body() body: CreateCashTransferDto) {
    const userId = req.user?.id ?? req.user?.userId ?? req.user?.user_id;
    if (!userId) throw new ForbiddenException("User context tidak ditemukan.");

    return this.service.transfer({
      companyId: req.companyId,
      userId,
      fromAccountId: body.from_account_id,
      toAccountId: body.to_account_id,
      amount: body.amount,
      description: body.description,
      transferDate: body.transfer_date,
    });
  }
}
