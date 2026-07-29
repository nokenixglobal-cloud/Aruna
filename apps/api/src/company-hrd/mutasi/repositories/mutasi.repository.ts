//===========================================================================
// D:\aruna\apps\api\src\company-hrd\mutasi\repositories\mutasi.repository.ts
//===========================================================================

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

  /* ================= CREATE ================= */
  async createMutasi(data: Partial<Mutasi>) {
    const entity = this.repo.create(data);
    return this.repo.save(entity);
  }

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

  /* ================= FIND BY ID ================= */
  async findById(companyId: string, id: string) {
    return this.repo.findOne({
      where: { company_id: companyId, id },
    });
  }

  /* ================= UPDATE STATUS ================= */
  async updateStatus(
    companyId: string,
    id: string,
    status: 'approved' | 'rejected',
  ) {
    const mutasi = await this.repo.findOne({
      where: { company_id: companyId, id },
    });

    if (!mutasi) return null;

    mutasi.status = status;
    mutasi.updated_at = new Date();

    return this.repo.save(mutasi);
  }

  /* ================= UPDATE MANPOWER POSITION ================= */
  async updateManpowerPosition(params: {
    companyId: string;
    manpowerId: string;
    jabatanId: string;
    unitUsahaId?: string | null;
    penempatanType: 'company' | 'unit';
  }) {
    await this.dataSource.query(
      `
      UPDATE companies.company_manpower
      SET
        jabatan_id = $1,
        unit_usaha_id = $2,
        penempatan_type = $3,
        updated_at = now()
      WHERE id = $4
        AND company_id = $5
      `,
      [
        params.jabatanId,
        params.unitUsahaId ?? null,
        params.penempatanType,
        params.manpowerId,
        params.companyId,
      ],
    );
  }

  /* ================= CREATE APPROVAL ================= */
  async createApproval(params: {
    companyId: string;
    entityId: string;
    requestedBy: string;
  }) {
    await this.dataSource.query(
      `
      INSERT INTO companies.approvals
        (company_id, entity_type, entity_id, status, requested_by, note)
      SELECT $1, 'company_mutasi', $2, 'pending', $3, 'Pengajuan Mutasi'
      WHERE NOT EXISTS (
        SELECT 1
        FROM companies.approvals
        WHERE entity_type = 'company_mutasi'
          AND entity_id = $2
          AND status = 'pending'
      )
      `,
      [params.companyId, params.entityId, params.requestedBy],
    );
  }
}