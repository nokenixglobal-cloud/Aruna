//======================================================================
// apps\api\src\company\accounting\cash-ledger\cash-ledger.service.ts
//======================================================================

import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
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
       AND l.tenant_id IS NULL
      WHERE a.company_id = $1
        AND a.tenant_id IS NULL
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
        AND tenant_id IS NULL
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
        AND tenant_id IS NULL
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
    if (startDate && endDate && startDate > endDate) {
      throw new BadRequestException("Rentang tanggal mutasi tidak valid.");
    }

    const account = await this.dataSource.query(
      `SELECT id, account_name
       FROM finance.cash_accounts
       WHERE id = $1::uuid AND company_id = $2::uuid
         AND tenant_id IS NULL AND is_active = true`,
      [accountId, companyId],
    );
    if (!account.length) throw new NotFoundException("Akun kas/bank tidak ditemukan.");

    const params: any[] = [accountId, companyId];
    let dateFilter = "";

    if (startDate) {
      params.push(startDate);
      dateFilter += ` AND l.posting_date >= $${params.length}`;
    }

    if (endDate) {
      params.push(endDate);
      dateFilter += ` AND l.posting_date <= $${params.length}`;
    }

    return this.dataSource.query(
      `
      SELECT
        l.id,
        a.account_name,
        l.posting_date,
        l.source_type,
        l.source_reference,
        l.description,
        l.amount_in,
        l.amount_out,
        l.dc_flag
      FROM finance.cash_ledger l
      INNER JOIN finance.cash_accounts a
        ON a.id = l.account_id AND a.company_id = l.company_id
      WHERE l.account_id = $1::uuid
        AND l.company_id = $2::uuid
        AND l.tenant_id IS NULL
        AND a.tenant_id IS NULL AND a.is_active = true
        ${dateFilter}
      ORDER BY l.posting_date DESC, l.created_at DESC
      `,
      params
    );
  }
}
