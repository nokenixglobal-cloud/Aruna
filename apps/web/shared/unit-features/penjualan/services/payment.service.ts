//======================================================
// apps\web\shared\unit-features\penjualan\services\payment.service.ts
//======================================================

import type {
  GenerateQrPayload,
  PaymentQr,
  PaymentResult,
  PaymentStatus,
  PaymentMethod,
} from "../types/payment";

import type {
  PenjualanMode,
} from "../pages/PenjualanPage";

/* =====================================================
   CASH ACCOUNT
===================================================== */

export type CashAccountType =
  | "KAS"
  | "BANK"
  | "E-WALLET";

export type PaymentChannel =
  | "QRIS"
  | "VA"
  | "DEBIT"
  | "CREDIT"
  | "GIRO"
  | "CHEQUE";

export interface CashAccountData {
  id: string;
  account_name: string;
  account_code?: string | null;
  account_type: CashAccountType;
  bank_name?: string | null;
  account_number?: string | null;
  account_holder_name?: string | null;
  description?: string | null;
  bank_logo?: string | null;
  is_active: boolean;
  company_id?: string | null;
  tenant_id?: string | null;
  unit_uuids?: string[];
  payment_channels?: PaymentChannel[];
}

/* =====================================================
   PAYMENT METHOD
===================================================== */

export interface PaymentMethodData {
  id: string;
  name: string;
  type: string;
  icon?: string | null;
  description?: string | null;
  is_active?: boolean;
  unit_uuids?: string[];
}

/* =====================================================
   PAYMENT OPTION
===================================================== */

export interface PosPaymentOption {
  value: PaymentMethod;
  label: string;
  description: string;
  icon?: string | null;
}

/* =====================================================
   PAYMENT SERVICE
===================================================== */

export default class PaymentService {

  /* ===================================================
     GET CASH ACCOUNTS
  =================================================== */

  static async getCashAccounts(
    mode: PenjualanMode,
    entityId: string,
  ): Promise<CashAccountData[]> {

    if (!entityId) {
      return [];
    }

    const response =
      await fetch(
        "/api/company/accounting/cash-accounts",
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        },
      );

    const result =
      await response.json();

    if (!response.ok) {
      throw new Error(
        result?.message ||
          "Gagal memuat akun kas.",
      );
    }

    const accounts: CashAccountData[] =
      Array.isArray(result)
        ? result
        : Array.isArray(result?.data)
          ? result.data
          : [];

    const activeAccounts =
      accounts.filter(
        (account) =>
          account.is_active !== false,
      );

    if (mode === "TENANT") {
      return Promise.all(
        activeAccounts.map(
          async (account) => {

            if (
              account.account_type !==
              "BANK"
            ) {
              return account;
            }

            return {
              ...account,
              payment_channels:
                await this.getPaymentChannels(
                  account.id,
                ),
            };
          },
        ),
      );
    }

    return Promise.all(
      activeAccounts
        .filter(
          (account) =>
            !account.unit_uuids ||
            account.unit_uuids.includes(
              entityId,
            ),
        )
        .map(
          async (account) => {

            if (
              account.account_type !==
              "BANK"
            ) {
              return account;
            }

            return {
              ...account,
              payment_channels:
                await this.getPaymentChannels(
                  account.id,
                ),
            };
          },
        ),
    );
  }

  /* ===================================================
     GET PAYMENT CHANNELS
  =================================================== */

  static async getPaymentChannels(
    cashAccountId: string,
  ): Promise<PaymentChannel[]> {

    if (!cashAccountId) {
      return [];
    }

    const response =
      await fetch(
        `/api/company/accounting/cash-accounts/${cashAccountId}/payment-channels`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        },
      );

    const result =
      await response.json();

    if (!response.ok) {
      throw new Error(
        result?.message ||
          "Gagal memuat payment channel.",
      );
    }

    const channels =
      Array.isArray(result)
        ? result
        : Array.isArray(result?.data)
          ? result.data
          : [];

    return channels
      .map(
        (item: any) =>
          String(
            item.payment_channel ??
              item.paymentChannel ??
              "",
          )
            .trim()
            .toUpperCase(),
      )
      .filter(Boolean) as PaymentChannel[];
  }

  /* ===================================================
    BUILD POS PAYMENT OPTIONS
    MODAL 1 → PAYMENT TYPE ONLY
  =================================================== */

  static buildPaymentOptions(
    accounts: CashAccountData[],
  ): PosPaymentOption[] {

    const options: PosPaymentOption[] = [];

    const addOption = (
      option: PosPaymentOption,
    ) => {

      if (
        options.some(
          (item) =>
            item.value === option.value,
        )
      ) {
        return;
      }

      options.push(option);
    };

    for (
      const account of accounts
    ) {

      if (
        !account.is_active
      ) {
        continue;
      }

      /* ===============================================
        KAS
      =============================================== */

      if (
        account.account_type ===
        "KAS"
      ) {

        addOption({
          value: "KAS",
          label: "Kas",
          description:
            "Pembayaran tunai",
          icon: "Banknote",
        });

        continue;
      }

      /* ===============================================
        E-WALLET
      =============================================== */

      if (
        account.account_type ===
        "E-WALLET"
      ) {

        addOption({
          value: "E-WALLET",
          label: "E-Wallet",
          description:
            "Pembayaran E-Wallet",
          icon: "Wallet",
        });

        continue;
      }

      /* ===============================================
        BANK
      =============================================== */

      if (
        account.account_type ===
        "BANK"
      ) {

        /* ---------------------------------------------
          TRANSFER
        --------------------------------------------- */

        addOption({
          value: "BANK",
          label: "Transfer",
          description:
            "Transfer bank",
          icon: "Building2",
        });

        /* ---------------------------------------------
          PAYMENT CHANNELS
        --------------------------------------------- */

        for (
          const channel
          of account.payment_channels ?? []
        ) {

          if (
            channel !== "QRIS" &&
            channel !== "VA"
          ) {
            continue;
          }

          addOption({
            value: channel,

            label:
              channel === "QRIS"
                ? "QRIS"
                : "Virtual Account",

            description:
              channel === "QRIS"
                ? "Pembayaran QRIS"
                : "Virtual Account",

            icon:
              channel === "QRIS"
                ? "QrCode"
                : "Building2",
          });
        }
      }
    }

    return options;
  }
  /* ===================================================
     GENERATE QRIS
     DUMMY UNTIL PAYMENT GATEWAY READY
  =================================================== */

  static async generateQr(
    payload: GenerateQrPayload,
  ): Promise<PaymentQr> {

    return {
      provider:
        "DUMMY",

      reference:
        payload.orderNumber,

      qrString:
        `QRIS-${payload.orderNumber}-${payload.amount}`,

      qrImage:
        "/payment/qris-dummy.png",

      expiredAt:
        new Date(
          Date.now() +
          15 * 60 * 1000,
        ).toISOString(),
    };
  }

  /* ===================================================
     CHECK PAYMENT STATUS
     DUMMY
  =================================================== */

  static async checkPaymentStatus(
    reference: string,
  ): Promise<PaymentStatus> {

    return {
      reference,
      status: "paid",
      paidAt:
        new Date().toISOString(),
    };
  }

  /* ===================================================
     CASH
  =================================================== */

  static async createCashPayment(
    payload: {
      total: number;
      paid: number;
      change: number;
    },
  ): Promise<PaymentResult> {

    void payload;

    return {
      success: true,
      method: "KAS",
      payMode: "full",
      reference:
        crypto.randomUUID(),
      message:
        "Pembayaran tunai berhasil.",
    };
  }

  /* ===================================================
     TRANSFER
  =================================================== */

  static async createTransferPayment(
    payload: {
      bank: string;
      total: number;
    },
  ): Promise<PaymentResult> {

    return {
      success: true,
      method: "BANK",
      payMode: "full",
      reference:
        crypto.randomUUID(),
      message:
        `Transfer ${payload.bank} dibuat.`,
    };
  }

  /* ===================================================
     CANCEL PAYMENT
  =================================================== */

  static async cancelPayment(
    reference: string,
  ): Promise<boolean> {

    console.log(
      "Cancel payment:",
      reference,
    );

    return true;
  }
}