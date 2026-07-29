//=============================================================
// D:\aruna\apps\api\src\company-hrd\jabatan\jabatan.service.ts
//=============================================================

import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { JabatanRepository } from './repositories/jabatan.repository';
import { CreateJabatanDto } from './dto/create-jabatan.dto';
import { UpdateJabatanDto } from './dto/update-jabatan.dto';
import * as argon2 from 'argon2';

@Injectable()
export class JabatanService {
  constructor(private readonly repo: JabatanRepository) {}

  // ================= LIST =================
  list(companyId: string) {
    return this.repo.list(companyId);
  }

  // ================= CREATE =================
  async create(companyId: string, userId: string, dto: CreateJabatanDto) {
    const jabatan = await this.repo.create(companyId, dto);

    // ⬇️ TAMBAHKAN INI
    const isOwner =
      dto.name?.toUpperCase() === 'OWNER' || dto.level === 1;

    if (!isOwner) {
      await this.repo.createApproval(
        companyId,
        jabatan.id,
        userId,
      );
    }

    return await this.repo.detail(companyId, jabatan.id);
  }

  // ================= DETAIL =================
  async detail(companyId: string, id: string) {
    const data = await this.repo.detail(companyId, id);

    if (!data) {
      throw new NotFoundException('Jabatan tidak ditemukan');
    }

    return data;
  }

  // ================= UPDATE =================
  async update(
    companyId: string,
    id: string,
    userId: string,
    dto: UpdateJabatanDto,
  ) {
    const jabatan = await this.repo.update(companyId, id, dto);
    if (!jabatan) {
      throw new NotFoundException('Jabatan tidak ditemukan');
    }

    await this.repo.touchApproval(
      companyId,
      id,
      userId,
    );

    return jabatan;
  }

  // ================= DELETE TANPA PASSWORD =================
  async remove(companyId: string, id: string) {
    const used = await this.repo.isUsed(id);
    if (used) {
      throw new ForbiddenException('Jabatan masih digunakan');
    }

    await this.repo.deleteApproval(companyId, id);
    await this.repo.remove(companyId, id);

    return { ok: true };
  }

  // ================= DELETE DENGAN PASSWORD =================
  async removeWithPassword(
    companyId: string,
    id: string,
    password: string,
    user: any,
  ) {
    if (!password?.trim()) {
      throw new BadRequestException('Password wajib diisi');
    }

    if (user.role !== 'owner') {
      throw new ForbiddenException(
        'Hanya owner yang boleh menghapus jabatan',
      );
    }

    const userData = await this.repo.findUserById(user.id);

    if (!userData) {
      throw new ForbiddenException('User tidak ditemukan');
    }

    const valid = await argon2.verify(
      userData.password_hash,
      password,
    );

    if (!valid) {
      throw new ForbiddenException('Password salah');
    }

    const used = await this.repo.isUsed(id);
    if (used) {
      throw new ForbiddenException('Jabatan masih digunakan');
    }

    await this.repo.deleteApproval(companyId, id);
    await this.repo.remove(companyId, id);

    return { ok: true };
  }
}