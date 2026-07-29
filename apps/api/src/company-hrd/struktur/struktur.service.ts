//===============================================================
// D:\aruna\apps\api\src\company-hrd\struktur\struktur.service.ts
//===============================================================

import {
  Injectable,
  BadRequestException,
  ForbiddenException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { IsNull, Repository } from "typeorm";
import { CompanyStruktur } from "./entities/struktur.entity";
import { CreateStrukturDto } from "./dto/create-struktur.dto";
import { ApprovalService } from "../../approvals/approval.service";
import { ApprovalEntityType } from "../../approvals/dto/approve.dto";
import * as argon2 from "argon2";

@Injectable()
export class StrukturService {
  constructor(
    @InjectRepository(CompanyStruktur)
    private repo: Repository<CompanyStruktur>,
    private readonly approvalService: ApprovalService,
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
        s.level_posisi,

        j.id AS jabatan_id,
        j.name AS jabatan_name,
        j.level AS jabatan_level,

        a.status AS approval_status

      FROM companies.company_struktur s

      LEFT JOIN companies.company_jabatan j
        ON j.id = s.jabatan_id

      LEFT JOIN companies.approvals a
        ON a.entity_id = s.id
        AND a.entity_type = 'struktur_posisi'
        AND a.company_id = s.company_id

      LEFT JOIN companies.company_units u
        ON u.unit_uuid = s.unit_id

      LEFT JOIN companies.company c
        ON c.id = s.company_id

      WHERE s.company_id = $1
      ORDER BY j.level ASC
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
        level_posisi: r.level_posisi,
        approval_status: r.approval_status,
        jabatan: {
          id: r.jabatan_id,
          name: r.jabatan_name,
          level: r.jabatan_level,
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
    const existing = await this.repo.findOne({
      where: {
        company_id,
        jabatan_id: dto.jabatan_id,
        unit_id: dto.unit_usaha_id ? dto.unit_usaha_id : IsNull(),
      },
    });

    if (existing) {
      throw new BadRequestException(
        "Jabatan sudah ada di struktur ini",
      );
    }

    const jabatan = await this.repo.manager.query(
      `SELECT level FROM companies.company_jabatan WHERE id = $1`,
      [dto.jabatan_id],
    );

    const levelJabatan = jabatan?.[0]?.level ?? 1;

    const data = this.repo.create({
      company_id,
      jabatan_id: dto.jabatan_id,
      unit_id: dto.unit_usaha_id || null,
      parent_id: dto.parent_id || null,
      kode_posisi: dto.kode_posisi,
      level_posisi: levelJabatan,
      is_active: false,
    });

    const saved = await this.repo.save(data);

    await this.approvalService.request(
      company_id,
      user_id,
      {
        entity_type: ApprovalEntityType.STRUKTUR_POSISI,
        entity_id: saved.id,
      },
    );

    return saved;
  }

  /* ================= DETAIL ================= */

  async detail(company_id: string, id: string) {
    const result = await this.repo.query(
      `
      SELECT
        s.id,
        s.level_posisi,
        s.parent_id,
        s.created_at,
        c.company_name,
        j.name AS jabatan_name,
        u.unit_name AS unit_usaha,
        a.status AS approval_status
      FROM companies.company_struktur s
      LEFT JOIN companies.company c
        ON c.id = s.company_id
      LEFT JOIN companies.company_jabatan j
        ON j.id = s.jabatan_id
      LEFT JOIN companies.company_units u
        ON u.unit_uuid = s.unit_id
      LEFT JOIN companies.approvals a
        ON a.entity_id = s.id
        AND a.entity_type = 'struktur_posisi'
        AND a.company_id = s.company_id
      WHERE s.company_id = $1
        AND s.id = $2
      `,
      [company_id, id],
    );

    return result[0] || null;
  }

  /* ================= PENEMPATAN  ================= */  
  async findByJabatan(company_id: string, jabatan_id: string) {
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
      `,
      [company_id, jabatan_id],
    );
  }
    
  /* ================= REMOVE TANPA PASSWORD ================= */

  async remove(company_id: string, id: string) {
    await this.repo.update(
      { id, company_id },
      { is_active: false },
    );

    return { ok: true };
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

    const userData = await this.repo.manager.query(
      `
      SELECT password_hash
      FROM core.users
      WHERE id = $1
      LIMIT 1
      `,
      [user.id],
    );

    if (!userData[0]) {
      throw new ForbiddenException("User tidak ditemukan");
    }

    const valid = await argon2.verify(
      userData[0].password_hash,
      password,
    );

    if (!valid) {
      throw new ForbiddenException("Password salah");
    }

    await this.repo.update(
      { id, company_id },
      { is_active: false },
    );

    return { ok: true };
  }
}