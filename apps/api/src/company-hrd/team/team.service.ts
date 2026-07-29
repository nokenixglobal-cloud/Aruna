//=======================================================
// D:\aruna\apps\api\src\company-hrd\team\team.service.ts
//=======================================================

import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  InternalServerErrorException,
} from '@nestjs/common';
import { TeamRepository } from './repositories/team.repository';

@Injectable()
export class TeamService {
  constructor(private readonly repo: TeamRepository) {}

  /* ================= LIST TEAM ================= */

  async list(companyId: string) {
    if (!companyId) {
      throw new ForbiddenException('Company tidak ditemukan');
    }

    return this.repo.list(companyId);
  }

  /* ================= CREATE TEAM ================= */

  async create(companyId: string, dto: any) {
    if (!companyId) {
      throw new ForbiddenException('Company tidak ditemukan');
    }

    if (!dto?.manpower_id) {
      throw new BadRequestException('Manpower wajib dipilih');
    }

    if (!dto?.jabatan_id) {
      throw new BadRequestException('Jabatan wajib dipilih');
    }

    try {
      return await this.repo.create(companyId, dto);
    } catch (err: any) {

      // Unique email violation
      if (
        err?.code === '23505' &&
        err?.constraint === 'users_company_email_unique'
      ) {
        throw new BadRequestException('Email sudah terdaftar');
      }

      // Manpower not found
      if (err?.message === 'Manpower tidak ditemukan') {
        throw new NotFoundException('Manpower tidak ditemukan');
      }

      // Role not found
      if (err?.message === 'Role EMPLOYEE tidak ditemukan') {
        throw new InternalServerErrorException(
          'Role sistem tidak ditemukan',
        );
      }

      throw new InternalServerErrorException(
        'Gagal menambahkan anggota tim',
      );
    }
  }

  /* ================= REMOVE TEAM ================= */

  async remove(companyId: string, id: string) {
    if (!companyId) {
      throw new ForbiddenException('Company tidak ditemukan');
    }

    if (!id) {
      throw new BadRequestException('User ID tidak valid');
    }

    const exists = await this.repo.exists(id, companyId);
    if (!exists) {
      throw new ForbiddenException('Akses ditolak');
    }

    try {
      await this.repo.remove(id, companyId);
      return { ok: true };
    } catch {
      throw new InternalServerErrorException(
        'Gagal menghapus anggota tim',
      );
    }
  }
  /* ================= TOGGLE ACTIVE ================= */

  async toggle(companyId: string, id: string) {
    if (!companyId) {
      throw new ForbiddenException('Company tidak ditemukan');
    }

    if (!id) {
      throw new BadRequestException('User ID tidak valid');
    }

    const exists = await this.repo.exists(id, companyId);
    if (!exists) {
      throw new ForbiddenException('Akses ditolak');
    }

    try {
      return await this.repo.toggle(id);
    } catch {
      throw new InternalServerErrorException(
        'Gagal mengubah status anggota tim',
      );
    }
  }
}