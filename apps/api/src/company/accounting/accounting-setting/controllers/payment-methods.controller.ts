//======================================================================================================
// D:\aruna\apps\api\src\company\accounting\accounting-setting\controllers\payment-methods.controller.ts
//======================================================================================================

import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Param,
  Body,
  Req,
  UseGuards,
  BadRequestException,
} from "@nestjs/common";

import { AuthGuard } from "@nestjs/passport";
import { CompanyGuard } from "../../../company.guard";

import { PaymentMethodsService } from "../services/payment-methods.service";
import { CreatePaymentMethodDto } from "../dto/create-payment-method.dto";
import { UpdatePaymentMethodDto } from "../dto/update-payment-method.dto";

@UseGuards(AuthGuard("jwt-user"), CompanyGuard)
@Controller("company/accounting/payment-methods")
export class PaymentMethodsController {
  constructor(private readonly service: PaymentMethodsService) {}

  /* ===================== GET ALL ===================== */

  @Get()
  async findAll(@Req() req: any) {
    const companyId = req.companyId;

    if (!companyId) {
      throw new BadRequestException("Company tidak terdeteksi");
    }

    return this.service.findAll(companyId);
  }

  /* ===================== GET DETAIL ===================== */

  @Get(":id")
  async findOne(
    @Param("id") id: string,
    @Req() req: any,
  ) {
    const companyId = req.companyId;

    if (!companyId) {
      throw new BadRequestException("Company tidak terdeteksi");
    }

    return this.service.findById(id, companyId);
  }

  /* ===================== CREATE ===================== */

  @Post()
  async create(
    @Req() req: any,
    @Body() dto: CreatePaymentMethodDto,
  ) {
    const companyId = req.companyId;

    if (!companyId) {
      throw new BadRequestException("Company tidak terdeteksi");
    }

    return this.service.create({
      name: dto.name,
      type: dto.type,
      description: dto.description ?? null,
      companyId,
    });
  }

  /* ===================== UPDATE ===================== */

  @Put(":id")
  async update(
    @Param("id") id: string,
    @Req() req: any,
    @Body() dto: UpdatePaymentMethodDto,
  ) {
    const companyId = req.companyId;

    if (!companyId) {
      throw new BadRequestException("Company tidak terdeteksi");
    }

    return this.service.update(
      id,
      dto,
      companyId,
    );
  }

  /* ===================== TOGGLE ACTIVE ===================== */

  @Patch(":id")
  async toggleActive(
    @Param("id") id: string,
    @Req() req: any,
    @Body() body: { is_active: boolean },
  ) {
    const companyId = req.companyId;

    if (!companyId) {
      throw new BadRequestException("Company tidak terdeteksi");
    }

    return this.service.toggleActive(
      id,
      companyId,
      body.is_active,
    );
  }

  /* ===================== DELETE (SOFT DELETE) ===================== */

  @Delete(":id")
  async remove(
    @Param("id") id: string,
    @Req() req: any,
  ) {
    const companyId = req.companyId;

    if (!companyId) {
      throw new BadRequestException("Company tidak terdeteksi");
    }

    return this.service.remove(
      id,
      companyId,
    );
  }
}