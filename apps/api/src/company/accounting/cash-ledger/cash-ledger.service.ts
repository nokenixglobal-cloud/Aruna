//======================================================================
// apps\api\src\company\accounting\cash-ledger\cash-ledger.service.ts
//======================================================================

import { Injectable, NotFoundException } from "@nestjs/common";
import { DataSource } from "typeorm";

@Injectable()
export class CashLedgerService {
  constructor(private readonly dataSource: DataSource) {}

  // ================= LIST AKUN + SALDO REAL =================
  async listAccountsWithBalance(companyId: string) {
    return this.dataSource.query(
      `
      SELECT
        a.id,
        a.account_name AS name,
        a.account_type AS type,
        COALESCE(SUM(l.amount_in - l.amount_out), 0) AS balance
      FROM finance.cash_accounts a
      LEFT JOIN finance.cash_ledger l
        ON l.account_id = a.id
       AND l.company_id = a.company_id
      WHERE a.company_id = $1
        AND a.is_active = true
      GROUP BY a.id, a.account_name, a.account_type
      ORDER BY a.account_name ASC
      `,
      [companyId]
    );
  }

  // ================= SALDO PER AKUN =================
  async getBalance(accountId: string, companyId: string) {
    const account = await this.dataSource.query(
      `
      SELECT id
      FROM finance.cash_accounts
      WHERE id = $1
        AND company_id = $2
        AND is_active = true
      `,
      [accountId, companyId]
    );

    if (!account.length) {
      throw new NotFoundException("Akun kas/bank tidak ditemukan");
    }

    const result = await this.dataSource.query(
      `
      SELECT
        COALESCE(SUM(amount_in),0) - COALESCE(SUM(amount_out),0) AS balance
      FROM finance.cash_ledger
      WHERE account_id = $1
        AND company_id = $2
      `,
      [accountId, companyId]
    );

    return {
      account_id: accountId,
      balance: Number(result[0]?.balance || 0),
    };
  }

  // ================= MUTASI AKUN (DENGAN PERIODE OPSIONAL) =================
  async getLedger(
    accountId: string,
    companyId: string,
    startDate?: string,
    endDate?: string,
  ) {
    const params: any[] = [accountId, companyId];
    let dateFilter = "";

    if (startDate) {
      params.push(startDate);
      dateFilter += ` AND posting_date >= $${params.length}`;
    }

    if (endDate) {
      params.push(endDate);
      dateFilter += ` AND posting_date <= $${params.length}`;
    }

    return this.dataSource.query(
      `
      SELECT
        posting_date,
        source_type,
        source_reference,
        description,
        amount_in,
        amount_out,
        dc_flag
      FROM finance.cash_ledger
      WHERE account_id = $1
        AND company_id = $2
        ${dateFilter}
      ORDER BY posting_date DESC, created_at DESC
      `,
      params
    );
  }
}
