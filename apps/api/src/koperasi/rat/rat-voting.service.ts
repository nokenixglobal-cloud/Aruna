// =====================================================
// apps\api\src\koperasi\rat\rat-voting.service.ts
// =====================================================
import {
  Injectable,
  ForbiddenException,
  BadRequestException,
} from "@nestjs/common";
import { DataSource } from "typeorm";
import { VoteDto } from "./dto/rat-voting.dto";

@Injectable()
export class RatVotingService {
  constructor(private readonly db: DataSource) {}

  /* =================================================
   * GET AGENDA VOTING
   * - Anggota : lihat agenda + suara pribadi
   * - Pengurus: lihat agenda + rekap jumlah suara
   * ================================================= */
  async getVotingAgenda(user: any) {
    const rat = await this.db.query(
      `
      SELECT id
      FROM koperasi.rat
      WHERE company_id = $1
        AND status = 'berjalan'
        AND locked_at IS NULL
      ORDER BY tahun_buku DESC
      LIMIT 1
      `,
      [user.company_id]
    );

    if (!rat[0]) return [];

    const ratId = rat[0].id;

    const agendas = await this.db.query(
      `
      SELECT
        rk.id,
        rk.judul,
        rk.deskripsi,

        -- suara saya
        (
          SELECT rv.pilihan
          FROM koperasi.rat_voting rv
          WHERE rv.rat_keputusan_id = rk.id
            AND rv.anggota_id = $2
          LIMIT 1
        ) AS suara_saya,

        -- rekap
        COUNT(rv_all.id)::int AS total_suara
      FROM koperasi.rat_keputusan rk
      LEFT JOIN koperasi.rat_voting rv_all
        ON rv_all.rat_keputusan_id = rk.id
      WHERE rk.rat_id = $1
      GROUP BY rk.id
      ORDER BY rk.created_at ASC
      `,
      [ratId, user.anggota_id]
    );

    return agendas;
  }

  /* =================================================
   * SUBMIT VOTE (ANGGOTA)
   * - 1 anggota = 1 suara / agenda
   * - Tidak bisa diubah
   * ================================================= */
  async submitVote(user: any, body: VoteDto) {
    // pastikan RAT masih berjalan & belum dikunci
    const rat = await this.db.query(
      `
      SELECT r.id
      FROM koperasi.rat r
      JOIN koperasi.rat_keputusan rk
        ON rk.rat_id = r.id
      WHERE rk.id = $1
        AND r.company_id = $2
        AND r.status = 'berjalan'
        AND r.locked_at IS NULL
      LIMIT 1
      `,
      [body.rat_keputusan_id, user.company_id]
    );

    if (!rat[0]) {
      throw new BadRequestException(
        "RAT tidak aktif atau voting sudah dikunci"
      );
    }

    // cegah double vote
    const exists = await this.db.query(
      `
      SELECT 1
      FROM koperasi.rat_voting
      WHERE rat_keputusan_id = $1
        AND anggota_id = $2
      LIMIT 1
      `,
      [body.rat_keputusan_id, user.anggota_id]
    );

    if (exists.length > 0) {
      throw new ForbiddenException("Anda sudah melakukan voting");
    }

    // simpan suara
    await this.db.query(
      `
      INSERT INTO koperasi.rat_voting (
        rat_keputusan_id,
        anggota_id,
        company_id,
        rat_id,
        pilihan,
        created_by
      )
      VALUES ($1, $2, $3, $4, $5, $6)
      `,
      [
        body.rat_keputusan_id,
        user.anggota_id,
        user.company_id,
        rat[0].id,
        body.pilihan,
        user.id,
      ]
    );

    return { success: true };
  }

  /* =================================================
   * KUNCI VOTING (PENGURUS RAT – PER COMPANY)
   * ================================================= */
  async lockVoting(user: any) {
    if (!user.is_pengurus_rat) {
      throw new ForbiddenException(
        "Hanya pengurus RAT yang dapat mengunci voting"
      );
    }

    await this.db.query(
      `
      UPDATE koperasi.rat
      SET locked_at = now()
      WHERE company_id = $1
        AND status = 'berjalan'
        AND locked_at IS NULL
      `,
      [user.company_id]
    );

    return { locked: true };
  }
}