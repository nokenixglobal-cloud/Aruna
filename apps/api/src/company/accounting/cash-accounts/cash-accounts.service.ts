//======================================================================
// D:\aruna\apps\api\src\company\accounting\cash-accounts\cash-accounts.service.ts
//======================================================================

import { Injectable, NotFoundException } from "@nestjs/common";
import { DataSource } from "typeorm";

@Injectable()
export class CashAccountsService {
  constructor(private readonly dataSource: DataSource) {}

  // ================= LIST CASH ACCOUNTS =================
  async findAll(companyId: string) {
    return this.dataSource.query(
      `
      SELECT
        id,
        name
      FROM finance.cash_accounts
      WHERE company_id = $1
      ORDER BY name ASC
      `,
      [companyId],
    );
  }

  // ================= GET REAL BALANCE =================
  /**
   * Saldo terakhir dihitung dari seluruh transaksi kas:
   * OPENING_CAPITAL + INCOME - EXPENSE
   * Sumber kebenaran: finance.owner_equity_transactions
   */
async getBalance(accountId: string, companyId: string) {
  const account = await this.dataSource.query(
    `
    SELECT id
    FROM finance.cash_accounts
    WHERE id = $1 AND company_id = $2
    `,
    [accountId, companyId],
  );

  if (!account.length) {
    throw new NotFoundException("Akun kas tidak ditemukan");
  }

  const result = await this.dataSource.query(
    `
    SELECT
      COALESCE(capital.total,0)
      + COALESCE(income.total,0)
      - COALESCE(expense.total,0) AS balance
    FROM
    (
      SELECT SUM(amount_in) - SUM(amount_out) AS total
      FROM finance.owner_equity_transactions
      WHERE account_id = $1
        AND company_id = $2
    ) capital
    LEFT JOIN
    (
      SELECT SUM(amount) AS total
      FROM finance.income_records
      WHERE cash_account_id = $1
        AND company_id = $2
    ) income ON TRUE
    LEFT JOIN
    (
      SELECT SUM(amount) AS total
      FROM finance.expense_records
      WHERE cash_account_id = $1
        AND company_id = $2
    ) expense ON TRUE
    `,
    [accountId, companyId],
  );

  const balance = result?.[0]?.balance;

  return {
    account_id: accountId,
    balance: balance ? parseFloat(balance) : 0,
  };
}
}
