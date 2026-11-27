// ====================================================================
// apps\api\src\sales\sales.transactions\services\cash.service.ts
// ====================================================================

import {
  BadRequestException,
  Injectable,
} from '@nestjs/common';
import { EntityManager } from 'typeorm';

@Injectable()
export class CashService {
  /**
   * Mencatat penerimaan pembayaran.
   *
   * Payment method POS:
   *
   * KAS
   *   -> cash_accounts.account_type = KAS
   *
   * BANK
   *   -> cash_accounts.account_type = BANK
   *
   * E-WALLET
   *   -> cash_accounts.account_type = E-WALLET
   *
   * QRIS
   *   -> cash_accounts.account_type = BANK
   *   -> cash_account_payment_channels.payment_channel = QRIS
   *
   * VA
   *   -> cash_accounts.account_type = BANK
   *   -> cash_account_payment_channels.payment_channel = VA
   *
   * Scope:
   * - TENANT : tenant_id terisi, unit_uuid NULL
   * - UNIT   : unit_uuid terisi, tenant_id NULL
   */
  async recordPayment(
    manager: EntityManager,
    params: {
      paymentMethod: string;
      cashAccountId?: string | null;
      amount: number;
      transactionId: string;
      invoiceNumber: string;
      description?: string;
      tenantId: string | null;
      unitUuid: string | null;
    },
  ): Promise<{
    accountId: string;
    ledgerId: string;
  }> {
    const {
      paymentMethod,
      cashAccountId,
      amount,
      transactionId,
      invoiceNumber,
      description,
      tenantId,
      unitUuid,
    } = params;

    // ================================================================
    // VALIDASI
    // ================================================================

    if (!paymentMethod?.trim()) {
      throw new BadRequestException(
        'Payment method wajib diisi.',
      );
    }

    if (!cashAccountId) {
      throw new BadRequestException(
        'Rekening pembayaran wajib dipilih.',
      );
    }

    if (!amount || Number(amount) <= 0) {
      throw new BadRequestException(
        'Jumlah pembayaran harus lebih besar dari 0.',
      );
    }

    if (!transactionId) {
      throw new BadRequestException(
        'Transaction ID wajib diisi.',
      );
    }

    if (!invoiceNumber) {
      throw new BadRequestException(
        'Invoice number wajib diisi.',
      );
    }

    // ================================================================
    // VALIDASI SCOPE
    // ================================================================

    const isTenantScope =
      !!tenantId && !unitUuid;

    const isUnitScope =
      !!unitUuid && !tenantId;

    if (!isTenantScope && !isUnitScope) {
      throw new BadRequestException(
        'Scope harus memiliki tepat satu: tenant_id atau unit_uuid.',
      );
    }

    // ================================================================
    // RESOLVE PAYMENT METHOD
    // ================================================================

    const normalizedMethod =
      paymentMethod.trim().toUpperCase();

    const supportedPaymentMethods = [
      'KAS',
      'BANK',
      'E-WALLET',
      'QRIS',
      'VA',
    ] as const;

    if (
      !supportedPaymentMethods.includes(
        normalizedMethod as
          (typeof supportedPaymentMethods)[number],
      )
    ) {
      throw new BadRequestException(
        `Payment method tidak didukung: ${paymentMethod}`,
      );
    }

    // ================================================================
    // RESOLVE PAYMENT ACCOUNT TYPE / CHANNEL
    // ================================================================

    const isDirectAccountMethod =
      normalizedMethod === 'KAS' ||
      normalizedMethod === 'BANK' ||
      normalizedMethod === 'E-WALLET';

    const isPaymentChannel =
      normalizedMethod === 'QRIS' ||
      normalizedMethod === 'VA';

    // ================================================================
    // CARI CASH ACCOUNT
    // ================================================================

    let cashAccounts;

    if (isDirectAccountMethod) {
      // --------------------------------------------------------------
      // DIRECT ACCOUNT
      // --------------------------------------------------------------
      // KAS       -> account_type = KAS
      // BANK      -> account_type = BANK
      // E-WALLET  -> account_type = E-WALLET
      //
      // Tidak menggunakan cash_account_payment_channels.
      // --------------------------------------------------------------

      cashAccounts =
        await manager.query(
          `
          SELECT
            ca.id,
            ca.account_type,
            ca.account_code,
            ca.account_name,
            ca.company_id,
            ca.tenant_id
          FROM finance.cash_accounts ca
          WHERE
            ca.id = $1
            AND ca.is_active = true
            AND UPPER(ca.account_type) = $2
            AND (
              (
                $3::uuid IS NOT NULL
                AND ca.tenant_id = $3
                AND ca.company_id IS NULL
              )
              OR
              (
                $4::uuid IS NOT NULL
                AND ca.company_id = $4
                AND ca.tenant_id IS NULL
              )
            )
          LIMIT 1
          `,
          [
            cashAccountId,
            normalizedMethod,
            tenantId,
            unitUuid,
          ],
        );
    } else if (isPaymentChannel) {
      // --------------------------------------------------------------
      // PAYMENT CHANNEL
      // --------------------------------------------------------------
      // QRIS / VA
      //
      // Keduanya harus menggunakan BANK account
      // yang memiliki channel terkait.
      // --------------------------------------------------------------

      cashAccounts =
        await manager.query(
          `
          SELECT
            ca.id,
            ca.account_type,
            ca.account_code,
            ca.account_name,
            ca.company_id,
            ca.tenant_id,
            capc.payment_channel
          FROM finance.cash_accounts ca
          INNER JOIN finance.cash_account_payment_channels capc
            ON capc.cash_account_id = ca.id
          WHERE
            ca.id = $1
            AND ca.is_active = true
            AND UPPER(ca.account_type) = 'BANK'
            AND LOWER(capc.payment_channel) = LOWER($2)
            AND (
              (
                $3::uuid IS NOT NULL
                AND ca.tenant_id = $3
                AND ca.company_id IS NULL
                AND capc.tenant_id = $3
                AND capc.unit_uuid IS NULL
                AND capc.company_id IS NULL
              )
              OR
              (
                $4::uuid IS NOT NULL
                AND ca.company_id = $4
                AND ca.tenant_id IS NULL
                AND capc.company_id = $4
                AND capc.tenant_id IS NULL
              )
            )
          LIMIT 1
          `,
          [
            cashAccountId,
            normalizedMethod,
            tenantId,
            unitUuid,
          ],
        );
    }

    // ================================================================
    // VALIDASI CASH ACCOUNT
    // ================================================================

    if (!cashAccounts.length) {
      throw new BadRequestException(
        isDirectAccountMethod
          ? `Rekening ${normalizedMethod} tidak ditemukan, tidak aktif, atau tidak sesuai dengan scope.`
          : `Rekening BANK tidak ditemukan, tidak aktif, atau tidak terhubung dengan payment channel ${normalizedMethod}.`,
      );
    }

    const cashAccount =
      cashAccounts[0];

    // ================================================================
    // CARI + LOCK CASH BALANCE
    // ================================================================

    const balances =
      await manager.query(
        `
        SELECT
          id,
          account_id,
          balance,
          tenant_id,
          company_id
        FROM finance.cash_balance
        WHERE
          account_id = $1
          AND (
            (
              $2::uuid IS NOT NULL
              AND tenant_id = $2
              AND company_id IS NULL
            )
            OR
            (
              $3::uuid IS NOT NULL
              AND company_id = $3
              AND tenant_id IS NULL
            )
          )
        FOR UPDATE
        `,
        [
          cashAccount.id,
          tenantId,
          unitUuid,
        ],
      );

    if (!balances.length) {
      throw new BadRequestException(
        `Saldo akun belum tersedia: ${cashAccount.account_name}.`,
      );
    }

    const balance =
      Number(balances[0].balance || 0);

    const newBalance =
      balance + Number(amount);

    // ================================================================
    // INSERT CASH LEDGER
    // ================================================================

    const ledger =
      await manager.query(
        `
        INSERT INTO finance.cash_ledger (
          account_id,
          source_type,
          source_reference,
          source_owner_id,
          transaction_id,
          amount_in,
          amount_out,
          description,
          company_id,
          dc_flag,
          currency_code,
          running_balance,
          posting_date,
          updated_at,
          tenant_id
        )
        VALUES (
          $1,
          'SALE',
          $2,
          NULL,
          $3,
          $4,
          0,
          $5,
          $6,
          'D',
          'IDR',
          $7,
          CURRENT_DATE,
          NOW(),
          $8
        )
        RETURNING id
        `,
        [
          cashAccount.id,
          invoiceNumber,
          transactionId,
          amount,
          description ||
            `Penerimaan pembayaran ${invoiceNumber}`,
          isTenantScope
            ? null
            : cashAccount.company_id || null,
          newBalance,
          isTenantScope
            ? tenantId
            : null,
        ],
      );

    if (!ledger.length) {
      throw new BadRequestException(
        'Gagal mencatat cash ledger.',
      );
    }

    const ledgerId =
      ledger[0].id;

    // ================================================================
    // UPDATE CASH BALANCE
    // ================================================================

    await manager.query(
      `
      UPDATE finance.cash_balance
      SET
        balance = $1,
        updated_at = NOW()
      WHERE id = $2
      `,
      [
        newBalance,
        balances[0].id,
      ],
    );

    // ================================================================
    // RETURN
    // ================================================================

    return {
      accountId: cashAccount.id,
      ledgerId,
    };
  }
}
