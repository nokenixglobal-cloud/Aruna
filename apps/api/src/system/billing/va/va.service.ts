//===========================================================
// apps\api\src\system\billing\va\va.service.ts
//===========================================================

import { Injectable, BadRequestException } from "@nestjs/common";
import { SetupAwalService } from "../../setup-awal/setup.awal.service";

@Injectable()
export class VAService {
  constructor(
    private readonly setupAwalService: SetupAwalService
  ) {}

  // =================================================
  // CREATE / GET VA (PAYMENT INSTRUCTION ONLY)
  // =================================================
  async getOrCreateVA(userId: string, bankCode?: string) {
    if (!userId) {
      throw new BadRequestException("User ID tidak valid");
    }

    // ⚠️ NOTE:
    // - Di tahap ini TIDAK update DB status user
    // - Hanya generate / ambil VA dari provider
    // - Nominal diambil dari invoice / setup awal

    // MOCK — nanti sambung provider (Midtrans/Xendit/etc)
    return {
      vaNumber: "8808123456789012",
      bank: bankCode || "BNI",
      total: 11110000,
      status: "UNPAID",
      expired_at: null,
    };
  }

  // =================================================
  // CONFIRM PAYMENT
  // (CALLBACK GATEWAY / MANUAL CONFIRM)
  // =================================================
  async confirmPayment(userId: string) {
    if (!userId) {
      throw new BadRequestException("User ID tidak valid");
    }

    // 🔑 SATU-SATUNYA TEMPAT UPDATE STATE USER & BILLING
    await this.setupAwalService.confirmPayment(userId);

    return {
      success: true,
      message: "Pembayaran VA diterima, menunggu approval admin",
    };
  }

  // =================================================
  // GET PAYMENT STATUS (FINAL)
  // =================================================
  async getStatus(userId: string) {
    if (!userId) {
      throw new BadRequestException("User ID tidak valid");
    }

    const res = await this.setupAwalService["pool"].query(
      `
      SELECT status
      FROM system.system_invoices
      WHERE user_id = $1::uuid
      ORDER BY created_at DESC
      LIMIT 1
      `,
      [userId]
    );

    const status = res.rows[0]?.status || "unpaid";

    return {
      paid: status === "paid",
      status: status.toUpperCase(),
    };
  }
}
