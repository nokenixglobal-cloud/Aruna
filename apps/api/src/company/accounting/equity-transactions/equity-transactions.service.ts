//==============================================================================
// D:\aruna\apps\api\src\company\accounting\equity-transaction\equity-transactions.service.ts
//==============================================================================

import { Injectable, BadRequestException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, DataSource } from "typeorm";
import { EquityTransaction } from "./entities/equity-transaction.entity";
import dayjs from "dayjs";

@Injectable()
export class EquityTransactionsService {
  constructor(
    @InjectRepository(EquityTransaction)
    private readonly repo: Repository<EquityTransaction>,
    private readonly dataSource: DataSource,
  ) {}

  // ===============================
  // LIST ALL (BY COMPANY)
  // ===============================
  async findAll(companyId: string) {
    return this.repo.find({
      where: { company_id: companyId },
      order: { transaction_date: "ASC" },
    });
  }

  // ===============================
  // CREATE (UMUM / NON-KOPERASI)
  // ===============================
  async create(
    companyId: string,
    tenantId: string,
    userId: string,
    payload: {
      cash_account_id: string;
      amount: number;
      source_type: string;
      transaction_date: string; // YYYY-MM-DD
      party_id?: string;
      description?: string;
    },
  ) {
    if (payload.amount <= 0) {
      throw new BadRequestException("Nominal harus lebih dari 0");
    }

    // ===============================
    // VALIDASI SALDO AWAL
    // ===============================
    if (
      payload.source_type === "OPENING_CAPITAL" &&
      !payload.party_id
    ) {
      const exists = await this.repo.exist({
        where: {
          company_id: companyId,
          account_id: payload.cash_account_id,
          source_type: "OPENING_CAPITAL",
        },
      });

      if (exists) {
        throw new BadRequestException(
          "Saldo awal untuk akun kas ini sudah ditentukan",
        );
      }
    }

    // ===============================
    // TRANSACTION DB
    // ===============================
    await this.dataSource.transaction(async (trx) => {
      // 1️⃣ SIMPAN EKUITAS
      const equity = trx.getRepository(EquityTransaction).create({
        company_id: companyId,
        party_id: payload.party_id ?? null,
        account_id: payload.cash_account_id,
        source_type: payload.source_type as any,
        direction: "IN",
        amount_in: payload.amount,
        amount_out: 0,
        transaction_date: payload.transaction_date,
        description: payload.description ?? null,
        is_locked: payload.source_type === "OPENING_CAPITAL",
        created_by: userId,
      });

      await trx.getRepository(EquityTransaction).save(equity);

      // 2️⃣ INSERT CASH LEDGER
      await trx.query(
        `
        INSERT INTO finance.cash_ledger (
          account_id,
          company_id,
          tenant_id,
          source_type,
          source_reference,
          source_owner_id,
          amount_in,
          amount_out,
          dc_flag,
          description,
          posted_by,
          posting_date
        )
        VALUES (
          $1, $2, $3,
          $4,
          $5,
          $6,
          $7,
          0,
          'D',
          $8,
          $9,
          $10
        )
        `,
        [
          payload.cash_account_id,           // $1
          companyId,                         // $2
          tenantId,                          // $3
          payload.source_type,               // $4
          payload.source_type,               // $5
          payload.party_id ?? null,          // $6
          payload.amount,                    // $7
          payload.description ?? "Setoran Modal", // $8
          userId,                            // $9
          payload.transaction_date,          // $10
        ],
      );

      // 3️⃣ UPSERT CASH BALANCE
      await trx.query(
        `
        INSERT INTO finance.cash_balance (
          tenant_id,
          company_id,
          account_id,
          balance
        )
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (company_id, account_id)
        DO UPDATE
        SET balance = finance.cash_balance.balance + EXCLUDED.balance
        `,
        [
          tenantId,
          companyId,
          payload.cash_account_id,
          payload.amount,
        ],
      );
    });

    return { success: true };
  }

// ===============================
// CREATE (KHUSUS KOPERASI)
// ===============================
async createFromKoperasi(
  companyId: string,
  userId: string,
  payload: {
    account_id: string;
    amount: number;
    source_type: "IURAN_POKOK" | "IURAN_WAJIB" | "IURAN_SUKARELA";
    transaction_date: string; // YYYY-MM-DD
    party_id: string;
    accounting_period_id: string; // ⬅️ WAJIB DIKIRIM DARI SIMPANAN
    description?: string;
  },
) {
  if (payload.amount <= 0) {
    throw new BadRequestException("Nominal harus lebih dari 0");
  }

  try {
    await this.dataSource.transaction(async (trx) => {
      const equity = trx.getRepository(EquityTransaction).create({
        company_id: companyId,
        party_id: payload.party_id,
        account_id: payload.account_id,

        source_type: payload.source_type,
        direction: "IN",

        amount_in: payload.amount,
        amount_out: 0,

        transaction_date: payload.transaction_date,
        description: payload.description ?? "Setoran Simpanan Koperasi",

        // ✅ SATU-SATUNYA SUMBER PERIODE
        accounting_period_id: payload.accounting_period_id,

        created_by: userId,
      });

      await trx.getRepository(EquityTransaction).save(equity);
    });

    // ✅ HANYA RETURN JIKA TRANSAKSI COMMIT
    return { success: true };

  } catch (error: any) {
    // 🔴 DUPLIKASI IURAN WAJIB PER PERIODE
    if (error?.code === "23505") {
      throw new BadRequestException(
        "Pembayaran simpanan wajib untuk periode ini sudah dilakukan",
      );
    }

    throw error;
  }
}

}
