//====================================================
// apps\api\src\company-hrd\absensi\absensi.service.ts
//====================================================

import {
  Injectable,
  Inject,
  BadRequestException,
  NotFoundException,
} from "@nestjs/common";

import { Pool } from "pg";

@Injectable()
export class AbsensiService {
  constructor(
    @Inject("PG_POOL")
    private readonly pool: Pool,
  ) {}

  private getAttendanceProof(body: any) {
    const latitude = Number(body?.latitude);
    const longitude = Number(body?.longitude);
    const foto_selfie = typeof body?.foto_selfie === 'string'
      ? body.foto_selfie.trim()
      : '';

    if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90 ||
        !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
      throw new BadRequestException('Lokasi wajib diambil sebelum absensi.');
    }

    if (!/^data:image\/(jpeg|jpg|png|webp);base64,/i.test(foto_selfie)) {
      throw new BadRequestException('Selfie wajib diambil sebelum absensi.');
    }

    return { latitude, longitude, foto_selfie };
  }

  private async hasApprovedLeave(client: any, companyId: string, manpowerId: string, date: string) {
    const result = await client.query(
      `
      SELECT er.id
      FROM companies.company_employee_requests er
      WHERE er.company_id = $1
        AND er.manpower_id = $2
        AND er.request_date = $3
        AND UPPER(er.request_type) IN ('IZIN', 'CUTI')
        AND er.deleted_at IS NULL
        AND LOWER(er.approval_status) = 'approved'
      LIMIT 1
      `,
      [companyId, manpowerId, date],
    );

    return result.rows.length > 0;
  }

  /* ===================================================== */
  /* CHECK IN */
  /* ===================================================== */
  async checkIn(user: any, body: any, req: any) {
    const client = await this.pool.connect();

    try {
      const { latitude, longitude, foto_selfie } = this.getAttendanceProof(body);
      const user_agent = body?.user_agent;
      const input_source = body.input_source === 'mobile' ? 'mobile' : 'web';

      const today = new Date().toISOString().split('T')[0];

      const manpower = await client.query(
        `
        SELECT id, company_id
        FROM companies.company_manpower
        WHERE user_id = $1
        AND is_active = true
        LIMIT 1
        `,
        [user.id],
      );

      if (!manpower.rows.length) {
        throw new BadRequestException('Manpower tidak ditemukan');
      }

      const { id: manpower_id, company_id } = manpower.rows[0];

      if (await this.hasApprovedLeave(client, company_id, manpower_id, today)) {
        throw new BadRequestException('Check In tidak dapat dilakukan karena pengajuan izin/cuti hari ini sudah disetujui.');
      }

      const existing = await client.query(
        `
        SELECT id
        FROM companies.company_absensi
        WHERE manpower_id = $1
        AND tanggal = $2
        AND deleted_at IS NULL
        `,
        [manpower_id, today],
      );

      if (existing.rows.length) {
        throw new BadRequestException('Sudah check-in hari ini');
      }

      const ip_address =
        req.headers['x-forwarded-for'] ||
        req.socket.remoteAddress ||
        null;

      await client.query(
        `
        INSERT INTO companies.company_absensi (
          company_id,
          manpower_id,
          tanggal,
          jam_masuk,
          status,
          latitude,
          longitude,
          ip_address,
          user_agent,
          foto_selfie,
          input_source,
          created_by
        )
        VALUES (
          $1, $2, $3, NOW(), 'hadir',
          $4, $5, $6, $7, $8, $9,
          $10
        )
        `,
        [
          company_id,
          manpower_id,
          today,
          latitude,
          longitude,
          ip_address,
          user_agent,
          foto_selfie,
          input_source,
          user.id,
        ],
      );

      return { message: 'Check-in berhasil' };
    } finally {
      client.release();
    }
  }

  /* ===================================================== */
  /* CHECK OUT */
  /* ===================================================== */
  async checkOut(user: any, body: any) {
    const client = await this.pool.connect();

    try {
      const { latitude, longitude, foto_selfie } = this.getAttendanceProof(body);
      const today = new Date().toISOString().split('T')[0];

      const manpower = await client.query(
        `
        SELECT id
        FROM companies.company_manpower
        WHERE user_id = $1
        AND is_active = true
        LIMIT 1
        `,
        [user.id],
      );

      if (!manpower.rows.length) {
        throw new BadRequestException('Manpower tidak ditemukan');
      }

      const manpower_id = manpower.rows[0].id;

      const absensi = await client.query(
        `
        SELECT *
        FROM companies.company_absensi
        WHERE manpower_id = $1
        AND tanggal = $2
        AND deleted_at IS NULL
        `,
        [manpower_id, today],
      );

      if (!absensi.rows.length) {
        throw new BadRequestException('Belum check-in');
      }

      if (absensi.rows[0].jam_pulang) {
        throw new BadRequestException('Sudah check-out');
      }

      const now = new Date();
      const batasLembur = new Date();
      batasLembur.setHours(17, 0, 0, 0);

      let lemburMenit = 0;

      if (now > batasLembur) {
        lemburMenit = Math.floor(
          (now.getTime() - batasLembur.getTime()) / 60000,
        );
      }

      await client.query(
        `
        UPDATE companies.company_absensi
        SET jam_pulang = NOW(),
            checkout_latitude = $1,
            checkout_longitude = $2,
            foto_selfie_checkout = $3,
            lembur_menit = $4,
            lembur_status = $5,
            updated_at = NOW(),
            updated_by = $6
        WHERE id = $7
        `,
        [
          latitude,
          longitude,
          foto_selfie,
          lemburMenit,
          lemburMenit > 0 ? 'pending' : 'none',
          user.id,
          absensi.rows[0].id,
        ],
      );

      return { message: 'Check-out berhasil' };
    } finally {
      client.release();
    }
  }

  /* ===================================================== */
  /* LIST BY DATE */
  /* ===================================================== */
  async findAllByDate(user: any, date?: string) {
    const client = await this.pool.connect();

    try {
      let targetDate: string;

      if (!date || date === 'undefined') {
        targetDate = new Date().toISOString().split('T')[0];
      } else {
        const parsed = Date.parse(date);
        if (isNaN(parsed)) {
          throw new BadRequestException('Format tanggal tidak valid');
        }
        targetDate = new Date(parsed).toISOString().split('T')[0];
      }

      const result = await client.query(
        `
        SELECT 
          a.*,
          m.nama,
          j.name AS jabatan_name,
          CASE
            WHEN m.penempatan_type = 'unit' AND m.unit_usaha_id IS NOT NULL
              THEN COALESCE(u.unit_name, 'Unit Usaha')
            ELSE 'Kantor Pusat'
          END AS penempatan_name
        FROM companies.company_absensi a
        JOIN companies.company_manpower m
          ON m.id = a.manpower_id
        LEFT JOIN companies.company_jabatan j
          ON j.id = m.jabatan_id
        LEFT JOIN companies.company_units u
          ON u.unit_uuid = m.unit_usaha_id
          AND u.company_id = m.company_id
        WHERE a.company_id = $1
        AND a.tanggal = $2
        AND a.deleted_at IS NULL
        ORDER BY a.jam_masuk ASC
        `,
        [user.company_id, targetDate],
      );

      return { data: result.rows };
    } finally {
      client.release();
    }
  }

  /** Return only the signed-in employee's rows for a date or date range. */
  async findMine(user: any, range: { date?: string; from?: string; to?: string } = {}) {
    const client = await this.pool.connect();

    try {
      const manpower = await client.query(
        `
        SELECT id
        FROM companies.company_manpower
        WHERE user_id = $1
          AND is_active = true
        ORDER BY updated_at DESC NULLS LAST
        LIMIT 1
        `,
        [user.id],
      );

      if (!manpower.rows.length) return { data: [] };

      const manpowerId = manpower.rows[0].id;
      const clauses = ['manpower_id = $1', 'deleted_at IS NULL'];
      const params: unknown[] = [manpowerId];

      if (range.date) {
        const parsed = Date.parse(range.date);
        if (Number.isNaN(parsed)) throw new BadRequestException('Format tanggal tidak valid');
        params.push(new Date(parsed).toISOString().slice(0, 10));
        clauses.push(`tanggal = $${params.length}`);
      } else if (range.from || range.to) {
        if (range.from) {
          const parsedFrom = Date.parse(range.from);
          if (Number.isNaN(parsedFrom)) throw new BadRequestException('Tanggal awal tidak valid');
          params.push(new Date(parsedFrom).toISOString().slice(0, 10));
          clauses.push(`tanggal >= $${params.length}`);
        }
        if (range.to) {
          const parsedTo = Date.parse(range.to);
          if (Number.isNaN(parsedTo)) throw new BadRequestException('Tanggal akhir tidak valid');
          params.push(new Date(parsedTo).toISOString().slice(0, 10));
          clauses.push(`tanggal <= $${params.length}`);
        }
      } else {
        params.push(new Date().toISOString().slice(0, 10));
        clauses.push(`tanggal = $${params.length}`);
      }

      const result = await client.query(
        `
        SELECT id, tanggal, jam_masuk, jam_pulang, status, keterangan,
               latitude, longitude, foto_selfie,
               checkout_latitude, checkout_longitude, foto_selfie_checkout,
               lembur_menit, lembur_status, created_at
        FROM companies.company_absensi
        WHERE ${clauses.join(' AND ')}
        ORDER BY tanggal DESC, jam_masuk DESC
        LIMIT 100
        `,
        params,
      );

      return { data: result.rows };
    } finally {
      client.release();
    }
  }

  /* ===================================================== */
  /* DETAIL */
  /* ===================================================== */
  async findOne(user: any, id: string) {
    const client = await this.pool.connect();

    try {
      const result = await client.query(
        `
        SELECT *
        FROM companies.company_absensi
        WHERE id = $1
        AND company_id = $2
        `,
        [id, user.company_id],
      );

      if (!result.rows.length) {
        throw new NotFoundException('Data tidak ditemukan');
      }

      return result.rows[0];
    } finally {
      client.release();
    }
  }

  /* ===================================================== */
  /* UPDATE MANUAL */
  /* ===================================================== */
  async updateManual(user: any, id: string, body: any) {
    const client = await this.pool.connect();

    try {
      await client.query(
        `
        UPDATE companies.company_absensi
        SET status = $1,
            keterangan = $2,
            updated_at = NOW(),
            updated_by = $3
        WHERE id = $4
        `,
        [body.status, body.keterangan, user.id, id],
      );

      return { message: 'Berhasil diperbarui' };
    } finally {
      client.release();
    }
  }

  /* ===================================================== */
  /* SOFT DELETE */
  /* ===================================================== */
  async softDelete(user: any, id: string) {
    const client = await this.pool.connect();

    try {
      await client.query(
        `
        UPDATE companies.company_absensi
        SET deleted_at = NOW(),
            updated_by = $1
        WHERE id = $2
        `,
        [user.id, id],
      );

      return { message: 'Berhasil dihapus' };
    } finally {
      client.release();
    }
  }
}
