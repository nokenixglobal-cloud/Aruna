//===========================================================
// apps\api\src\system\billing\qris\qris.service.ts
//===========================================================

import { Injectable, BadRequestException } from "@nestjs/common";
import { SetupAwalService } from "../../setup-awal/setup.awal.service";

@Injectable()
export class QRISService {
  constructor(
    private readonly setupAwalService: SetupAwalService
  ) {}

  // =================================================
  // CREATE QRIS (PAYMENT INSTRUCTION ONLY)
  // =================================================
  async createQRIS(userId: string) {
    if (!userId) {
      throw new BadRequestException("User ID tidak valid");
    }

    // NOTE:
    // - Nominal seharusnya diambil dari invoice / setup-awal
    // - Di sini hanya generate QRIS dari provider

    // MOCK — nanti ganti provider (Midtrans / Xendit / dll)
    return {
      qris_url:
        "https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=QRIS-" +
        userId,
      amount: 11110000,
      status: "UNPAID",
      expired_at: new Date(Date.now() + 15 * 60 * 1000),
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

    // 🔑 SINGLE SOURCE OF TRUTH
    await this.setupAwalService.confirmPayment(userId);

    return {
      success: true,
      message: "Pembayaran QRIS diterima, menunggu approval admin",
    };
  }

  // =================================================
  // GET PAYMENT STATUS
  // =================================================
  async getStatus(userId: string) {
    if (!userId) {
      throw new BadRequestException("User ID tidak valid");
    }

    return {
      paid: false,
      status: "UNPAID",
    };
  }
}
