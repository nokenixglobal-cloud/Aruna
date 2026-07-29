//==============================================================
// D:\aruna\apps\api\src\koperasi\penarikan\penarikan.service.ts
//==============================================================

import { Injectable, BadRequestException } from "@nestjs/common";
import { Pool } from "pg";

@Injectable()
export class PenarikanService {
  private db = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  /* ============================================================
   * HELPER: INSERT AUDIT PENARIKAN
   * ============================================================ */
  private async insertAuditPenarikan(
    client: any,
    payload: {
      anggota_id: string;
      jenis: "keluar" | "shu_normal";
      simpanan_pokok: number;
      simpanan_wajib: number;
      shu: number;
      keterangan?: string;
      dilakukan_oleh?: string | null;
    }
  ): Promise<string> {
    const res = await client.query(
      `
      INSERT INTO koperasi.audit_penarikan (
        anggota_id,
        jenis_penarikan,
        total_simpanan_pokok,
        total_simpanan_wajib,
        total_shu,
        keterangan,
        dilakukan_oleh
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7)
      RETURNING id
      `,
      [
        payload.anggota_id,
        payload.jenis,
        payload.simpanan_pokok,
        payload.simpanan_wajib,
        payload.shu,
        payload.keterangan,
        payload.dilakukan_oleh ?? null,
      ]
    );

    return res.rows[0].id;
  }

  /* ============================================================
   * HAK PENARIKAN (READ ONLY)
   * ============================================================ */
  async getHakPenarikan(anggotaId: string) {
    // --- SIMPANAN ---
    const simpanan = await this.db.query(
      `
      SELECT
        COALESCE(SUM(CASE WHEN jenis_simpanan = 'pokok' THEN debit - kredit END), 0) AS simpanan_pokok,
        COALESCE(SUM(CASE WHEN jenis_simpanan = 'wajib' THEN debit - kredit END), 0) AS simpanan_wajib
      FROM koperasi.simpanan_anggota
      WHERE anggota_id = $1
      `,
      [anggotaId]
    );

    // --- SHU (HANYA YANG TERKUNCI & BELUM CAIR) ---
    const shu = await this.db.query(
      `
      SELECT
        COALESCE(sa.nominal_shu, 0) AS shu
      FROM koperasi.shu_anggota sa
      JOIN koperasi.shu_perhitungan sp
        ON sp.id = sa.shu_perhitungan_id
      WHERE sa.anggota_id = $1
        AND sp.status = 'terkunci'
        AND sa.status_pencairan != 'cair'
      ORDER BY sp.periode_tahun DESC
      LIMIT 1
      `,
      [anggotaId]
    );

    return {
      simpanan_pokok: simpanan.rows[0].simpanan_pokok,
      simpanan_wajib: simpanan.rows[0].simpanan_wajib,
      shu: shu.rows[0]?.shu ?? 0,
    };
  }

  /* ============================================================
   * EKSEKUSI PENARIKAN (FINAL & ATOMIC)
   * ============================================================ */
  async eksekusiPenarikan(dto: {
    anggota_id: string;
    keterangan?: string;
  }) {
    const client = await this.db.connect();

    try {
      await client.query("BEGIN");

      /* ========================================================
       * 1️⃣ VALIDASI: MUTASI KELUAR HARUS APPROVED
       * ======================================================== */
      const { rowCount } = await client.query(
        `
        SELECT 1
        FROM koperasi.anggota_mutasi
        WHERE anggota_id = $1
          AND jenis_mutasi = 'keluar'
          AND status_approval = 'approved'
        `,
        [dto.anggota_id]
      );

      if (!rowCount) {
        throw new BadRequestException(
          "Mutasi keluar belum disetujui"
        );
      }

      /* ========================================================
       * 2️⃣ HITUNG NILAI FINAL (UNTUK AUDIT)
       * ======================================================== */
      const hak = await client.query(
        `
        SELECT
          COALESCE(SUM(CASE WHEN jenis_simpanan='pokok' THEN debit - kredit END),0) AS pokok,
          COALESCE(SUM(CASE WHEN jenis_simpanan='wajib' THEN debit - kredit END),0) AS wajib
        FROM koperasi.simpanan_anggota
        WHERE anggota_id = $1
        `,
        [dto.anggota_id]
      );

      const shu = await client.query(
        `
        SELECT COALESCE(SUM(nominal_shu),0) AS shu
        FROM koperasi.shu_anggota sa
        JOIN koperasi.shu_perhitungan sp ON sp.id = sa.shu_perhitungan_id
        WHERE sa.anggota_id = $1
          AND sp.status='terkunci'
          AND sa.status_pencairan!='cair'
        `,
        [dto.anggota_id]
      );

      /* ========================================================
       * 3️⃣ SET SIMPANAN JADI 0 (FINAL)
       * ======================================================== */
      await client.query(
        `
        UPDATE koperasi.simpanan_anggota
        SET saldo = 0
        WHERE anggota_id = $1
        `,
        [dto.anggota_id]
      );

      /* ========================================================
       * 4️⃣ TANDAI SHU SEBAGAI SUDAH DICAIRKAN
       * ======================================================== */
      await client.query(
        `
        UPDATE koperasi.shu_anggota sa
        SET
          status_pencairan = 'cair',
          metode_pencairan = 'Penarikan Keluar'
        FROM koperasi.shu_perhitungan sp
        WHERE sa.shu_perhitungan_id = sp.id
          AND sa.anggota_id = $1
          AND sp.status = 'terkunci'
          AND sa.status_pencairan != 'cair'
        `,
        [dto.anggota_id]
      );

      /* ========================================================
       * 5️⃣ UPDATE STATUS ANGGOTA → KELUAR
       * ======================================================== */
      await client.query(
        `
        UPDATE koperasi.anggota
        SET
          status = 'keluar',
          tanggal_keluar = CURRENT_DATE
        WHERE id = $1
        `,
        [dto.anggota_id]
      );

      /* ========================================================
       * 6️⃣ SIMPAN AUDIT LOG (FINAL)
       * ======================================================== */
      const auditId = await this.insertAuditPenarikan(client, {
        anggota_id: dto.anggota_id,
        jenis: "keluar",
        simpanan_pokok: hak.rows[0].pokok,
        simpanan_wajib: hak.rows[0].wajib,
        shu: shu.rows[0].shu,
        keterangan: dto.keterangan,
      });

      await client.query("COMMIT");

      return {
        success: true,
        message: "Penarikan simpanan & SHU berhasil diselesaikan",
      };
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    } finally {
      client.release();
    }
  }
}