//================================================================================================
// D:\aruna\apps\api\src\company\accounting\accounting-setting\services\opening-balance.service.ts
//================================================================================================

import {
  Injectable,
  BadRequestException,
} from "@nestjs/common";
import { DataSource } from "typeorm";

@Injectable()
export class OpeningBalanceService {
  constructor(private readonly dataSource: DataSource) {}

  // ================= GET ALL =================
  async findAll(companyId: string) {
    return this.dataSource.query(
      `
      SELECT
        t.id,
        a.account_name AS cash_account,
        t.amount_in AS amount,
        t.transaction_date,
        t.description
      FROM finance.owner_equity_transactions t
      JOIN finance.cash_accounts a
        ON a.id = t.account_id
      WHERE t.company_id = $1
        AND t.source_type = 'OPENING_CAPITAL'
      ORDER BY t.created_at ASC
      `,
      [companyId],
    );
  }

  // ================= CREATE =================
  async create(
    companyId: string,
    userId: string,
    payload: {
      cash_account_id: string;
      amount: number;
      description?: string;
    },
  ) {
    if (!payload.amount || payload.amount <= 0) {
      throw new BadRequestException("Jumlah saldo awal tidak valid");
    }

    // ❗ hanya boleh 1 saldo awal per akun kas
    const exists = await this.dataSource.query(
      `
      SELECT 1
      FROM finance.owner_equity_transactions
      WHERE company_id = $1
        AND account_id = $2
        AND source_type = 'OPENING_CAPITAL'
      `,
      [companyId, payload.cash_account_id],
    );

    if (exists.length) {
      throw new BadRequestException(
        "Saldo awal untuk akun kas ini sudah ditentukan",
      );
    }

    await this.dataSource.query(
      `
      INSERT INTO finance.owner_equity_transactions (
        company_id,
        account_id,
        source_type,
        direction,
        amount_in,
        transaction_date,
        description,
        is_locked,
        created_by
      )
      VALUES (
        $1, $2,
        'OPENING_CAPITAL',
        'IN',
        $3,
        CURRENT_DATE,
        $4,
        true,
        $5
      )
      `,
      [
        companyId,
        payload.cash_account_id,
        payload.amount,
        payload.description ?? null,
        userId,
      ],
    );

    return { success: true };
  }
}