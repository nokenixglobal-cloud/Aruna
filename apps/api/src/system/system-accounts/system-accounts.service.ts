//=======================================================================
// D:\aruna\apps\api\src\system\system-accounts\system-accounts.service.ts
//========================================================================

import { Injectable } from "@nestjs/common";
import { Pool } from "pg";

@Injectable()
export class SystemAccountsService {
  private pool = new Pool({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 5432),
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASS || "123456",
    database: process.env.DB_NAME || "aruna_db",
  });

  async findAll() {
    const { rows } = await this.pool.query(`
      SELECT
        id,
        bank_code            AS "bankCode",
        bank_name            AS "bankName",
        account_code         AS "accountCode",
        account_number       AS "accountNumber",
        account_name         AS "accountName",
        account_type         AS "accountType",
        account_holder_name  AS "accountHolderName",
        bank_logo            AS "bankLogo",
        is_active            AS "isActive"
      FROM system.system_accounts
      ORDER BY account_type, bank_code
    `);

    return rows;
  }

  async create(data: any) {
    const {
      bankCode,
      bankName,
      accountCode,
      accountNumber,
      accountName,
      accountType,
      accountHolderName,
      bankLogo,
      isActive = true,
    } = data;

    await this.pool.query(
      `
      INSERT INTO system.system_accounts
        (
          bank_code,
          bank_name,
          account_code,
          account_number,
          account_name,
          account_type,
          account_holder_name,
          bank_logo,
          is_active
        )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
      `,
      [
        bankCode,
        bankName,
        accountCode,
        accountNumber,
        accountName,
        accountType,
        accountHolderName,
        bankLogo,
        isActive,
      ]
    );

    return { success: true };
  }

  async update(id: string, data: any) {
    const {
      bankCode,
      bankName,
      accountCode,
      accountNumber,
      accountName,
      accountType,
      accountHolderName,
      bankLogo,
      isActive,
    } = data;

    await this.pool.query(
      `
      UPDATE system.system_accounts
      SET
        bank_code = $1,
        bank_name = $2,
        account_code = $3,
        account_number = $4,
        account_name = $5,
        account_type = $6,
        account_holder_name = $7,
        bank_logo = $8,
        is_active = $9,
        updated_at = now()
      WHERE id = $10
      `,
      [
        bankCode,
        bankName,
        accountCode,
        accountNumber,
        accountName,
        accountType,
        accountHolderName,
        bankLogo,
        isActive,
        id,
      ]
    );

    return { success: true };
  }

  async remove(id: string) {
    await this.pool.query(
      `DELETE FROM system.system_accounts WHERE id = $1`,
      [id]
    );
    return { success: true };
  }

  async toggleStatus(id: string) {
    await this.pool.query(
      `
      UPDATE system.system_accounts
      SET
        is_active = NOT is_active,
        updated_at = now()
      WHERE id = $1
      `,
      [id]
    );

    return { success: true };
  }
}
