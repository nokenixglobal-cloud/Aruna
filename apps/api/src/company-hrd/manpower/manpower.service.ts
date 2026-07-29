//===============================================================
// D:\aruna\apps\api\src\company-hrd\manpower\manpower.service.ts
//===============================================================

import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { ManpowerRepository } from './repositories/manpower.repository';
import { CreateManpowerDto } from './dto/create.manpower.dto';
import { UpdateManpowerDto } from './dto/update.manpower.dto';
import * as argon2 from 'argon2';

@Injectable()
export class ManpowerService {
  constructor(private readonly repo: ManpowerRepository) {}

  /* ================= LIST ================= */
  list(companyId: string, unitId?: string) {
    return this.repo.list(companyId, unitId);
  }

  /* ================= DETAIL ================= */
  async detail(companyId: string, id: string) {
    const data = await this.repo.detail(companyId, id);
    if (!data) {
      throw new NotFoundException('Man Power tidak ditemukan');
    }
    return data;
  }

  /* ================= CREATE ================= */
  async create(
    companyId: string,
    userId: string,
    dto: CreateManpowerDto,
  ) {
    try {
      const isCompany = dto.unit_id === 'COMPANY';

      const finalDto = {
        ...dto,
        unit_usaha_id: isCompany ? null : dto.unit_id,
        penempatan_type: isCompany ? 'company' : 'unit',
      };

      // jangan kirim unit_id mentah ke repo
      delete (finalDto as any).unit_id;

      const manpower = await this.repo.createManpower(
        companyId,
        finalDto,
      );

      await this.repo.createApproval({
        companyId,
        entityId: manpower.id,
        requestedBy: userId,
      });

      return manpower;
    } catch (err: any) {
      if (
        err?.code === '23505' &&
        err?.constraint ===
          'company_manpower_company_email_unique'
      ) {
        throw new BadRequestException(
          'Email sudah terdaftar sebagai Man Power',
        );
      }

      throw err;
    }
  }
  /* ================= UPDATE ================= */
  async update(
    companyId: string,
    id: string,
    dto: UpdateManpowerDto,
  ) {
    const updated = await this.repo.update(companyId, id, dto);
    if (!updated) {
      throw new NotFoundException('Man Power tidak ditemukan');
    }
    return updated;
  }

  /* ================= APPROVE ================= */
  async approve(companyId: string, id: string) {
    const exists = await this.repo.exists(companyId, id);
    if (!exists) {
      throw new ForbiddenException('Akses ditolak');
    }

    return this.repo.updateStatus(companyId, id, 'approved');
  }

  /* ================= REJECT ================= */
  async reject(companyId: string, id: string) {
    const exists = await this.repo.exists(companyId, id);
    if (!exists) {
      throw new ForbiddenException('Akses ditolak');
    }

    return this.repo.updateStatus(companyId, id, 'rejected');
  }

  /* ================= DELETE TANPA PASSWORD ================= */
  async remove(companyId: string, id: string) {
    const exists = await this.repo.exists(companyId, id);
    if (!exists) {
      throw new ForbiddenException('Akses ditolak');
    }

    await this.repo.remove(companyId, id);
    return { ok: true };
  }

  /* ================= DELETE DENGAN PASSWORD OWNER ================= */
  async removeWithPassword(
    companyId: string,
    user: any,
    id: string,
    password: string,
  ) {
    if (!password?.trim()) {
      throw new BadRequestException('Password wajib diisi');
    }

    // hanya owner
    if (user?.role !== 'owner') {
      throw new ForbiddenException(
        'Hanya owner yang boleh menghapus Man Power',
      );
    }

    const userData = await this.repo.findUserById(user.id);
    if (!userData) {
      throw new ForbiddenException('User tidak ditemukan');
    }

    const match = await argon2.verify(
      userData.password_hash,
      password,
    );
    if (!match) {
      throw new ForbiddenException('Password salah');
    }

    const exists = await this.repo.exists(companyId, id);
    if (!exists) {
      throw new NotFoundException('Man Power tidak ditemukan');
    }

    await this.repo.remove(companyId, id);

    return { ok: true };
  }
}