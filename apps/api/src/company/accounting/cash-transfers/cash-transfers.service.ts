//=========================================================================
// apps\api\src\company\accounting\cash-transfers\cash-transfers.service.ts
//=========================================================================

import { Injectable, BadRequestException, NotFoundException } from "@nestjs/common";
import { DataSource } from "typeorm";
import { randomUUID } from "crypto";

@Injectable()
export class CashTransfersService {
  constructor(private readonly dataSource: DataSource) {}

  async transfer(payload: {
    companyId: string;
    userId: string;
    fromAccountId: string;
    toAccountId: string;
    amount: number;
    description?: string;
    transferDate: string;
  }) {
    const { companyId, userId, fromAccountId, toAccountId, amount, description, transferDate } = payload;

    if (fromAccountId === toAccountId) {
      throw new BadRequestException("Akun asal dan tujuan tidak boleh sama");
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new BadRequestException("Nominal tidak valid");
    }
    if (!transferDate || Number.isNaN(Date.parse(transferDate))) {
      throw new BadRequestException("Tanggal transfer tidak valid.");
    }

    return this.dataSource.transaction(async (manager) => {
      // Kunci dan validasi kedua rekening agar tidak ada transfer lintas company.
      const accounts = await manager.query(
        `SELECT id
         FROM finance.cash_accounts
         WHERE id = ANY($1::uuid[])
           AND company_id = $2::uuid
           AND tenant_id IS NULL
           AND is_active = true
         ORDER BY id
         FOR UPDATE`,
        [[fromAccountId, toAccountId], companyId],
      );
      if (accounts.length !== 2) {
        throw new NotFoundException("Rekening asal atau tujuan tidak aktif atau bukan milik company ini.");
      }

      // Cek saldo setelah rekening terkunci.
      const bal = await manager.query(
        `
        SELECT COALESCE(SUM(amount_in),0) - COALESCE(SUM(amount_out),0) AS balance
        FROM finance.cash_ledger
        WHERE account_id = $1 AND company_id = $2
          AND tenant_id IS NULL
        `,
        [fromAccountId, companyId]
      );
      if (Number(bal[0]?.balance || 0) < amount) {
        throw new BadRequestException("Saldo akun asal tidak mencukupi");
      }

      const transferReference = randomUUID();
      const detail = description?.trim() || `Transfer antar akun ${transferReference.slice(0, 8).toUpperCase()}`;

      // OUT (asal)
      await manager.insert("finance.cash_ledger", {
        account_id: fromAccountId,
        company_id: companyId,
        tenant_id: null,
        amount_in: 0,
        amount_out: amount,
        source_reference: transferReference,
        dc_flag: "C",
        posting_date: transferDate,
        source_type: "TRANSFER",
        description: detail,
        posted_by: userId,
        created_at: new Date(),
      });

      // IN (tujuan)
      await manager.insert("finance.cash_ledger", {
        account_id: toAccountId,
        company_id: companyId,
        tenant_id: null,
        amount_in: amount,
        amount_out: 0,
        source_reference: transferReference,
        dc_flag: "D",
        posting_date: transferDate,
        source_type: "TRANSFER",
        description: detail,
        posted_by: userId,
        created_at: new Date(),
      });

      return { success: true, transfer_reference: transferReference };
    });
  }
}
