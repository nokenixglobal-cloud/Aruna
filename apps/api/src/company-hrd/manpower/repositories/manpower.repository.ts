//======================================================================
// apps\api\src\company-hrd\manpower\repositories\manpower.repository.ts
//======================================================================

import { Injectable } from '@nestjs/common';
import { DeleteObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Repository,
  DataSource,
  EntityManager,
} from 'typeorm';

import { Manpower } from '../entities/manpower.entity';
import { UpdateManpowerDto } from '../dto/update.manpower.dto';

@Injectable()
export class ManpowerRepository {

  constructor(
    @InjectRepository(Manpower)
    private readonly repo: Repository<Manpower>,

    private readonly dataSource: DataSource,
  ) {}

  /* ============================================================
     LIST
  ============================================================ */

  async list(
    companyId: string,
    unitId?: string,
  ) {

    const result =
      await this.dataSource.query(
        `
        SELECT

          mp.*,

          /*
           * Database:
           *   unit_usaha_id
           *
           * Frontend:
           *   unit_id
           */
          mp.unit_usaha_id AS unit_id,

          cj.name AS jabatan_name,

          CASE
            WHEN
              mp.penempatan_type = 'company'
              OR mp.unit_usaha_id IS NULL
            THEN c.company_name

            WHEN
              mp.penempatan_type = 'unit'
            THEN u.unit_name

            ELSE NULL
          END AS penempatan_name,

          EXISTS (
            SELECT 1
            FROM companies.company_mutasi m
            WHERE
              m.manpower_id = mp.id
              AND m.status = 'pending'
          ) AS has_pending_mutasi

        FROM companies.company_manpower mp

        LEFT JOIN companies.company_jabatan cj
          ON cj.id = mp.jabatan_id

        LEFT JOIN companies.company_units u
          ON u.unit_uuid = mp.unit_usaha_id

        LEFT JOIN companies.company c
          ON c.id = mp.company_id

        WHERE
          mp.company_id = $1

          AND (
            $2::uuid IS NULL

            OR (
              mp.penempatan_type = 'unit'
              AND mp.unit_usaha_id = $2
            )
          )

        ORDER BY
          mp.created_at DESC
        `,
        [
          companyId,
          unitId || null,
        ],
      );

    return result;
  }

  /* ============================================================
     DETAIL
  ============================================================ */

  async detail(
    companyId: string,
    id: string,
  ) {

    const result =
      await this.dataSource.query(
        `
        SELECT

          mp.*,

          /*
           * Alias untuk frontend.
           */
          mp.unit_usaha_id AS unit_id,

          COALESCE((
            SELECT json_agg(json_build_object(
              'id', d.id,
              'filename', d.filename,
              'mime', d.mime,
              'size', d.size,
              'created_at', d.created_at
            ) ORDER BY d.created_at ASC)
            FROM companies.company_manpower_documents d
            WHERE d.manpower_id = mp.id
              AND d.company_id = mp.company_id
          ), '[]'::json) AS documents,

          COALESCE((
            SELECT json_agg(history_row ORDER BY history_row.created_at DESC)
            FROM (
              SELECT
                ar.id,
                ar.status,
                requester.nama AS requested_by_name,
                requester.email AS requested_by_email,
                approver.nama AS approved_by_name,
                approver.email AS approved_by_email,
                last_step.note,
                ar.created_at,
                last_step.acted_at AS approved_at
              FROM companies.approval_requests ar
              INNER JOIN core.menus approval_menu
                ON approval_menu.id = ar.menu_id
               AND LOWER(TRIM(TRAILING '/' FROM COALESCE(approval_menu.route, ''))) LIKE '%/hr-payroll/manpower'
              LEFT JOIN core.users requester
                ON requester.id = ar.requester_id
              LEFT JOIN LATERAL (
                SELECT ars.approver_id, ars.note, ars.acted_at
                FROM companies.approval_request_steps ars
                WHERE ars.approval_request_id = ar.id
                  AND ars.approver_id IS NOT NULL
                ORDER BY ars.step_order DESC
                LIMIT 1
              ) last_step ON TRUE
              LEFT JOIN core.users approver
                ON approver.id = last_step.approver_id
              WHERE ar.company_id = mp.company_id
                AND ar.reference_id = mp.id
            ) history_row
          ), '[]'::json) AS approval_history,

          cj.name AS jabatan_name,

          CASE
            WHEN
              mp.penempatan_type = 'company'
              OR mp.unit_usaha_id IS NULL
            THEN c.company_name

            WHEN
              mp.penempatan_type = 'unit'
            THEN u.unit_name

            ELSE NULL
          END AS penempatan_name

        FROM companies.company_manpower mp

        LEFT JOIN companies.company_jabatan cj
          ON cj.id = mp.jabatan_id

        LEFT JOIN companies.company_units u
          ON u.unit_uuid = mp.unit_usaha_id

        LEFT JOIN companies.company c
          ON c.id = mp.company_id

        WHERE
          mp.company_id = $1
          AND mp.id = $2

        LIMIT 1
        `,
        [
          companyId,
          id,
        ],
      );

    return result[0] ?? null;
  }

  /* ============================================================
     EXISTS
  ============================================================ */

  async exists(
    companyId: string,
    id: string,
  ): Promise<boolean> {

    const count =
      await this.repo.count({
        where: {
          company_id: companyId,
          id,
        },
      });

    return count > 0;
  }

  /* ============================================================
     CREATE MANPOWER
     
     PENTING:
     
     Method ini HANYA membuat data manpower.
     
     TIDAK:
       - membuat core.users
       - membuat user_id
       - membuat role
       - membuat permission
     
     Status selalu:
       pending
     
     Akun dibuat nanti oleh Approval Engine handler.
  ============================================================ */

  async createManpower(
    companyId: string,
    dto: any,
    manager: EntityManager = this.repo.manager,
  ): Promise<Manpower> {

    const manpower =
      this.repo.create({

        company_id:
          companyId,

        created_by:
          dto.created_by,

        nama:
          dto.nama,

        email:
          dto.email,

        no_hp:
          dto.no_hp,

        alamat:
          dto.alamat,

        nik:
          dto.nik,

        npwp:
          dto.npwp,

        tempat_lahir:
          dto.tempat_lahir,

        tanggal_lahir:
          dto.tanggal_lahir
            ? new Date(
                dto.tanggal_lahir,
              )
            : undefined,

        pendidikan:
          dto.pendidikan,

        keahlian:
          dto.keahlian,

        pengalaman_tahun:
          dto.pengalaman_tahun,

        sertifikasi:
          dto.sertifikasi,

        nomor_sertifikat:
          dto.nomor_sertifikat,

        jabatan_id:
          dto.jabatan_id,

        unit_usaha_id:
          dto.unit_usaha_id ??
          null,

        penempatan_type:
          dto.penempatan_type ??
          'company',

        alasan_penempatan:
          dto.alasan_penempatan,

        /*
         * Tidak boleh langsung approved.
         */
        status:
          'pending',

        /*
         * Tidak ada user_id.
         *
         * TypeORM akan membiarkannya NULL.
         */
        user_id:
          undefined,
      });

    return manager.getRepository(Manpower).save(manpower);
  }

  /* ============================================================
     UPDATE
     
     Update data manpower saja.
     
     Tidak membuat akun.
     Tidak membuat role.
  ============================================================ */

  async update(
    companyId: string,
    id: string,
    dto: UpdateManpowerDto,
  ) {

    const manpower =
      await this.repo.findOne({
        where: {
          company_id:
            companyId,

          id,
        },
      });

    if (!manpower) {
      return null;
    }

    if (
      dto.nama !==
      undefined
    ) {
      manpower.nama =
        dto.nama;
    }

    if (
      dto.email !==
      undefined
    ) {
      manpower.email =
        dto.email;
    }

    if (
      dto.no_hp !==
      undefined
    ) {
      manpower.no_hp =
        dto.no_hp;
    }

    if (
      dto.alamat !==
      undefined
    ) {
      manpower.alamat =
        dto.alamat;
    }

    if (
      dto.nik !==
      undefined
    ) {
      manpower.nik =
        dto.nik;
    }

    if (
      dto.npwp !==
      undefined
    ) {
      manpower.npwp =
        dto.npwp;
    }

    if (
      dto.tempat_lahir !==
      undefined
    ) {
      manpower.tempat_lahir =
        dto.tempat_lahir;
    }

    if (
      dto.tanggal_lahir !==
      undefined
    ) {
      manpower.tanggal_lahir =
        dto.tanggal_lahir
          ? new Date(
              dto.tanggal_lahir,
            )
          : undefined;
    }

    if (
      dto.pendidikan !==
      undefined
    ) {
      manpower.pendidikan =
        dto.pendidikan;
    }

    if (
      dto.keahlian !==
      undefined
    ) {
      manpower.keahlian =
        dto.keahlian;
    }

    if (
      dto.pengalaman_tahun !==
      undefined
    ) {
      manpower.pengalaman_tahun =
        dto.pengalaman_tahun;
    }

    if (
      dto.sertifikasi !==
      undefined
    ) {
      manpower.sertifikasi =
        dto.sertifikasi;
    }

    if (
      dto.nomor_sertifikat !==
      undefined
    ) {
      manpower.nomor_sertifikat =
        dto.nomor_sertifikat;
    }

    /*
     * Placement.
     *
     * UpdateManpowerDto masih memakai unit_id
     * sebagai input frontend.
     */
    if (
      dto.unit_id !==
      undefined
    ) {

      const isCompany =
        dto.unit_id ===
        'COMPANY' ||
        !dto.unit_id;

      manpower.unit_usaha_id =
        isCompany
          ? null
          : dto.unit_id;

      manpower.penempatan_type =
        isCompany
          ? 'company'
          : 'unit';
    }

    if (
      dto.jabatan_id !==
      undefined
    ) {
      manpower.jabatan_id =
        dto.jabatan_id;
    }

    if (
      dto.alasan_penempatan !==
      undefined
    ) {
      manpower.alasan_penempatan =
        dto.alasan_penempatan;
    }

    /*
     * Jangan pernah mengubah status
     * menjadi approved dari method update.
     */
    manpower.updated_at =
      new Date();

    return this.repo.save(
      manpower,
    );
  }

  /* ============================================================
     DELETE
  ============================================================ */

  async remove(
    companyId: string,
    id: string,
  ) {
    const storedFiles = await this.dataSource.transaction(async (manager) => {
      const rows = await manager.query(
        `SELECT id, user_id FROM companies.company_manpower
         WHERE company_id = $1::uuid AND id = $2::uuid FOR UPDATE`,
        [companyId, id],
      );
      if (!rows.length) return null;
      const manpower = rows[0];

      if (manpower.user_id) {
        const activeSibling = await manager.query(
          `SELECT id FROM companies.company_manpower
           WHERE company_id = $1::uuid AND user_id = $2::uuid AND id <> $3::uuid
             AND status = 'approved' AND employment_status = 'active'
           LIMIT 1`,
          [companyId, manpower.user_id, id],
        );
        if (activeSibling.length) {
          throw new Error('Akun ini masih terhubung ke Manpower aktif lain. Hapus atau pindahkan relasi tersebut terlebih dahulu.');
        }
      }

      const teamRequests = await manager.query(
        `SELECT id FROM companies.company_team_access_requests
         WHERE company_id = $1::uuid AND manpower_id = $2::uuid`,
        [companyId, id],
      );
      const mutasiRows = await manager.query(
        `SELECT id FROM companies.company_mutasi
         WHERE company_id = $1::uuid AND manpower_id = $2::uuid`,
        [companyId, id],
      );
      const documents = await manager.query(
        `SELECT file_path FROM companies.company_manpower_documents
         WHERE company_id = $1::uuid AND manpower_id = $2::uuid`,
        [companyId, id],
      );

      await this.detachCompanyAccess(manager, companyId, manpower.user_id);

      await manager.query(
        `DELETE FROM companies.approvals
         WHERE company_id = $1::uuid AND (
           (entity_type = 'team_access' AND entity_id = ANY($2::uuid[]))
           OR (entity_type = 'company_mutasi' AND entity_id = ANY($3::uuid[]))
         )`,
        [companyId, teamRequests.map((row: any) => row.id), mutasiRows.map((row: any) => row.id)],
      );
      await manager.query(
        `DELETE FROM companies.company_team_access_requests
         WHERE company_id = $1::uuid AND manpower_id = $2::uuid`,
        [companyId, id],
      );
      await manager.query(
        `DELETE FROM companies.company_mutasi
         WHERE company_id = $1::uuid AND manpower_id = $2::uuid`,
        [companyId, id],
      );
      await manager.query(
        `DELETE FROM companies.company_manpower_documents
         WHERE company_id = $1::uuid AND manpower_id = $2::uuid`,
        [companyId, id],
      );
      await manager.query(
        `DELETE FROM companies.company_manpower
         WHERE company_id = $1::uuid AND id = $2::uuid`,
        [companyId, id],
      );

      return documents.map((document: any) => String(document.file_path ?? ''));
    });

    if (!storedFiles) return false;
    const s3Keys: string[] = [];
    await Promise.all(storedFiles.map(async (storedPath) => {
      if (!storedPath) return;
      const s3Prefix = `documents-manpower/${companyId}/${id}/`;
      if (storedPath.startsWith(s3Prefix)) {
        const filename = storedPath.slice(s3Prefix.length);
        if (filename && !filename.includes('/') && !filename.includes('..')) {
          s3Keys.push(storedPath);
        }
        return;
      }

      // Legacy local file paths are intentionally ignored. This workflow is
      // S3-only; no file read or fallback is performed from uploads/.
    }));

    if (s3Keys.length) {
      const region = process.env.AWS_REGION?.trim();
      const bucket = process.env.AWS_S3_BUCKET?.trim();
      if (!region || !bucket) {
        console.error('[MANPOWER DELETE] AWS_REGION/AWS_S3_BUCKET belum dikonfigurasi; file S3 tidak terhapus.');
      } else {
        const s3Client = new S3Client({ region });
        await Promise.all(s3Keys.map(async (key) => {
          try {
            await s3Client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
          } catch (error: any) {
            console.error('[MANPOWER DELETE] Gagal menghapus file S3:', error?.message);
          }
        }));
      }
    }
    return true;
  }

  async offboard(companyId: string, id: string, actorId: string) {
    return this.dataSource.transaction(async (manager) => {
      const rows = await manager.query(
        `SELECT id, user_id, status, employment_status
         FROM companies.company_manpower
         WHERE company_id = $1::uuid AND id = $2::uuid
         FOR UPDATE`,
        [companyId, id],
      );
      const manpower = rows[0];
      if (!manpower) return false;
      if (String(manpower.status).toLowerCase() !== 'approved') {
        throw new Error('Hanya Manpower yang sudah disetujui yang dapat dinonaktifkan.');
      }
      if (manpower.employment_status === 'inactive') {
        return { ok: true, already_inactive: true };
      }

      if (manpower.user_id) {
        const activeSibling = await manager.query(
          `SELECT id FROM companies.company_manpower
           WHERE company_id = $1::uuid AND user_id = $2::uuid AND id <> $3::uuid
             AND status = 'approved' AND employment_status = 'active'
           LIMIT 1`,
          [companyId, manpower.user_id, id],
        );
        if (activeSibling.length) {
          throw new Error('Akun ini masih terhubung ke Manpower aktif lain. Akses Company tidak dicabut.');
        }
      }

      const teamRequests = await manager.query(
        `UPDATE companies.company_team_access_requests
         SET status = 'rejected', reviewed_by = $3::uuid, reviewed_at = NOW(),
             review_note = 'Ditutup otomatis karena Manpower dinonaktifkan', updated_at = NOW()
         WHERE company_id = $1::uuid AND manpower_id = $2::uuid AND status = 'pending'
         RETURNING id`,
        [companyId, id, actorId],
      );
      if (teamRequests.length) {
        await manager.query(
          `UPDATE companies.approvals
           SET status = 'rejected', approved_by = $2::uuid, approved_at = NOW(),
               note = 'Ditutup otomatis karena Manpower dinonaktifkan'
           WHERE company_id = $1::uuid AND entity_type = 'team_access'
             AND entity_id = ANY($3::uuid[]) AND status = 'pending'`,
          [companyId, actorId, teamRequests.map((row: any) => row.id)],
        );
      }

      if (manpower.user_id) {
        await this.detachCompanyAccess(manager, companyId, manpower.user_id);
      }

      await manager.query(
        `UPDATE companies.company_manpower
         SET employment_status = 'inactive', tanggal_keluar = CURRENT_DATE, updated_at = NOW()
         WHERE company_id = $1::uuid AND id = $2::uuid`,
        [companyId, id],
      );
      return { ok: true, already_inactive: false };
    });
  }

  private async detachCompanyAccess(manager: any, companyId: string, userId?: string | null) {
    if (!userId) return;
    const userRows = await manager.query(
      `SELECT id, company_id FROM core.users WHERE id = $1::uuid FOR UPDATE`,
      [userId],
    );
    if (!userRows.length) return;
    const user = userRows[0];
    if (user.company_id && String(user.company_id) !== String(companyId)) {
      throw new Error('Akun Manpower terikat dengan Company lain; akses tidak diubah.');
    }

    const buyerRoles = await manager.query(
      `SELECT r.id FROM core.roles r
       INNER JOIN core.role_scopes rs ON rs.id = r.scope_id
       WHERE UPPER(TRIM(r.name)) = 'BUYER' AND UPPER(TRIM(rs.code)) = 'PUBLIC'
         AND r.is_active = true AND rs.is_active = true
       ORDER BY r.created_at ASC LIMIT 1`,
    );
    if (!buyerRoles.length) {
      throw new Error('Role BUYER scope PUBLIC tidak ditemukan; akses Manpower tidak dicabut.');
    }
    await manager.query(
      `INSERT INTO core.user_roles (user_id, role_id)
       VALUES ($1::uuid, $2::uuid) ON CONFLICT DO NOTHING`,
      [userId, buyerRoles[0].id],
    );

    await manager.query(
      `DELETE FROM core.user_roles ur
       WHERE ur.user_id = $1::uuid
         AND (
           ur.company_role_id IN (
             SELECT id FROM core.company_roles WHERE company_id = $2::uuid
           )
           OR ur.role_id IN (
             SELECT r.id FROM core.roles r
             INNER JOIN core.role_scopes rs ON rs.id = r.scope_id
             WHERE UPPER(TRIM(r.name)) = 'STAFF'
               AND UPPER(TRIM(rs.code)) = 'COMPANY'
           )
         )`,
      [userId, companyId],
    );
    await manager.query(`DELETE FROM core.user_permissions WHERE user_id = $1::uuid`, [userId]);
    await manager.query(`DELETE FROM core.user_unit_permissions WHERE user_id = $1::uuid AND company_id = $2::uuid`, [userId, companyId]);
    await manager.query(
      `UPDATE core.users
       SET company_id = NULL, role = 'buyer', updated_at = NOW()
       WHERE id = $1::uuid AND (company_id = $2::uuid OR company_id IS NULL)`,
      [userId, companyId],
    );
  }

  /* ============================================================
     FIND USER
     
     Dipakai untuk validasi password owner
     ketika menghapus manpower.
  ============================================================ */

  async findUserById(
    userId: string,
  ) {

    const result =
      await this.dataSource.query(
        `
        SELECT
          id,
          password_hash,
          role

        FROM core.users

        WHERE
          id = $1

        LIMIT 1
        `,
        [
          userId,
        ],
      );

    return result[0] ?? null;
  }
}
