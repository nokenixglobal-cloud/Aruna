//================================================================
// D:\aruna\apps\api\src\app-users\payments\payments.controller.ts
//================================================================

import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Body,
  Param,
  Req,
} from "@nestjs/common";
import { PaymentsService } from "./payments.service";
import { CreatePaymentMethodDto } from "./dto/create-payment-method.dto";
import { UpdatePaymentMethodDto } from "./dto/update-payment-method.dto";

type PaymentOwnerContext = {
  ownerType: "user" | "company";
  ownerId: string;
  createdBy: string;
};

@Controller("user/payment-accounts")
export class PaymentsController {
  constructor(private readonly service: PaymentsService) {}

  // ============================================================
  // LIST PAYMENT ACCOUNTS
  // ============================================================
  @Get()
  findAll(@Req() req: any) {
    console.log("USER LOGIN:", req.user);
    const owner = this.resolveOwner(req.user);
    console.log("OWNER CONTEXT:", owner);
    return this.service.findAll(owner);
  }

  // ============================================================
  // CREATE PAYMENT ACCOUNT
  // ============================================================
  @Post()
  create(@Req() req: any, @Body() dto: CreatePaymentMethodDto) {
    const owner = this.resolveOwner(req.user);
    return this.service.create(owner, dto);
  }

  // ============================================================
  // UPDATE PAYMENT ACCOUNT
  // ============================================================
  @Put(":id")
  update(
    @Req() req: any,
    @Param("id") id: string,
    @Body() dto: UpdatePaymentMethodDto
  ) {
    const owner = this.resolveOwner(req.user);
    return this.service.update(id, owner, dto);
  }

  // ============================================================
  // ACTIVATE PAYMENT ACCOUNT
  // ============================================================
  @Patch(":id/activate")
  activate(@Req() req: any, @Param("id") id: string) {
    const owner = this.resolveOwner(req.user);
    return this.service.setActive(id, owner, true);
  }

  // ============================================================
  // DEACTIVATE PAYMENT ACCOUNT
  // ============================================================
  @Patch(":id/deactivate")
  deactivate(@Req() req: any, @Param("id") id: string) {
    const owner = this.resolveOwner(req.user);
    return this.service.setActive(id, owner, false);
  }

  // ============================================================
  // SOFT DELETE PAYMENT ACCOUNT
  // ============================================================
  @Delete(":id")
  softDelete(@Req() req: any, @Param("id") id: string) {
    const owner = this.resolveOwner(req.user);
    return this.service.softDelete(id, owner);
  }

  // ============================================================
  // HARD DELETE PAYMENT ACCOUNT (PERMANENT)
  // ============================================================
  @Delete(":id/permanent")
  hardDelete(@Req() req: any, @Param("id") id: string) {
    const owner = this.resolveOwner(req.user);
    return this.service.hardDelete(id, owner);
  }

  // ============================================================
  // OWNER RESOLVER (MARKETPLACE vs DASHBOARD)
  // ============================================================
  private resolveOwner(user: any): PaymentOwnerContext {
    /**
     * RULE:
     * - User marketplace (belum punya company) → owner = user
     * - User dashboard (punya company) → owner = company
     */

    if (user?.company_id) {
      return {
        ownerType: "company",
        ownerId: user.company_id,
        createdBy: user.id,
      };
    }

    return {
      ownerType: "user",
      ownerId: user.id,
      createdBy: user.id,
    };
  }
}
