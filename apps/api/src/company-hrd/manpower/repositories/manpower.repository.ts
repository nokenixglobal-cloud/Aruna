//===============================================================================
// D:\aruna\apps\api\src\company-hrd\manpower\repositories\manpower.repository.ts
//===============================================================================

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Manpower } from '../entities/manpower.entity';
import { CreateManpowerDto } from '../dto/create.manpower.dto';
import { UpdateManpowerDto } from '../dto/update.manpower.dto';

@Injectable()
export class ManpowerRepository {
  constructor(
    @InjectRepository(Manpower)
    private readonly repo: Repository<Manpower>,

    private readonly dataSource: DataSource,
  ) {}

  /* ================= LIST ================= */
  async list(companyId: string, unitId?: string) {
    const result = await this.dataSource.query(
      `
      SELECT 
        mp.*,
        cj.name AS jabatan_name,
        CASE
          WHEN mp.penempatan_type = 'company' 
              OR mp.unit_usaha_id IS NULL
          THEN c.company_name

          WHEN mp.penempatan_type = 'unit'
          THEN u.unit_name

          ELSE NULL
        END AS penempatan_name,

        EXISTS (
          SELECT 1
          FROM companies.company_mutasi m
          WHERE m.manpower_id = mp.id
            AND m.status = 'pending'
        ) AS has_pending_mutasi

      FROM companies.company_manpower mp
      LEFT JOIN companies.company_jabatan cj
        ON cj.id = mp.jabatan_id
      LEFT JOIN companies.company_units u
        ON u.unit_uuid = mp.unit_usaha_id
      LEFT JOIN companies.company c
        ON c.id = mp.company_id        
      WHERE mp.company_id = $1
      AND (
        $2::uuid IS NULL
        OR (
          mp.penempatan_type = 'unit'
          AND mp.unit_usaha_id = $2
        )
      )
      ORDER BY mp.created_at DESC
      `,
      [companyId, unitId || null]
    );

    return result;
  }

  /* ================= DETAIL ================= */
  async detail(companyId: string, id: string) {
    const result = await this.dataSource.query(
      `
      SELECT 
        mp.*,
        cj.name AS jabatan_name,
        CASE
          WHEN mp.penempatan_type = 'company'
              OR mp.unit_usaha_id IS NULL
          THEN c.company_name
          WHEN mp.penempatan_type = 'unit'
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
      WHERE mp.company_id = $1
        AND mp.id = $2
      LIMIT 1
      `,
      [companyId, id],
    );
    return result[0] ?? null;
  }

  /* ================= EXISTS ================= */
  async exists(companyId: string, id: string): Promise<boolean> {
    const count = await this.repo.count({
      where: { company_id: companyId, id },
    });
    return count > 0;
  }

  /* ================= CREATE ================= */
  async createManpower(
    companyId: string,
    dto: any,
  ): Promise<Manpower> {

    const manpower = this.repo.create({
      company_id: companyId,

      nama: dto.nama,
      email: dto.email,
      no_hp: dto.no_hp,
      alamat: dto.alamat,
      nik: dto.nik,
      npwp: dto.npwp,
      tempat_lahir: dto.tempat_lahir,
      tanggal_lahir: dto.tanggal_lahir
        ? new Date(dto.tanggal_lahir)
        : undefined,
      pendidikan: dto.pendidikan,
      keahlian: dto.keahlian,
      pengalaman_tahun: dto.pengalaman_tahun,
      sertifikasi: dto.sertifikasi,
      nomor_sertifikat: dto.nomor_sertifikat,

      jabatan_id: dto.jabatan_id,

      // 🔥 PENEMPATAN FINAL
      unit_usaha_id: dto.unit_usaha_id ?? null,
      penempatan_type: dto.penempatan_type ?? 'company',

      alasan_penempatan: dto.alasan_penempatan,

      status: 'pending',
    });

    return await this.repo.save(manpower);
  }
  /* ================= UPDATE (EDIT) ================= */
  async update(
    companyId: string,
    id: string,
    dto: UpdateManpowerDto,
  ) {
    const manpower = await this.repo.findOne({
      where: { company_id: companyId, id },
    });

    if (!manpower) return null;

    if (dto.nama !== undefined) manpower.nama = dto.nama;
    if (dto.email !== undefined) manpower.email = dto.email;
    if (dto.no_hp !== undefined) manpower.no_hp = dto.no_hp;
    if (dto.alamat !== undefined) manpower.alamat = dto.alamat;
    if (dto.pendidikan !== undefined) manpower.pendidikan = dto.pendidikan;
    if (dto.keahlian !== undefined) manpower.keahlian = dto.keahlian;
    if (dto.pengalaman_tahun !== undefined)
      manpower.pengalaman_tahun = dto.pengalaman_tahun;

    manpower.updated_at = new Date();

    return this.repo.save(manpower);
  }

  /* ================= STATUS ================= */
  async updateStatus(
    companyId: string,
    id: string,
    status: 'pending' | 'approved' | 'rejected',
  ) {
    const manpower = await this.repo.findOne({
      where: { company_id: companyId, id },
    });

    if (!manpower) return null;

    manpower.status = status;
    manpower.updated_at = new Date();

    return this.repo.save(manpower);
  }

  /* ================= DELETE (HAPUS) ================= */
  async remove(companyId: string, id: string) {
    await this.repo.delete({
      company_id: companyId,
      id,
    });
  }

  /* ================= APPROVAL ================= */
  async createApproval(params: {
    companyId: string;
    entityId: string;
    requestedBy: string;
  }) {
    await this.dataSource.query(
      `
      INSERT INTO companies.approvals
        (company_id, entity_type, entity_id, status, requested_by, note)
      SELECT $1, 'company_manpower', $2, 'pending', $3, 'Pengajuan Man Power Baru'
      WHERE NOT EXISTS (
        SELECT 1
        FROM companies.approvals
        WHERE entity_type = 'company_manpower'
          AND entity_id = $2
          AND status = 'pending'
      )
      `,
      [params.companyId, params.entityId, params.requestedBy],
    );
  }

  async findUserById(userId: string) {
    const result = await this.dataSource.query(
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
