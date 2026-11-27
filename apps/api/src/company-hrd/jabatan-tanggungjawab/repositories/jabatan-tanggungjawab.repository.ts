//=======================================================================================
// apps\api\src\company-hrd\jabatan-tanggungjawab\repositories\jabatan-tanggungjawab.repository.ts
//=======================================================================================

import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { JabatanTanggungjawab } from "../entities/jabatan-tanggungjawab.entity";
import { CreateJabatanTanggungjawabDto } from "../dto/create-jabatan-tanggungjawab.dto";
import { UpdateJabatanTanggungjawabDto } from "../dto/update-jabatan-tanggungjawab.dto";

@Injectable()
export class JabatanTanggungjawabRepository {
  constructor(
    @InjectRepository(JabatanTanggungjawab)
    private readonly repo: Repository<JabatanTanggungjawab>,
  ) {}

  // ================= FIND JABATAN =================

  async findJabatan(
    companyId: string,
    jabatanId: string,
  ) {
    const result = await this.repo.manager.query(
      `
      SELECT id
      FROM companies.company_jabatan
      WHERE id = $1
        AND company_id = $2
      LIMIT 1
      `,
      [jabatanId, companyId],
    );

    return result[0] ?? null;
  }

  // ================= LIST =================

  async list(
    companyId: string,
    jabatanId: string,
  ) {
    return this.repo.manager.query(
      `
      SELECT
        jt.id,
        jt.jabatan_id,
        jt.description,
        jt.sort_order,
        jt.created_at,
        jt.updated_at
      FROM companies.company_jabatan_tanggung_jawab jt
      INNER JOIN companies.company_jabatan cj
        ON cj.id = jt.jabatan_id
      WHERE jt.jabatan_id = $1
        AND cj.company_id = $2
      ORDER BY jt.sort_order ASC, jt.created_at ASC
      `,
      [jabatanId, companyId],
    );
  }

  // ================= DETAIL =================

  async detail(
    companyId: string,
    jabatanId: string,
    id: string,
  ) {
    const result = await this.repo.manager.query(
      `
      SELECT
        jt.id,
        jt.jabatan_id,
        jt.description,
        jt.sort_order,
        jt.created_at,
        jt.updated_at
      FROM companies.company_jabatan_tanggung_jawab jt
      INNER JOIN companies.company_jabatan cj
        ON cj.id = jt.jabatan_id
      WHERE jt.id = $1
        AND jt.jabatan_id = $2
        AND cj.company_id = $3
      LIMIT 1
      `,
      [id, jabatanId, companyId],
    );

    return result[0] ?? null;
  }

  // ================= COUNT =================

  async count(
    companyId: string,
    jabatanId: string,
  ): Promise<number> {
    const result = await this.repo.manager.query(
      `
      SELECT COUNT(*)::int AS total
      FROM companies.company_jabatan_tanggung_jawab jt
      INNER JOIN companies.company_jabatan cj
        ON cj.id = jt.jabatan_id
      WHERE jt.jabatan_id = $1
        AND cj.company_id = $2
      `,
      [jabatanId, companyId],
    );

    return result[0]?.total ?? 0;
  }

  // ================= CREATE =================

  async create(
    jabatanId: string,
    dto: CreateJabatanTanggungjawabDto,
  ) {
    const item = this.repo.create({
      jabatan_id: jabatanId,
      description: dto.description,
      sort_order: dto.sort_order,
    });

    return this.repo.save(item);
  }

  // ================= UPDATE =================

  async update(
    companyId: string,
    jabatanId: string,
    id: string,
    dto: UpdateJabatanTanggungjawabDto,
  ) {
    const result = await this.repo.manager.query(
      `
      SELECT
        jt.id,
        jt.jabatan_id,
        jt.description,
        jt.sort_order
      FROM companies.company_jabatan_tanggung_jawab jt
      INNER JOIN companies.company_jabatan cj
        ON cj.id = jt.jabatan_id
      WHERE jt.id = $1
        AND jt.jabatan_id = $2
        AND cj.company_id = $3
      LIMIT 1
      `,
      [id, jabatanId, companyId],
    );

    if (!result[0]) return null;

    const item = await this.repo.findOne({
      where: {
        id,
        jabatan_id: jabatanId,
      },
    });

    if (!item) return null;

    if (dto.description !== undefined) {
      item.description = dto.description;
    }

    if (dto.sort_order !== undefined) {
      item.sort_order = dto.sort_order;
    }

    return this.repo.save(item);
  }

  // ================= REMOVE =================

  async remove(
    companyId: string,
    jabatanId: string,
    id: string,
  ) {
    const result = await this.repo.manager.query(
      `
      DELETE FROM companies.company_jabatan_tanggung_jawab jt
      USING companies.company_jabatan cj
      WHERE jt.id = $1
        AND jt.jabatan_id = $2
        AND cj.id = jt.jabatan_id
        AND cj.company_id = $3
      RETURNING jt.id
      `,
      [id, jabatanId, companyId],
    );

    return result[0] ?? null;
  }

}
