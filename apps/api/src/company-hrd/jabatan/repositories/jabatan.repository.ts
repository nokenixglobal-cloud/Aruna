//=============================================================================
// D:\aruna\apps\api\src\company-hrd\jabatan\repositories\jabatan.repository.ts
//=============================================================================

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Jabatan } from '../entities/jabatan.entity';
import { CreateJabatanDto } from '../dto/create-jabatan.dto';
import { UpdateJabatanDto } from '../dto/update-jabatan.dto';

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
        cj.level,
        cj.description,
        cj.is_active,
        a.status AS approval_status
      FROM companies.company_jabatan cj
      LEFT JOIN companies.approvals a
        ON a.entity_id = cj.id
        AND a.entity_type = 'jabatan'
        AND a.company_id = cj.company_id
      WHERE cj.company_id = $1
      ORDER BY cj.level ASC, cj.created_at ASC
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
        cj.level,
        cj.description,
        cj.is_active,
        a.status AS approval_status
      FROM companies.company_jabatan cj
      LEFT JOIN companies.approvals a
        ON a.entity_id = cj.id
        AND a.entity_type = 'jabatan'
        AND a.company_id = cj.company_id
      WHERE cj.id = $1
        AND cj.company_id = $2
      LIMIT 1
      `,
      [id, companyId],
    );

    return result[0] || null;
  }

  // ================= CREATE =================
  async create(companyId: string, dto: CreateJabatanDto) {
    const jabatan = this.repo.create({
      company_id: companyId,
      name: dto.name,
      level: dto.level,
      description: dto.description,
      is_active: false,
    });

    return await this.repo.save(jabatan);
  }

  // ================= UPDATE =================
  async update(companyId: string, id: string, dto: UpdateJabatanDto) {
    const jabatan = await this.repo.findOne({
      where: { id, company_id: companyId },
    });

    if (!jabatan) return null;

    if (dto.name !== undefined) jabatan.name = dto.name;
    if (dto.level !== undefined) jabatan.level = dto.level;
    if (dto.description !== undefined)
      jabatan.description = dto.description;

    return await this.repo.save(jabatan);
  }

  // ================= CHECK USED =================
  async isUsed(id: string): Promise<boolean> {
    const result = await this.repo.manager.query(
      `SELECT 1 FROM companies.company_manpower WHERE jabatan_id = $1 LIMIT 1`,
      [id],
    );

    return result.length > 0;
  }

  // ================= REMOVE =================
  async remove(companyId: string, id: string) {
    await this.repo.delete({ id, company_id: companyId });
  }

  // ================= REMOVE WITH PASSWORD =================
  async removeWithPassword(
    companyId: string,
    id: string,
    password: string,
    user: any,
  ) {
    if (!password) throw new Error('Password wajib diisi');

    if (user.role !== 'owner')
      throw new Error('Hanya owner yang boleh menghapus');

    const userData = await this.repo.manager.query(
      `
      SELECT id, password_hash
      FROM core.users
      WHERE id = $1
      LIMIT 1
      `,
      [user.id],
    );

    if (!userData[0]) throw new Error('User tidak ditemukan');

    return {
      userPasswordHash: userData[0].password_hash,
    };
  }

  // =====================================================
  // ================= APPROVAL SECTION ==================
  // =====================================================

  async createApproval(
    companyId: string,
    entityId: string,
    userId: string,
  ) {
    await this.repo.manager.query(
      `
      INSERT INTO companies.approvals (
        company_id,
        entity_type,
        entity_id,
        requested_by
      )
      VALUES ($1, 'jabatan', $2, $3)
      `,
      [companyId, entityId, userId],
    );
  }

  async touchApproval(
    companyId: string,
    entityId: string,
    userId: string,
  ) {
    await this.repo.manager.query(
      `
      UPDATE companies.approvals
      SET
        status = 'pending',
        requested_by = $3,
        created_at = now()
      WHERE company_id = $1
        AND entity_type = 'jabatan'
        AND entity_id = $2
        AND status = 'pending'
      `,
      [companyId, entityId, userId],
    );
  }

  async deleteApproval(
    companyId: string,
    entityId: string,
  ) {
    await this.repo.manager.query(
      `
      DELETE FROM companies.approvals
      WHERE company_id = $1
        AND entity_type = 'jabatan'
        AND entity_id = $2
      `,
      [companyId, entityId],
    );
  }
  // ================= FIND USER (UNTUK VALIDASI PASSWORD) =================
  async findUserById(userId: string) {
    const result = await this.repo.manager.query(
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