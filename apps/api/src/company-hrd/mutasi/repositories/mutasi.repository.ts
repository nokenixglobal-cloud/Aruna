//==================================================================
// apps\api\src\company-hrd\mutasi\repositories\mutasi.repository.ts
//==================================================================

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Mutasi } from '../entities/mutasi.entity';

@Injectable()
export class MutasiRepository {
  constructor(
    @InjectRepository(Mutasi)
    private readonly repo: Repository<Mutasi>,
    private readonly dataSource: DataSource,
  ) {}

  /* ================= LIST ================= */
  async list(companyId: string) {
    return this.repo.find({
      where: { company_id: companyId },
      order: { created_at: 'DESC' },
    });
  }

  /* ================= DETAIL (JOIN LENGKAP) ================= */
  async detail(companyId: string, id: string) {
    const result = await this.dataSource.query(
      `
      SELECT
        m.*,
        mp.nama,
        mp.email,

        jl.name AS jabatan_lama_name,
        jb.name AS jabatan_baru_name,

        CASE
          WHEN mp.penempatan_type = 'company' THEN 'Kantor Pusat'
          WHEN mp.penempatan_type = 'unit' THEN ul.unit_name
        END AS penempatan_lama_name,

        CASE
          WHEN m.penempatan_type = 'company' THEN 'Kantor Pusat'
          WHEN m.penempatan_type = 'unit' THEN un.unit_name
        END AS penempatan_baru_name

      FROM companies.company_mutasi m

      LEFT JOIN companies.company_manpower mp
        ON mp.id = m.manpower_id

      LEFT JOIN companies.company_jabatan jl
        ON jl.id = mp.jabatan_id

      LEFT JOIN companies.company_jabatan jb
        ON jb.id = m.jabatan_id

      LEFT JOIN companies.company_units ul
        ON ul.unit_uuid = mp.unit_usaha_id

      LEFT JOIN companies.company_units un
        ON un.unit_uuid = m.unit_usaha_id

      WHERE m.company_id = $1
        AND m.id = $2
      LIMIT 1
      `,
      [companyId, id],
    );

    return result[0] ?? null;
  }

}
