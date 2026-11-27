//===========================================================
// apps\api\src\system\billing\qris\qris.service.ts
//===========================================================

import {
  Injectable,
  BadRequestException,
} from "@nestjs/common";

import { SetupAwalService } from "../../onboarding/setup-awal/setup.awal.service";

@Injectable()
export class QRISService {

  constructor(
    private readonly setupAwalService:
      SetupAwalService,
  ) {}

  // =================================================
  // CREATE QRIS
  // (PAYMENT INSTRUCTION ONLY)
  // =================================================

  async createQRIS(userId: string) {
    if (!userId) {
      throw new BadRequestException(
        "User ID tidak valid"
      );
    }

    const invoice =
      await this.setupAwalService.getLatestInvoice(
        userId
      );

    if (!invoice) {
      throw new BadRequestException(
        "Invoice tidak ditemukan"
      );
    }

    if (invoice.status === "paid") {
      throw new BadRequestException(
        "Invoice sudah dibayar"
      );
    }

    const qrData =
      `ARUNA|${invoice.invoice_id}|${invoice.amount}`;

    const qrisUrl =
      `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=` +
      encodeURIComponent(qrData);

    return {
      invoice_id: invoice.invoice_id,

      qris_url: qrisUrl,

      amount: Number(invoice.amount || 0),

      status: invoice.status.toUpperCase(),

      expired_at: null,

      provider: "MOCK",

      message:
        "QRIS dummy untuk testing pembayaran.",
    };
  }

  // =================================================
  // CONFIRM PAYMENT
  // (CALLBACK GATEWAY / MANUAL CONFIRM)
  // =================================================

  async confirmPayment(userId: string, invoiceId?: string) {

    if (!userId) {
      throw new BadRequestException(
        "User ID tidak valid",
      );
    }

    // =================================================
    // SINGLE SOURCE OF TRUTH
    // =================================================

    const result = await this.setupAwalService.confirmPayment(userId, { method: "QRIS", invoiceId });

    return {
      ...result,
      success:
        true,

      message:
        result.status_setup === "renewed"
          ? "Pembayaran QRIS berhasil dan masa langganan telah diperpanjang."
          : "Pembayaran QRIS diterima, menunggu approval admin.",
    };
  }

  // =================================================
  // GET PAYMENT STATUS
  // =================================================

  async getStatus(userId: string, invoiceId?: string) {

    if (!userId) {
      throw new BadRequestException(
        "User ID tidak valid",
      );
    }

    return this.setupAwalService.getPaymentStatus(userId, invoiceId);
  }
}
