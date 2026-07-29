//==================================================================================
// D:\aruna\apps\api\src\koperasi\pengaturan\services\pengaturan-simpanan.service.ts
//==================================================================================

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PengaturanSimpanan } from '../entities/pengaturan-simpanan.entity';
import { CreatePengaturanSimpananDto } from '../dto/create-pengaturan-simpanan.dto';
import { UpdatePengaturanSimpananDto } from '../dto/update-pengaturan-simpanan.dto';

@Injectable()
export class PengaturanSimpananService {
  constructor(
    @InjectRepository(PengaturanSimpanan)
    private repo: Repository<PengaturanSimpanan>,
  ) {}

  async findAktif(company_id: string) {
    return this.repo.findOne({
      where: { company_id, status: 'aktif' },
      order: { created_at: 'DESC' },
    });
  }

  /**
   * 🔥 SAVE OR UPDATE (ANTI DUPLICATE)
   */
  async saveOrUpdate(
    company_id: string,
    dto: CreatePengaturanSimpananDto,
  ) {
    const existing = await this.repo.findOne({
      where: {
        company_id,
        tahun_buku: dto.tahun_buku,
      },
    });

    // ✅ Kalau sudah ada → UPDATE
    if (existing) {
      await this.repo.update(existing.id, {
        ...dto,
        updated_at: new Date(),
      });

      return this.repo.findOne({
        where: { id: existing.id },
      });
    }

    // ✅ Kalau belum ada → INSERT
    const entity = this.repo.create({
      ...dto,
      company_id,
      status: 'aktif',
    });

    return this.repo.save(entity);
  }

  async update(id: string, dto: UpdatePengaturanSimpananDto) {
    await this.repo.update(id, dto);
    return this.repo.findOne({ where: { id } });
  }
}
