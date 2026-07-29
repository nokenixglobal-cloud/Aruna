//=================================================================================
//D:\aruna\apps\api\src\company\accounting\cash-transfers\cash-transfers.service.ts
//=================================================================================

import { Injectable, BadRequestException } from "@nestjs/common";
import { DataSource } from "typeorm";

@Injectable()
export class CashTransfersService {
  constructor(private readonly dataSource: DataSource) {}

  async transfer(payload: {
    companyId: string;
    fromAccountId: string;
    toAccountId: string;
    amount: number;
    description?: string;
    transferDate: string;
  }) {
    const { companyId, fromAccountId, toAccountId, amount, description, transferDate } = payload;

    if (fromAccountId === toAccountId) {
      throw new BadRequestException("Akun asal dan tujuan tidak boleh sama");
    }
    if (!amount || amount <= 0) {
      throw new BadRequestException("Nominal tidak valid");
    }

    return this.dataSource.transaction(async (manager) => {
      // Cek saldo asal
      const bal = await manager.query(
        `
        SELECT COALESCE(SUM(amount_in),0) - COALESCE(SUM(amount_out),0) AS balance
        FROM finance.cash_ledger
        WHERE account_id = $1 AND company_id = $2
        `,
        [fromAccountId, companyId]
      );
      if (Number(bal[0]?.balance || 0) < amount) {
        throw new BadRequestException("Saldo akun asal tidak mencukupi");
      }

      // OUT (asal)
      await manager.insert("finance.cash_ledger", {
        account_id: fromAccountId,
        company_id: companyId,
        amount_in: 0,
        amount_out: amount,
        dc_flag: "CREDIT",
        posting_date: transferDate,
        source_type: "TRANSFER",
        description: description || "Transfer antar akun",
        created_at: new Date(),
      });

      // IN (tujuan)
      await manager.insert("finance.cash_ledger", {
        account_id: toAccountId,
        company_id: companyId,
        amount_in: amount,
        amount_out: 0,
        dc_flag: "DEBIT",
        posting_date: transferDate,
        source_type: "TRANSFER",
        description: description || "Transfer antar akun",
        created_at: new Date(),
      });

      return { success: true };
    });
  }
}
