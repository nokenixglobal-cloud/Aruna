//===========================================================================
// D:\aruna\apps\api\src\koperasi\pengaturan\services\pengaturan-tahun-buku.service.ts
//===========================================================================

import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PengaturanTahunBuku } from '../entities/pengaturan-tahun-buku.entity';
import { CreatePengaturanTahunBukuDto } from '../dto/create-pengaturan-tahun-buku.dto';

@Injectable()
export class PengaturanTahunBukuService {
  constructor(
    @InjectRepository(PengaturanTahunBuku)
    private readonly repo: Repository<PengaturanTahunBuku>,
  ) {}

  private getDefault(company_id: string): Partial<PengaturanTahunBuku> {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 1);
    const end = new Date(now.getFullYear(), 11, 31);

    return {
      company_id,
      tanggal_mulai: start.toISOString().slice(0, 10),
      tanggal_tutup: end.toISOString().slice(0, 10),
      status_tahun_buku: 'AKTIF',
      kunci_transaksi: false,
      shu_terikat_tahun_buku: true,
      reset_saldo_shu_otomatis: true,
      is_active: true,
    };
  }

  async findByCompany(company_id: string): Promise<PengaturanTahunBuku> {
    const existing = await this.repo.findOne({ where: { company_id } });
    if (existing) return existing;

    try {
      return await this.repo.save(
        this.repo.create(this.getDefault(company_id)),
      );
    } catch {
      const fallback = await this.repo.findOne({ where: { company_id } });
      if (fallback) return fallback;

      throw new InternalServerErrorException(
        'Gagal membuat pengaturan tahun buku',
      );
    }
  }

  async upsert(
    company_id: string,
    dto: CreatePengaturanTahunBukuDto,
  ): Promise<PengaturanTahunBuku> {
    const existing = await this.repo.findOne({ where: { company_id } });

    if (!existing) {
      return this.repo.save(
        this.repo.create({
          ...this.getDefault(company_id),
          ...dto,
        }),
      );
    }

    await this.repo.update({ company_id }, dto);

    const updated = await this.repo.findOne({ where: { company_id } });
    if (!updated) {
      throw new InternalServerErrorException(
        'Pengaturan tahun buku tidak ditemukan setelah update',
      );
    }

    return updated;
  }
}
