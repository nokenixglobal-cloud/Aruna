//===========================================================
// apps\api\src\system\billing\va\va.service.ts
//===========================================================

import { Injectable, BadRequestException } from "@nestjs/common";
import { SetupAwalService } from "../../onboarding/setup-awal/setup.awal.service";
import type { PaymentConfirmationInput } from "../payment-confirmation/payment-confirmation.service";

@Injectable()
export class VAService {
  constructor(
    private readonly setupAwalService: SetupAwalService
  ) {}

  // =================================================
  // CREATE / GET VA (PAYMENT INSTRUCTION ONLY)
  // =================================================
  async getOrCreateVA(userId: string, bankCode?: string, bankAccountId?: string) {
    if (!userId) {
      throw new BadRequestException("User ID tidak valid");
    }

    const account = await this.setupAwalService.resolveSystemBankAccount(bankAccountId, bankCode);

    const invoice =
      await this.setupAwalService.getLatestInvoice(userId);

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

    // =================================================
    // MOCK VA UNTUK TESTING
    // =================================================

    const bank = (bankCode || account.bank_name || "bni").toLowerCase();
    const bankIdentity = `${bank} ${account.bank_name || ""}`.toLowerCase();

    const bankPrefix: Record<string, string> = {
      bni: "8808",
      bri: "8877",
      mandiri: "8899",
      bca: "8888",
    };

    const matchedBankCode = Object.keys(bankPrefix).find((code) => bankIdentity.includes(code));
    const prefix = bankPrefix[matchedBankCode || bank] || "8808";

    // Buat nomor berdasarkan user ID
    const numericUserId = userId
      .replace(/\D/g, "")
      .slice(-8)
      .padStart(8, "0");

    const vaNumber =
      `${prefix}${numericUserId}`;

    return {
      invoice_id: invoice.invoice_id,
      account_id: account.id,
      account_name: account.account_name,
      bank_name: account.bank_name,
      bank_logo: account.bank_logo ?? null,
      vaNumber,
      bank,
      total: Number(invoice.amount || 0),
      status: invoice.status.toUpperCase(),
      expired_at: null,
      provider: "MOCK",
      message:
        "Virtual Account dummy untuk testing.",
    };
  }

  // =================================================
  // CONFIRM PAYMENT
  // (CALLBACK GATEWAY / MANUAL CONFIRM)
  // =================================================
  async confirmPayment(userId: string, bankCode?: string, bankAccountId?: string, invoiceId?: string) {
    if (!userId) {
      throw new BadRequestException("User ID tidak valid");
    }

    // 🔑 SATU-SATUNYA TEMPAT UPDATE STATE USER & BILLING
    const result = await this.setupAwalService.confirmPayment(userId, {
      method: "VA",
      bankCode,
      bankAccountId,
      invoiceId,
    } satisfies PaymentConfirmationInput);

    return {
      ...result,
      success: true,
      message: result.status_setup === "renewed"
        ? "Pembayaran VA berhasil dan masa langganan telah diperpanjang."
        : "Pembayaran VA diterima, menunggu approval admin.",
    };
  }

  // =================================================
  // GET PAYMENT STATUS (FINAL)
  // =================================================
  async getStatus(userId: string, invoiceId?: string) {
    if (!userId) {
      throw new BadRequestException("User ID tidak valid");
    }

    return this.setupAwalService.getPaymentStatus(userId, invoiceId);
  }
}
