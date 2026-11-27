//======================================================
// apps\api\src\company-hrd\struktur\struktur.service.ts
//======================================================

import {
  Injectable,
  BadRequestException,
  ForbiddenException,
  ConflictException,
} from "@nestjs/common";

import { InjectRepository } from "@nestjs/typeorm";
import { IsNull, Repository } from "typeorm";

import { CompanyStruktur } from "./entities/struktur.entity";
import { CreateStrukturDto } from "./dto/create-struktur.dto";

import { ApprovalEngineService } from "../../core/approval-engine/approval-engine.service";

import * as argon2 from "argon2";

@Injectable()
export class StrukturService {
  constructor(
    @InjectRepository(CompanyStruktur)
    private repo: Repository<CompanyStruktur>,

    private readonly approvalEngine: ApprovalEngineService,
  ) {}

  /* ================= LIST ================= */

  findAll(company_id: string) {
    return this.repo.query(
      `
      SELECT
        s.id,
        s.unit_id,
        c.company_name,
        c.company_type_kode AS company_type,
        u.unit_name AS unit_usaha,
        s.parent_id,

        j.id AS jabatan_id,
        j.name AS jabatan_name,
        j.description AS jabatan_description,

        engine_approval.status AS approval_status

      FROM companies.company_struktur s

      LEFT JOIN companies.company_jabatan j
        ON j.id = s.jabatan_id

      LEFT JOIN LATERAL (
        SELECT ar.status
        FROM companies.approval_requests ar
        INNER JOIN core.menus approval_menu ON approval_menu.id = ar.menu_id
        WHERE ar.company_id = s.company_id
          AND ar.reference_id = s.id
          AND LOWER(TRIM(TRAILING '/' FROM COALESCE(approval_menu.route, ''))) ~ '(^|/)hr-payroll/jabatan-struktur(/struktur)?$'
        ORDER BY ar.created_at DESC
        LIMIT 1
      ) engine_approval ON TRUE

      LEFT JOIN companies.company_units u
        ON u.unit_uuid = s.unit_id

      LEFT JOIN companies.company c
        ON c.id = s.company_id

      WHERE s.company_id = $1

      ORDER BY s.created_at ASC
      `,
      [company_id],
    ).then((rows) =>
      rows.map((r: any) => ({
        id: r.id,
        company_name: r.company_name,
        company_type: r.company_type,
        unit_id: r.unit_id,
        unit_usaha: r.unit_usaha,
        parent_id: r.parent_id,
        approval_status: r.approval_status,

        jabatan: {
          id: r.jabatan_id,
          name: r.jabatan_name,
          description: r.jabatan_description,
        },
      })),
    );
  }

  /* ================= CREATE ================= */

  async create(
    company_id: string,
    user_id: string,
    dto: CreateStrukturDto,
  ) {
    if (!user_id) {
      throw new BadRequestException("User pengaju tidak ditemukan.");
    }

    return this.repo.manager.transaction(async (manager) => {
      const repository = manager.getRepository(CompanyStruktur);
      const existing = await repository.findOne({
        where: {
          company_id,
          jabatan_id: dto.jabatan_id,
          unit_id: dto.unit_usaha_id
            ? dto.unit_usaha_id
            : IsNull(),
        },
      });

      if (existing) {
        throw new BadRequestException("Jabatan sudah ada di struktur ini");
      }

      const data = repository.create({
        company_id,
        jabatan_id: dto.jabatan_id,
        unit_id:
          dto.unit_usaha_id || null,
        parent_id:
          dto.parent_id || null,
        kode_posisi:
          dto.kode_posisi,
        is_active: false,
      });

      const saved = await repository.save(data);

      const menuRows = await manager.query(
        `SELECT id FROM core.menus
         WHERE is_active = TRUE
           AND (
             LOWER(TRIM(TRAILING '/' FROM COALESCE(route, ''))) ~ '(^|/)hr-payroll/jabatan-struktur$'
             OR LOWER(TRIM(COALESCE(key, ''))) IN ('jabatan-struktur', 'jabatan_struktur')
             OR LOWER(TRIM(COALESCE(label, ''))) = 'jabatan & struktur'
           )
         ORDER BY is_base_menu DESC, order_number ASC LIMIT 1`,
      );
      const menuId = menuRows?.[0]?.id;
      if (!menuId) {
        throw new ConflictException("Menu Jabatan & Struktur tidak ditemukan pada konfigurasi menu.");
      }

      const approvalContext = {
        company_id,
        menu_id: menuId,
        reference_id: saved.id,
        requester_id: user_id,
      };
      const approval = await this.approvalEngine.startApproval(approvalContext, undefined, manager);

      if (!approval.required) {
        await this.approvalEngine.processWithoutApproval(approvalContext, manager);
        return {
          ...saved,
          is_active: true,
          approval_status: "approved",
          approval_request_id: null,
          approval_current_step: null,
        };
      }
      if (!approval.request_id) {
        throw new ConflictException("Pengajuan approval Struktur belum dapat dibuat.");
      }

      return {
        ...saved,
        approval_status: approval.status.toLowerCase(),
        approval_request_id: approval.request_id,
        approval_current_step: approval.current_step ?? null,
      };
    });
  }

  async update(
    company_id: string,
    id: string,
    user_id: string,
    dto: CreateStrukturDto,
  ) {
    const rows = await this.repo.query(
      `SELECT ar.status
       FROM companies.approval_requests ar
       INNER JOIN core.menus approval_menu ON approval_menu.id = ar.menu_id
       WHERE ar.company_id = $1::uuid AND ar.reference_id = $2::uuid
         AND LOWER(TRIM(TRAILING '/' FROM COALESCE(approval_menu.route, ''))) ~ '(^|/)hr-payroll/jabatan-struktur(/struktur)?$'
       ORDER BY ar.created_at DESC LIMIT 1`,
      [company_id, id],
    );
    const latestStatus = String(rows?.[0]?.status ?? "").toLowerCase();

    if (["rejected", "draft"].includes(latestStatus)) {
      if (!user_id) throw new BadRequestException("User pengaju tidak ditemukan.");
      return this.repo.manager.transaction(async (manager) => {
        const repository = manager.getRepository(CompanyStruktur);
        const position = await repository.findOne({ where: { id, company_id } });
        if (!position) throw new BadRequestException("Posisi struktur tidak ditemukan.");
        position.jabatan_id = dto.jabatan_id;
        position.unit_id = dto.unit_usaha_id || null;
        position.parent_id = dto.parent_id || null;
        if (dto.kode_posisi !== undefined) {
          position.kode_posisi = dto.kode_posisi;
        }
        position.is_active = false;
        const saved = await repository.save(position);

        const menuRows = await manager.query(
          `SELECT id FROM core.menus
           WHERE is_active = TRUE
             AND (
               LOWER(TRIM(TRAILING '/' FROM COALESCE(route, ''))) ~ '(^|/)hr-payroll/jabatan-struktur$'
               OR LOWER(TRIM(COALESCE(key, ''))) IN ('jabatan-struktur', 'jabatan_struktur')
               OR LOWER(TRIM(COALESCE(label, ''))) = 'jabatan & struktur'
             )
           ORDER BY is_base_menu DESC, order_number ASC LIMIT 1`,
        );
        const menuId = menuRows?.[0]?.id;
        if (!menuId) throw new ConflictException("Menu Jabatan & Struktur tidak ditemukan pada konfigurasi menu.");
        const approvalContext = {
          company_id,
          menu_id: menuId,
          reference_id: id,
          requester_id: user_id,
        };
        const approval = await this.approvalEngine.startApproval(approvalContext, undefined, manager);
        if (!approval.required) {
          await this.approvalEngine.processWithoutApproval(approvalContext, manager);
          return { ...saved, is_active: true, approval_status: "approved", approval_request_id: null };
        }
        if (!approval.request_id) {
          throw new ConflictException("Pengajuan approval Struktur belum dapat dibuat.");
        }
        return { ...saved, approval_status: "pending", approval_request_id: approval.request_id };
      });
    }

    const position = await this.repo.findOne({ where: { id, company_id } });
    if (!position) throw new BadRequestException("Posisi struktur tidak ditemukan.");
    position.jabatan_id = dto.jabatan_id;
    position.unit_id = dto.unit_usaha_id || null;
    position.parent_id = dto.parent_id || null;
    if (dto.kode_posisi !== undefined) {
      position.kode_posisi = dto.kode_posisi;
    }
    return this.repo.save(position);
  }

  /* ================= DETAIL ================= */

  async detail(
    company_id: string,
    id: string,
  ) {
    const result =
      await this.repo.query(
        `
        SELECT
          s.id,
          s.parent_id,
          s.created_at,

          c.company_name,

          j.name AS jabatan_name,
          j.description AS jabatan_description,

          u.unit_name AS unit_usaha,

          engine_approval.status AS approval_status

        FROM companies.company_struktur s

        LEFT JOIN companies.company c
          ON c.id = s.company_id

        LEFT JOIN companies.company_jabatan j
          ON j.id = s.jabatan_id

        LEFT JOIN companies.company_units u
          ON u.unit_uuid = s.unit_id

        LEFT JOIN LATERAL (
          SELECT ar.status
          FROM companies.approval_requests ar
          INNER JOIN core.menus approval_menu ON approval_menu.id = ar.menu_id
          WHERE ar.company_id = s.company_id
            AND ar.reference_id = s.id
            AND LOWER(TRIM(TRAILING '/' FROM COALESCE(approval_menu.route, ''))) ~ '(^|/)hr-payroll/jabatan-struktur(/struktur)?$'
          ORDER BY ar.created_at DESC
          LIMIT 1
        ) engine_approval ON TRUE

        WHERE s.company_id = $1
          AND s.id = $2
        `,
        [
          company_id,
          id,
        ],
      );

    return result[0] || null;
  }

  /* ================= PENEMPATAN ================= */

  async findByJabatan(
    company_id: string,
    jabatan_id: string,
  ) {
    return this.repo.query(
      `
      SELECT
        s.id,
        s.jabatan_id,
        s.unit_id,
        u.unit_name

      FROM companies.company_struktur s

      LEFT JOIN companies.company_units u
        ON u.unit_uuid = s.unit_id

      WHERE s.company_id = $1
        AND s.jabatan_id = $2
        AND s.is_active = true
        AND (s.unit_id IS NULL OR u.is_active = TRUE)
      `,
      [
        company_id,
        jabatan_id,
      ],
    );
  }

  /* ================= REMOVE TANPA PASSWORD ================= */

  async remove(
    company_id: string,
    id: string,
  ) {
    await this.repo.update(
      {
        id,
        company_id,
      },
      {
        is_active: false,
      },
    );

    return {
      ok: true,
    };
  }

  /* ================= REMOVE WITH PASSWORD ================= */

  async removeWithPassword(
    company_id: string,
    id: string,
    password: string,
    user: any,
  ) {
    if (!password?.trim()) {
      throw new BadRequestException(
        "Password wajib diisi",
      );
    }

    if (user.role !== "owner") {
      throw new ForbiddenException(
        "Hanya owner yang boleh menghapus",
      );
    }

    const userData =
      await this.repo.manager.query(
        `
        SELECT password_hash
        FROM core.users
        WHERE id = $1
        LIMIT 1
        `,
        [user.id],
      );

    if (!userData[0]) {
      throw new ForbiddenException(
        "User tidak ditemukan",
      );
    }

    const valid =
      await argon2.verify(
        userData[0].password_hash,
        password,
      );

    if (!valid) {
      throw new ForbiddenException(
        "Password salah",
      );
    }

    await this.repo.update(
      {
        id,
        company_id,
      },
      {
        is_active: false,
      },
    );

    return {
      ok: true,
    };
  }
}
