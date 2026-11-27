//========================================================================
// apps/api/src/core/approval-engine/handlers/manpower-approval.handler.ts
//========================================================================
import {
  BadRequestException,
  Injectable,
} from '@nestjs/common';

import { EntityManager } from 'typeorm';
import { ApprovalRequest } from '../entities/approval-request.entity';
import {
  ApprovalBusinessHandler,
  ApprovalBusinessOutcome,
  ApprovalRequestDisplayContext,
} from './approval-business-handler';
import { PasswordLinkService } from '../../../system/auth/auth-user/password-link.service';

import * as argon2 from 'argon2';
import { randomUUID } from 'crypto';

@Injectable()
export class ManpowerApprovalHandler implements ApprovalBusinessHandler {
  constructor(private readonly passwordLinks: PasswordLinkService) {}

  supportsRoute(route: string): boolean {
    return route.endsWith('/hr-payroll/manpower');
  }

  getEntityType(): string {
    return 'company_manpower';
  }

  async getRequestTitle(
    manager: EntityManager,
    context: ApprovalRequestDisplayContext,
  ): Promise<string | null> {
    const rows = await manager.query(
      `SELECT nama FROM companies.company_manpower
       WHERE id = $1::uuid AND company_id = $2::uuid LIMIT 1`,
      [context.reference_id, context.company_id],
    );
    return String(rows?.[0]?.nama ?? '').trim() || null;
  }

  async getRequestDetails(
    manager: EntityManager,
    context: ApprovalRequestDisplayContext,
  ): Promise<Record<string, unknown> | null> {
    const rows = await manager.query(
      `SELECT
         mp.id,
         mp.nama,
         mp.email,
         mp.no_hp,
         mp.alamat,
         mp.nik,
         mp.npwp,
         mp.tempat_lahir,
         mp.tanggal_lahir,
         mp.pendidikan,
         mp.keahlian,
         mp.pengalaman_tahun,
         mp.sertifikasi,
         mp.nomor_sertifikat,
         mp.jabatan_id,
         mp.unit_usaha_id AS unit_id,
         mp.penempatan_type,
         mp.alasan_penempatan,
         mp.foto,
         mp.status,
         mp.employment_status,
         mp.created_at,
         mp.updated_at,
         jabatan.name AS jabatan_name,
         CASE
           WHEN mp.penempatan_type = 'unit' THEN unit.unit_name
           ELSE company.company_name
         END AS penempatan_name,
         COALESCE((
           SELECT json_agg(json_build_object(
             'id', document.id,
             'filename', document.filename,
             'mime', document.mime,
             'size', document.size,
             'created_at', document.created_at
           ) ORDER BY document.created_at ASC)
           FROM companies.company_manpower_documents document
           WHERE document.manpower_id = mp.id
             AND document.company_id = mp.company_id
         ), '[]'::json) AS documents
       FROM companies.company_manpower mp
       LEFT JOIN companies.company_jabatan jabatan
         ON jabatan.id = mp.jabatan_id
        AND jabatan.company_id = mp.company_id
       LEFT JOIN companies.company_units unit
         ON unit.unit_uuid = mp.unit_usaha_id
        AND unit.company_id = mp.company_id
       LEFT JOIN companies.company company
         ON company.id = mp.company_id
       WHERE mp.id = $1::uuid
         AND mp.company_id = $2::uuid
       LIMIT 1`,
      [context.reference_id, context.company_id],
    );

    return rows?.[0] ?? null;
  }

  async afterCommit(result: any): Promise<Record<string, unknown>> {
    if (!result?.password_setup_required || !result?.user_id) {
      return { password_setup_notification: null };
    }

    try {
      const delivery = await this.passwordLinks.createAndSend(
        String(result.user_id),
        String(result.email ?? ''),
        String(result.nama ?? 'Karyawan'),
        'first_login',
      );
      return {
        password_setup_notification: {
          sent: delivery.delivered,
          ...('developmentLink' in delivery
            ? { developmentLink: delivery.developmentLink }
            : {}),
        },
      };
    } catch (error) {
      console.error('[MANPOWER PASSWORD SETUP EMAIL]', error);
      return {
        password_setup_notification: {
          sent: false,
          error: 'Email tautan password gagal dikirim. Karyawan dapat meminta tautan melalui fitur lupa password.',
        },
      };
    }
  }

  async process(
    manager: EntityManager,
    request: ApprovalRequest,
    outcome: ApprovalBusinessOutcome,
  ) {
    const client = {
      query: async (sql: string, values?: any[]) => ({
        rows: await manager.query(sql, values),
      }),
    };

    if (outcome === 'approved') {
      return this.approve(client, request.reference_id, request.company_id);
    }

    return this.reject(client, request.reference_id, request.company_id);
  }

  // =====================================================
  // APPROVE MANPOWER
  //
  // Alur:
  //
  // 1. Lock manpower
  // 2. Validasi status pending
  // 3. Approve manpower
  // 4. Buat / aktifkan core.users
  // 5. Hubungkan company_manpower.user_id
  //
  // CATATAN:
  // - Akun TIDAK dibuat saat create manpower.
  // - Akun baru dibuat hanya ketika approval berhasil.
  // - Akun PUBLIC yang belum terikat dapat dipakai ulang.
  // - Akun yang sudah terikat ke Company atau Tenant ditolak.
  // - Role global BUYER/PUBLIC dan STAFF/COMPANY dipertahankan/dipasang.
  // - Company Role jabatan dipasang otomatis saat manpower disetujui.
  // - Izin menu tambahan diajukan lewat Team Access dan menunggu approval.
  // =====================================================

  async approve(
    client: { query: (sql: string, values?: any[]) => Promise<{ rows: any[] }> },
    entityId: string,
    companyId: string,
  ) {

    if (!companyId) {
      throw new BadRequestException(
        'Company ID tidak ditemukan',
      );
    }

    // ===================================================
    // 1. LOCK MANPOWER
    // ===================================================

    const manpowerRes =
      await client.query(
        `
        SELECT
          id,
          company_id,
          nama,
          email,
          no_hp,
          user_id,
          jabatan_id,
          unit_usaha_id,
          penempatan_type,
          status,
          updated_at

        FROM companies.company_manpower

        WHERE
          id = $1
          AND company_id = $2

        FOR UPDATE
        `,
        [
          entityId,
          companyId,
        ],
      );

    const manpower =
      manpowerRes.rows[0];

    if (!manpower) {
      throw new BadRequestException(
        'Data manpower tidak ditemukan',
      );
    }

    // ===================================================
    // 2. VALIDASI COMPANY
    // ===================================================

    if (
      String(manpower.company_id) !==
      String(companyId)
    ) {
      throw new BadRequestException(
        'Data manpower bukan milik company ini',
      );
    }

    // ===================================================
    // 3. VALIDASI STATUS
    // ===================================================

    const currentStatus =
      String(
        manpower.status ?? '',
      )
        .trim()
        .toLowerCase();

    if (
      ![
        'pending',
        'draft',
        'waiting_approval',
      ].includes(
        currentStatus,
      )
    ) {
      throw new BadRequestException(
        `Manpower tidak dapat diapprove. Status: ${manpower.status}`,
      );
    }

    // ===================================================
    // 4. VALIDASI PLACEMENT
    // ===================================================

    const placementType =
      String(
        manpower.penempatan_type ?? '',
      )
        .trim()
        .toLowerCase();

    if (
      placementType !== 'company' &&
      placementType !== 'unit'
    ) {
      throw new BadRequestException(
        'Placement manpower tidak valid',
      );
    }

    let unitUuid:
      | string
      | null =
      null;

    if (
      placementType === 'unit'
    ) {

      if (
        !manpower.unit_usaha_id
      ) {
        throw new BadRequestException(
          'Unit manpower tidak valid',
        );
      }

      const unitRes =
        await client.query(
          `
          SELECT
            unit_uuid

          FROM companies.company_units

          WHERE
            unit_uuid = $1
            AND company_id = $2

          LIMIT 1
          `,
          [
            manpower.unit_usaha_id,
            companyId,
          ],
        );

      if (!unitRes.rows.length) {
        throw new BadRequestException(
          'Unit manpower tidak termasuk Company',
        );
      }

      unitUuid =
        String(
          unitRes.rows[0].unit_uuid,
        );
    }

    // ===================================================
    // 5. APPROVE MANPOWER
    //
    // Manpower menjadi approved sebelum akun dibuat.
    // Semua perubahan tetap berada di transaction Approval Engine.
    // Jika pembuatan akun gagal, transaction akan rollback.
    // ===================================================

    const updateManpowerRes =
      await client.query(
        `
        UPDATE companies.company_manpower

        SET
          status = 'approved',
          updated_at = NOW()

        WHERE
          id = $1
          AND company_id = $2

        RETURNING
          id,
          company_id,
          nama,
          email,
          no_hp,
          user_id,
          jabatan_id,
          unit_usaha_id,
          penempatan_type,
          status,
          updated_at
        `,
        [
          entityId,
          companyId,
        ],
      );

    const updatedManpower =
      updateManpowerRes.rows[0];

    if (!updatedManpower) {
      throw new BadRequestException(
        'Manpower gagal diperbarui menjadi approved',
      );
    }

    // ===================================================
    // 6. RESOLVE USER ACCOUNT
    //
    // Pakai akun PUBLIC yang sudah terdaftar jika email cocok.
    // Akun yang sudah terikat ke Company atau Tenant tidak boleh
    // dipakai sebagai akun Employee.
    // ===================================================

    const linkedUserId = manpower.user_id
      ? String(manpower.user_id)
      : null;
    const email = String(manpower.email ?? '').trim().toLowerCase();

    if (!email) {
      throw new BadRequestException(
        'Email Manpower wajib diisi untuk menghubungkan akun',
      );
    }

    const existingUserRes = await client.query(
      `
      SELECT
        u.id,
        u.email,
        u.company_id,
        u.tenant_id,
        u.first_login,
        EXISTS (
          SELECT 1
          FROM core.user_roles ur
          LEFT JOIN core.roles r
            ON r.id = ur.role_id
          LEFT JOIN core.role_scopes rs
            ON rs.id = r.scope_id
          WHERE ur.user_id = u.id
            AND (
              ur.tenant_id IS NOT NULL
              OR ur.company_role_id IS NOT NULL
              OR UPPER(TRIM(COALESCE(rs.code, ''))) IN ('COMPANY', 'TENANT')
            )
        ) AS has_scoped_membership
      FROM core.users u
      WHERE
        ($1::uuid IS NOT NULL AND u.id = $1::uuid)
        OR (
          $1::uuid IS NULL
          AND LOWER(BTRIM(u.email)) = $2
        )
      ORDER BY u.created_at ASC NULLS LAST
      LIMIT 1
      FOR UPDATE OF u
      `,
      [linkedUserId, email],
    );

    const existingUser = existingUserRes.rows[0] ?? null;

    if (
      existingUser &&
      (
        existingUser.company_id ||
        existingUser.tenant_id ||
        existingUser.has_scoped_membership
      )
    ) {
      throw new BadRequestException(
        'Akun dengan email ini sudah terikat ke Company atau Tenant dan tidak dapat dijadikan akun Employee',
      );
    }

    let userId: string;
    let accountCreated = false;
    let passwordSetupRequired = false;
    let accountEmail = email;

    if (existingUser) {
      userId = String(existingUser.id);
      accountEmail = String(existingUser.email ?? email);
      passwordSetupRequired = Boolean(existingUser.first_login);

      // Pertahankan password_hash, first_login, dan seluruh role lama.
      // Hanya kaitkan akun PUBLIC ini ke Company setelah lolos validasi.
      await client.query(
        `
        UPDATE core.users
        SET
          company_id = $1,
          status_aktif = 1,
          is_approved = true,
          role = 'staff',
          updated_at = NOW()
        WHERE id = $2
        `,
        [companyId, userId],
      );
    } else {
      const initialPassword = randomUUID();
      const passwordHash = await argon2.hash(initialPassword);
      const userRes = await client.query(
        `
        INSERT INTO core.users
        (
          id,
          nama,
          email,
          password_hash,
          no_hp,
          status_aktif,
          first_login,
          is_approved,
          status_setup,
          role,
          approved_by,
          company_id
        )
        VALUES ($1, $2, $3, $4, $5, 1, true, true, 'pending', 'staff', NULL, $6)
        RETURNING id, email
        `,
        [
          randomUUID(),
          manpower.nama,
          email,
          passwordHash,
          manpower.no_hp ?? null,
          companyId,
        ],
      );

      userId = String(userRes.rows[0].id);
      accountEmail = String(userRes.rows[0].email ?? email);
      accountCreated = true;
      passwordSetupRequired = true;
    }

    await client.query(
      `
      UPDATE companies.company_manpower
      SET user_id = $1, updated_at = NOW()
      WHERE id = $2 AND company_id = $3
      `,
      [userId, manpower.id, companyId],
    );

    // ===================================================
    // 7. GLOBAL ROLE CATALOG: STAFF / COMPANY + BUYER / PUBLIC
    //
    // Role global employee dan marketplace dipasang di user_roles.
    // Company binding berada di core.users.company_id.
    // ===================================================

    const staffRoleRes =
      await client.query(
        `
        SELECT r.id, r.name, r.scope_id
        FROM core.roles r
        INNER JOIN core.role_scopes rs
          ON rs.id = r.scope_id
        WHERE UPPER(TRIM(r.name)) = 'STAFF'
          AND r.is_active = true
          AND rs.code = 'COMPANY'
          AND rs.is_active = true
        ORDER BY r.created_at ASC
        LIMIT 1
        `,
      );

    if (!staffRoleRes.rows.length) {
      throw new BadRequestException(
        'Role STAFF aktif dengan scope COMPANY tidak ditemukan di core.roles',
      );
    }

    const staffRole = staffRoleRes.rows[0];

    const buyerRoleRes = await client.query(
      `
      SELECT r.id
      FROM core.roles r
      INNER JOIN core.role_scopes rs
        ON rs.id = r.scope_id
      WHERE UPPER(TRIM(r.name)) = 'BUYER'
        AND UPPER(TRIM(rs.code)) = 'PUBLIC'
        AND r.is_active = true
        AND rs.is_active = true
      ORDER BY r.created_at ASC
      LIMIT 1
      `,
    );

    if (!buyerRoleRes.rows.length) {
      throw new BadRequestException(
        'Role BUYER aktif dengan scope PUBLIC tidak ditemukan di core.roles',
      );
    }

    const buyerRole = buyerRoleRes.rows[0];

    // =================================================
    // 8. TAMBAHKAN ROLE PUBLIC BUYER DAN COMPANY STAFF
    // Role lama tetap dipertahankan; konflik duplikat diabaikan.
    // =================================================
    await client.query(
      `
      INSERT INTO core.user_roles
      (
        user_id,
        role_id
      )
      VALUES ($1, $2)
      ON CONFLICT DO NOTHING
      `,
      [userId, buyerRole.id],
    );

    await client.query(
      `
      INSERT INTO core.user_roles
      (
        user_id,
        role_id,
        unit_uuid
      )
      VALUES ($1, $2, $3)
      ON CONFLICT DO NOTHING
      `,
      [userId, staffRole.id, unitUuid],
    );

    // =================================================
    // 9. PASANG COMPANY ROLE BERDASARKAN JABATAN
    //
    // Role jabatan dibuat saat jabatan disetujui. Pastikan
    // tersedia juga untuk data jabatan lama, lalu tautkan ke
    // akun tanpa menghapus role global STAFF/BUYER.
    // =================================================
    const companyRoleRes = await client.query(
      `
      INSERT INTO core.company_roles (
        company_id,
        jabatan_id,
        name,
        description,
        scope_id,
        is_active
      )
      SELECT
        $1::uuid,
        cj.id,
        cj.name,
        CONCAT('Role untuk jabatan ', cj.name),
        rs.id,
        true
      FROM companies.company_jabatan cj
      INNER JOIN core.role_scopes rs
        ON UPPER(TRIM(rs.code)) = 'COMPANY'
       AND rs.is_active = true
      WHERE cj.id = $2::uuid
        AND cj.company_id = $1::uuid
      ON CONFLICT (company_id, jabatan_id) WHERE jabatan_id IS NOT NULL
      DO UPDATE SET
        name = EXCLUDED.name,
        is_active = true,
        scope_id = EXCLUDED.scope_id,
        updated_at = NOW()
      RETURNING id
      `,
      [companyId, manpower.jabatan_id],
    );

    if (!companyRoleRes.rows[0]?.id) {
      throw new BadRequestException(
        'Role Company untuk jabatan manpower tidak ditemukan',
      );
    }

    await client.query(
      `
      INSERT INTO core.user_roles (
        user_id,
        company_role_id,
        tenant_id,
        unit_uuid
      )
      VALUES ($1::uuid, $2::uuid, NULL, $3::uuid)
      ON CONFLICT DO NOTHING
      `,
      [userId, companyRoleRes.rows[0].id, unitUuid],
    );

    // ===================================================
    // 10. RETURN
    // ===================================================

    return {
      id:
        String(
          updatedManpower.id,
        ),

      company_id:
        String(
          updatedManpower.company_id,
        ),

      nama:
        updatedManpower.nama,

      status:
        'approved',

      user_id:
        userId,

      email:
        accountEmail,

      placement_type:
        placementType,

      unit_uuid:
        unitUuid,

      account_created:
        accountCreated,

      password_setup_required:
        passwordSetupRequired,

      message:
        'Manpower berhasil disetujui dengan role BUYER/PUBLIC, STAFF/COMPANY, dan role jabatan Company',
    };
  }

  // =====================================================
  // REJECT MANPOWER
  //
  // TIDAK membuat user.
  // TIDAK menyentuh core.users.
  // =====================================================

  async reject(
    client: { query: (sql: string, values?: any[]) => Promise<{ rows: any[] }> },
    entityId: string,
    companyId: string,
  ) {

    if (!companyId) {
      throw new BadRequestException(
        'Company ID tidak ditemukan',
      );
    }

    // ===================================================
    // 1. LOCK MANPOWER
    // ===================================================

    const manpowerRes =
      await client.query(
        `
        SELECT
          id,
          company_id,
          nama,
          status,
          user_id,
          updated_at

        FROM companies.company_manpower

        WHERE
          id = $1
          AND company_id = $2

        FOR UPDATE
        `,
        [
          entityId,
          companyId,
        ],
      );

    const manpower =
      manpowerRes.rows[0];

    if (!manpower) {
      throw new BadRequestException(
        'Data manpower tidak ditemukan',
      );
    }

    // ===================================================
    // 2. VALIDASI COMPANY
    // ===================================================

    if (
      String(manpower.company_id) !==
      String(companyId)
    ) {
      throw new BadRequestException(
        'Data manpower bukan milik company ini',
      );
    }

    // ===================================================
    // 3. VALIDASI STATUS
    // ===================================================

    const currentStatus =
      String(
        manpower.status ?? '',
      )
        .trim()
        .toLowerCase();

    if (
      ![
        'pending',
        'draft',
        'waiting_approval',
      ].includes(
        currentStatus,
      )
    ) {
      throw new BadRequestException(
        `Manpower tidak dapat ditolak. Status: ${manpower.status}`,
      );
    }

    // ===================================================
    // 4. REJECT MANPOWER
    // ===================================================

    const updateRes =
      await client.query(
        `
        UPDATE companies.company_manpower

        SET
          status = 'rejected',
          updated_at = NOW()

        WHERE
          id = $1
          AND company_id = $2

        RETURNING
          id,
          company_id,
          nama,
          status,
          updated_at
        `,
        [
          entityId,
          companyId,
        ],
      );

    const updated =
      updateRes.rows[0];

    if (!updated) {
      throw new BadRequestException(
        'Manpower gagal diperbarui menjadi rejected',
      );
    }

    // ===================================================
    // CATATAN
    //
    // Tidak ada INSERT ke core.users.
    //
    // Jika user_id ternyata sudah ada dari proses lama,
    // kita tidak menghapus user di sini karena user bisa
    // memiliki hubungan lain.
    // ===================================================

    return updated;
  }
}
