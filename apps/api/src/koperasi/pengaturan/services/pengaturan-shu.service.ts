//=============================================================================
// D:\aruna\apps\api\src\koperasi\pengaturan\services\pengaturan-shu.service.ts
//=============================================================================

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PengaturanShu } from '../entities/pengaturan-shu.entity';
import { CreatePengaturanShuDto } from '../dto/create-pengaturan-shu.dto';

@Injectable()
export class PengaturanShuService {
  constructor(
    @InjectRepository(PengaturanShu)
    private repo: Repository<PengaturanShu>,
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
  async saveOrUpdate(company_id: string, dto: CreatePengaturanShuDto) {
    const existing = await this.repo.findOne({
      where: {
        company_id,
        tahun_buku: dto.tahun_buku,
      },
    });

    if (existing) {
      await this.repo.update(existing.id, {
        ...dto,
        updated_at: new Date(),
      });

      return this.repo.findOne({ where: { id: existing.id } });
    }

    const entity = this.repo.create({
      ...dto,
      company_id,
      status: dto.status?.toLowerCase() === 'ditutup' ? 'ditutup' : 'aktif',
    });

    return this.repo.save(entity);
  }
}
