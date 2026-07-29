//================================================================================
// D:\aruna\apps\api\src\koperasi\pengaturan\services\pengaturan-lainnya.service.ts
//================================================================================

import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PengaturanLainnya } from '../entities/pengaturan-lainnya.entity';
import { CreatePengaturanLainnyaDto } from '../dto/create-pengaturan-lainnya.dto';

@Injectable()
export class PengaturanLainnyaService {
  constructor(
    @InjectRepository(PengaturanLainnya)
    private readonly repo: Repository<PengaturanLainnya>,
  ) {}

  private getDefault(company_id: string): Partial<PengaturanLainnya> {
    return {
      company_id,
      auto_masuk_simpanan: true,
      boleh_tarik_tunai: false,
      minimal_pencairan: 0,
      anggota_menunggak_dapat_shu: false,
      auto_potong_tunggakan: true,
      anggota_nonaktif_ikut: false,
      pembulatan_desimal: 2,
      sisa_pembulatan_ke: 'CADANGAN',
      auto_lock_setelah_distribusi: true,
      butuh_approval_unlock: true,
      is_active: true,
    };
  }

  async findByCompany(company_id: string): Promise<PengaturanLainnya> {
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
        'Gagal membuat pengaturan lainnya',
      );
    }
  }

  async upsert(
    company_id: string,
    dto: CreatePengaturanLainnyaDto,
  ): Promise<PengaturanLainnya> {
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
        'Pengaturan lainnya tidak ditemukan setelah update',
      );
    }

    return updated;
  }
}
