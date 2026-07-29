//=====================================================================
// D:\aruna\apps\api\src\system\transactions\transaction.controller.ts
//=====================================================================

import {
  Controller,
  Get,
  Post,
  Req,
  Param,
  Body,
  Query,
  UseGuards,
  BadRequestException,
} from "@nestjs/common";
import { TransactionService, TRX_STATUS, TRX_TYPE } from "./transaction.service";
import { AuthGuard } from "@nestjs/passport";

interface CreateTrxBody {
  type: string;
  amount: number;
  description?: string | null;
  status?: string;
}

@Controller("transactions")
export class TransactionController {
  constructor(private readonly service: TransactionService) {}

  // ============================================================
  // USER - LIST TRANSACTIONS
  // ============================================================
  @Get("me")
  @UseGuards(AuthGuard("jwt"))
  async myTransactions(@Req() req: any) {
    const userId = req.user?.id;
    if (!userId) throw new BadRequestException("Invalid user");

    const list = await this.service.getByUser(userId);
    return { success: true, data: list };
  }

  // ============================================================
  // USER - BUAT TRANSAKSI MANUAL (confirm payment / deposit)
  // ============================================================
  @Post("create")
  @UseGuards(AuthGuard("jwt"))
  async createMyTransaction(@Req() req: any, @Body() body: CreateTrxBody) {
    const userId = req.user?.id;
    if (!userId) throw new BadRequestException("Invalid user");

    if (!body?.type || !body?.amount)
      throw new BadRequestException("type & amount wajib");

    const amount = Number(body.amount);
    if (isNaN(amount) || amount <= 0)
      throw new BadRequestException("amount tidak valid");

    // ----- khusus deposit -> pending
    if (body.type === TRX_TYPE.DEPOSIT) {
      const trx = await this.service.createPendingPayment(userId, amount);
      return { success: true, data: trx };
    }

    // ----- transaksi lain -> validasi status jika ada
    let status = TRX_STATUS.PENDING;
    if (body.status) {
      if (!Object.values(TRX_STATUS).includes(body.status as any))
        throw new BadRequestException(`status tidak valid: ${body.status}`);

      status = body.status as any;
    }

    const trx = await this.service.createTransaction({
      user_id: userId,
      tenant_id: req.user?.tenant_id ?? null,
      type: body.type as any,
      amount,
      status,
      // === FIX : supaya cocok dgn type "string | undefined"
      description: body.description || undefined,
    });

    return { success: true, data: trx };
  }

  // ============================================================
  // POLLING STATUS PEMBAYARAN (dipanggil VA page)
  // ============================================================
  @Get("status")
  @UseGuards(AuthGuard("jwt"))
  async checkMyStatus(@Req() req: any) {
    const userId = req.user?.id;
    if (!userId) throw new BadRequestException("Invalid user");

    const trx = await this.service.getLatestByUser(userId);

    const paid =
      trx?.status === TRX_STATUS.APPROVED ||
      trx?.status === TRX_STATUS.SUCCESS;

    return {
      success: true,
      paid,
      status: trx?.status ?? null,
      amount: trx?.amount ?? 0,
      data: trx ?? null,
    };
  }

  // ============================================================
  // ADMIN - LIST SEMUA TRANSAKSI (+pagination)
  // ============================================================
  @Get()
  @UseGuards(AuthGuard("jwt-admin"))
  async listAll(
    @Query("page") page?: string,
    @Query("limit") limit?: string,
    @Query("status") status?: string,
    @Query("type") type?: string,
    @Query("user_id") user_id?: string,
  ) {
    const list = await this.service.listAll({
      page: Number(page) || 1,
      limit: Number(limit) || 20,
      status: status as any,
      type: type as any,
      user_id: user_id || undefined,
    });

    return {
      success: true,
      pagination: {
        page: Number(page) || 1,
        limit: Number(limit) || 20,
      },
      data: list,
    };
  }

  // ============================================================
  // ADMIN - UPDATE STATUS
  // ============================================================
  @Post("update/:id")
  @UseGuards(AuthGuard("jwt-admin"))
  async updateStatus(
    @Param("id") id: string,
    @Body() body: { status?: string }
  ) {
    if (!body.status)
      throw new BadRequestException("status wajib");

    if (!Object.values(TRX_STATUS).includes(body.status as any))
      throw new BadRequestException(`status tidak valid: ${body.status}`);

    const trx = await this.service.updateStatus(id, body.status as any);
    return { success: true, data: trx };
  }
}
