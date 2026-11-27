//====================================================================
// apps\api\src\company-hrd\jabatan\repositories\jabatan.repository.ts
//====================================================================

import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { Jabatan } from "../entities/jabatan.entity";
import { CreateJabatanDto } from "../dto/create-jabatan.dto";
import { UpdateJabatanDto } from "../dto/update-jabatan.dto";

@Injectable()
export class JabatanRepository {
  constructor(
    @InjectRepository(Jabatan)
    private readonly repo: Repository<Jabatan>,
  ) {}

  // ================= LIST =================

  async list(companyId: string) {
    return this.repo.manager.query(
      `
      SELECT
        cj.id,
        cj.name,
        cj.description,
        cj.is_active,
        COALESCE(
          (
            SELECT json_agg(
              json_build_object(
                'id', jt.id,
                'description', jt.description,
                'sort_order', jt.sort_order
              )
              ORDER BY jt.sort_order ASC, jt.created_at ASC
            )
            FROM companies.company_jabatan_tugas jt
            WHERE jt.jabatan_id = cj.id
          ),
          '[]'::json
        ) AS tugas_utama,
        COALESCE(
          (
            SELECT json_agg(
              json_build_object(
                'id', tj.id,
                'description', tj.description,
                'sort_order', tj.sort_order
              )
              ORDER BY tj.sort_order ASC, tj.created_at ASC
            )
            FROM companies.company_jabatan_tanggung_jawab tj
            WHERE tj.jabatan_id = cj.id
          ),
          '[]'::json
        ) AS tanggung_jawab,
        COALESCE(engine_approval.status, cj.status, 'draft') AS approval_status
      FROM companies.company_jabatan cj
      LEFT JOIN LATERAL (
        SELECT ar.status
        FROM companies.approval_requests ar
        INNER JOIN core.menus approval_menu ON approval_menu.id = ar.menu_id
        WHERE ar.company_id = cj.company_id
          AND ar.reference_id = cj.id
          AND LOWER(TRIM(TRAILING '/' FROM COALESCE(approval_menu.route, ''))) ~ '(^|/)hr-payroll/jabatan-struktur(/jabatan)?$'
        ORDER BY ar.created_at DESC
        LIMIT 1
      ) engine_approval ON TRUE
      WHERE cj.company_id = $1
      ORDER BY cj.created_at ASC
      `,
      [companyId],
    );
  }

  // ================= DETAIL =================

  async detail(companyId: string, id: string) {
    const result = await this.repo.manager.query(
      `
      SELECT
        cj.id,
        cj.name,
        cj.description,
        cj.is_active,
        COALESCE(
          (
            SELECT json_agg(
              json_build_object(
                'id', jt.id,
                'description', jt.description,
                'sort_order', jt.sort_order
              )
              ORDER BY jt.sort_order ASC, jt.created_at ASC
            )
            FROM companies.company_jabatan_tugas jt
            WHERE jt.jabatan_id = cj.id
          ),
          '[]'::json
        ) AS tugas_utama,
        COALESCE(
          (
            SELECT json_agg(
              json_build_object(
                'id', tj.id,
                'description', tj.description,
                'sort_order', tj.sort_order
              )
              ORDER BY tj.sort_order ASC, tj.created_at ASC
            )
            FROM companies.company_jabatan_tanggung_jawab tj
            WHERE tj.jabatan_id = cj.id
          ),
          '[]'::json
        ) AS tanggung_jawab,
        COALESCE(engine_approval.status, cj.status, 'draft') AS approval_status
      FROM companies.company_jabatan cj
      LEFT JOIN LATERAL (
        SELECT ar.status
        FROM companies.approval_requests ar
        INNER JOIN core.menus approval_menu ON approval_menu.id = ar.menu_id
        WHERE ar.company_id = cj.company_id
          AND ar.reference_id = cj.id
          AND LOWER(TRIM(TRAILING '/' FROM COALESCE(approval_menu.route, ''))) ~ '(^|/)hr-payroll/jabatan-struktur(/jabatan)?$'
        ORDER BY ar.created_at DESC
        LIMIT 1
      ) engine_approval ON TRUE
      WHERE cj.id = $1
        AND cj.company_id = $2
      LIMIT 1
      `,
      [id, companyId],
    );

    return result[0] || null;
  }

  // ================= CREATE =================

  async create(
    companyId: string,
    dto: CreateJabatanDto,
  ) {
    const jabatan = this.repo.create({
      company_id: companyId,
      name: dto.name,
      description: dto.description,
      is_active: false,
    });

    return await this.repo.save(jabatan);
  }

  // ================= UPDATE =================

  async update(
    companyId: string,
    id: string,
    dto: UpdateJabatanDto,
  ) {
    const jabatan = await this.repo.findOne({
      where: {
        id,
        company_id: companyId,
      },
    });

    if (!jabatan) return null;

    if (dto.name !== undefined) {
      jabatan.name = dto.name;
    }

    if (dto.description !== undefined) {
      jabatan.description = dto.description;
    }

    return await this.repo.save(jabatan);
  }

  // ================= CHECK USED =================

  async isUsed(id: string): Promise<boolean> {
    const result = await this.repo.manager.query(
      `
      SELECT 1
      FROM companies.company_manpower
      WHERE jabatan_id = $1
      LIMIT 1
      `,
      [id],
    );

    return result.length > 0;
  }

  // ================= REMOVE =================

  async remove(
    companyId: string,
    id: string,
  ) {
    await this.repo.delete({
      id,
      company_id: companyId,
    });
  }

  // ================= REMOVE WITH PASSWORD =================

  async removeWithPassword(
    companyId: string,
    id: string,
    password: string,
    user: any,
  ) {
    if (!password) {
      throw new Error("Password wajib diisi");
    }

    if (user.role !== "owner") {
      throw new Error(
        "Hanya owner yang boleh menghapus",
      );
    }

    const userData =
      await this.repo.manager.query(
        `
        SELECT id, password_hash
        FROM core.users
        WHERE id = $1
        LIMIT 1
        `,
        [user.id],
      );

    if (!userData[0]) {
      throw new Error(
        "User tidak ditemukan",
      );
    }

    return {
      userPasswordHash:
        userData[0].password_hash,
    };
  }

  // ================= FIND USER =================

  async findUserById(userId: string) {
    const result =
      await this.repo.manager.query(
        `
        SELECT id, password_hash, role
        FROM core.users
        WHERE id = $1
        LIMIT 1
        `,
        [userId],
      );

    return result[0] ?? null;
  }
}
