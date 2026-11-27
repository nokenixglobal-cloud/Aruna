//==============================================================================
// apps\api\src\company\accounting\equity-transactions\equity-transactions.service.ts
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

  const rows =
    await this.dataSource.query(
      `
      SELECT
        e.id,
        e.company_id,
        COALESCE(correction.party_id, e.party_id) AS party_id,
        e.party_type,
        e.account_id,
        e.source_type,
        e.direction,
        e.amount_in,
        e.amount_out,
        e.transaction_date,
        e.reference_type,
        e.reference_id,
        CASE WHEN correction.id IS NOT NULL THEN correction.description ELSE e.description END AS description,
        e.is_locked,
        e.created_at,
        EXISTS (
          SELECT 1 FROM finance.owner_equity_transactions reversal
          WHERE reversal.company_id = e.company_id
            AND reversal.reference_type = 'REVERSAL'
            AND reversal.reference_id = e.id
        ) AS is_reversed,
        (
          SELECT reversal.description FROM finance.owner_equity_transactions reversal
          WHERE reversal.company_id = e.company_id
            AND reversal.reference_type = 'REVERSAL'
            AND reversal.reference_id = e.id
          ORDER BY reversal.created_at DESC LIMIT 1
        ) AS reversal_description,

        /* =========================
           OWNER / OWNERSHIP
        ========================= */

        co.full_name
          AS owner_name,

        ka.nama
          AS member_name,

        co.ownership_role
          AS ownership_role,

        /* =========================
           CASH ACCOUNT
        ========================= */

        ca.account_name
          AS cash_account_name,

        ca.bank_name
          AS bank_name,

        ca.account_number
          AS account_number,

        ca.account_code
          AS account_code,

        ca.account_holder_name
          AS account_holder_name

      FROM
        finance.owner_equity_transactions e

      LEFT JOIN LATERAL (
        SELECT c.id, c.party_id, c.description
        FROM finance.owner_equity_transactions c
        WHERE c.company_id = e.company_id
          AND c.reference_type = 'CORRECTION'
          AND c.reference_id = e.id
        ORDER BY c.created_at DESC
        LIMIT 1
      ) correction ON TRUE

      LEFT JOIN
        companies.company_owners co
        ON co.id = COALESCE(correction.party_id, e.party_id)
        AND co.company_id = e.company_id

      LEFT JOIN
        koperasi.anggota ka
        ON ka.id = COALESCE(correction.party_id, e.party_id)
        AND ka.company_id = e.company_id

      LEFT JOIN
        finance.cash_accounts ca
        ON ca.id = e.account_id
        AND ca.company_id = e.company_id

      WHERE
        e.company_id = $1
        AND COALESCE(e.reference_type, '') NOT IN ('REVERSAL', 'CORRECTION')

      ORDER BY
        e.transaction_date ASC,
        e.created_at ASC
      `,
      [
        companyId,
      ],
    );

  return rows.map((row: any) => ({
    ...row,
    party_name: row.owner_name ?? row.member_name ?? null,
    party_type: row.party_type ?? (row.member_name ? "ANGGOTA" : null),
    is_reversed: row.is_reversed === true,
  }));
}

  async correct(companyId: string, userId: string, id: string, payload: { party_id?: string | null; description?: string | null }) {
    if (payload.party_id === undefined && payload.description === undefined) {
      throw new BadRequestException("Tidak ada data koreksi yang dikirim");
    }
    if (!payload.party_id) throw new BadRequestException("Pemilik atau investor wajib dipilih");
    await this.dataSource.transaction(async (trx) => {
      const rows = await trx.query(
        `SELECT id, source_type, account_id, transaction_date, is_locked FROM finance.owner_equity_transactions WHERE id = $1 AND company_id = $2 FOR UPDATE`,
        [id, companyId],
      );
      const item = rows[0];
      if (!item || !["OPENING_CAPITAL", "CAPITAL_ADDITION", "OWNER_INVESTMENT"].includes(item.source_type)) {
        throw new BadRequestException("Transaksi modal perusahaan tidak ditemukan");
      }
      const reversed = await trx.query(
        `SELECT 1 FROM finance.owner_equity_transactions WHERE company_id = $1 AND reference_type = 'REVERSAL' AND reference_id = $2 LIMIT 1`,
        [companyId, id],
      );
      if (reversed.length) throw new BadRequestException("Transaksi yang sudah dibatalkan tidak dapat dikoreksi");

      const party = await trx.query(
        `SELECT 1 FROM companies.company_owners WHERE id = $1 AND company_id = $2 LIMIT 1`,
        [payload.party_id, companyId],
      );
      if (!party.length) throw new BadRequestException("Pemilik atau investor tidak terdaftar pada perusahaan ini");

      if (item.is_locked) {
        // Preserve locked originals; store the latest metadata correction as a linked, zero-value row.
        await trx.getRepository(EquityTransaction).save(trx.getRepository(EquityTransaction).create({
          company_id: companyId,
          party_id: payload.party_id,
          party_type: "OWNER",
          account_id: item.account_id,
          source_type: item.source_type,
          direction: "IN",
          amount_in: 0,
          amount_out: 0,
          transaction_date: dayjs().format("YYYY-MM-DD"),
          reference_type: "CORRECTION",
          reference_id: id,
          description: payload.description?.trim() || null,
          is_locked: false,
          created_by: userId,
        }));
      } else {
        await trx.query(
          `UPDATE finance.owner_equity_transactions SET party_id = $1::uuid, description = $2::text WHERE id = $3 AND company_id = $4`,
          [payload.party_id ?? null, payload.description?.trim() || null, id, companyId],
        );
      }
      // Neither correction path changes the cash ledger or account balance.
      void userId;
    });
    return { success: true };
  }

  async cancel(companyId: string, userId: string, id: string, reason: string) {
    const cleanReason = String(reason ?? "").trim();
    if (!cleanReason) throw new BadRequestException("Alasan pembatalan wajib diisi");

    await this.dataSource.transaction(async (trx) => {
      const rows = await trx.query(
        `SELECT * FROM finance.owner_equity_transactions WHERE id = $1 AND company_id = $2 FOR UPDATE`,
        [id, companyId],
      );
      const original = rows[0];
      if (!original || !["OPENING_CAPITAL", "CAPITAL_ADDITION", "OWNER_INVESTMENT"].includes(original.source_type) || original.reference_type === "REVERSAL") {
        throw new BadRequestException("Transaksi modal perusahaan tidak ditemukan");
      }
      const existing = await trx.query(
        `SELECT 1 FROM finance.owner_equity_transactions WHERE company_id = $1 AND reference_type = 'REVERSAL' AND reference_id = $2 LIMIT 1`,
        [companyId, id],
      );
      if (existing.length) throw new BadRequestException("Transaksi ini sudah dibatalkan");

      const amountIn = Number(original.amount_in || 0);
      const amountOut = Number(original.amount_out || 0);
      const amount = amountIn - amountOut;
      if (amount <= 0) throw new BadRequestException("Nilai transaksi tidak valid untuk dibatalkan");
      const correctionRows = await trx.query(
        `SELECT party_id FROM finance.owner_equity_transactions WHERE company_id = $1 AND reference_type = 'CORRECTION' AND reference_id = $2 ORDER BY created_at DESC LIMIT 1`,
        [companyId, id],
      );
      const effectivePartyId = correctionRows[0]?.party_id ?? original.party_id ?? null;

      await trx.getRepository(EquityTransaction).save(trx.getRepository(EquityTransaction).create({
        company_id: companyId,
        party_id: effectivePartyId,
        party_type: original.party_type ?? null,
        account_id: original.account_id,
        source_type: original.source_type,
        direction: original.direction === "OUT" ? "IN" : "OUT",
        amount_in: amountOut,
        amount_out: amountIn,
        transaction_date: dayjs().format("YYYY-MM-DD"),
        reference_type: "REVERSAL",
        reference_id: original.id,
        description: `Pembatalan transaksi ${original.id}: ${cleanReason}`,
        is_locked: false,
        created_by: userId,
      }));

      await trx.query(
        `INSERT INTO finance.cash_ledger (account_id, company_id, source_type, source_reference, source_owner_id, amount_in, amount_out, dc_flag, description, posted_by, posting_date) VALUES ($1, $2, 'EQUITY_REVERSAL', $3, $4, $5, $6, 'C', $7, $8, $9)`,
        [original.account_id, companyId, original.id, effectivePartyId, amountOut, amountIn, `Pembatalan transaksi modal: ${cleanReason}`, userId, dayjs().format("YYYY-MM-DD")],
      );

      await trx.query(
        `INSERT INTO finance.cash_balance (company_id, account_id, balance) VALUES ($1, $2, $3) ON CONFLICT (company_id, account_id) WHERE company_id IS NOT NULL DO UPDATE SET balance = finance.cash_balance.balance + EXCLUDED.balance`,
        [companyId, original.account_id, -amount],
      );
    });
    return { success: true };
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
          $1,
          $2,
          $3,
          $4,
          $5,
          $6,
          0,
          'D',
          $7,
          $8,
          $9
        )
        `,
        [
          payload.cash_account_id,
          companyId,
          payload.source_type,
          payload.source_type,
          payload.party_id ?? null,
          payload.amount,
          payload.description ?? "Setoran Modal",
          userId,
          payload.transaction_date,
        ],
      );

      await trx.query(
        `
        INSERT INTO finance.cash_balance (
          company_id,
          account_id,
          balance
        )
        VALUES ($1, $2, $3)
        ON CONFLICT (company_id, account_id)
        WHERE company_id IS NOT NULL
        DO UPDATE
        SET balance =
          finance.cash_balance.balance
          + EXCLUDED.balance
        `,
        [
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
