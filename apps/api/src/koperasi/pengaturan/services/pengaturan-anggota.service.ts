//=================================================================================
// D:\aruna\apps\api\src\koperasi\pengaturan\services\pengaturan-anggota.service.ts
//=================================================================================

import {
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PengaturanAnggota } from '../entities/pengaturan-anggota.entity';
import { CreatePengaturanAnggotaDto } from '../dto/create-pengaturan-anggota.dto';

@Injectable()
export class PengaturanAnggotaService {
  constructor(
    @InjectRepository(PengaturanAnggota)
    private readonly repo: Repository<PengaturanAnggota>,
  ) {}

  /**
   * ================= DEFAULT CONFIG =================
   */
  private getDefaultConfig(
    company_id: string,
  ): Partial<PengaturanAnggota> {
    return {
      company_id,

      auto_approve_anggota: false,
      wajib_verifikasi_identitas: true,
      wajib_upload_dokumen: true,

      auto_generate_nomor: true,
      gunakan_tahun: true,
      pakai_bulan: false,

      prefix_nomor: null,
      kode_koperasi: null,
      separator: null,

      panjang_urutan: 4,
      nomor_terakhir: 0,

      masa_aktif_bulan: null,
      auto_nonaktif_jika_nunggak: true,
      batas_tunggakan_bulan: null,
      izinkan_reaktivasi: true,
    };
  }

  /**
   * ================= GET CONFIG =================
   * Auto-create if not exists
   */
  async findByCompany(
    company_id: string,
  ): Promise<PengaturanAnggota> {
    const existing = await this.repo.findOne({
      where: { company_id },
    });

    if (existing) return existing;

    try {
      const created = this.repo.create(
        this.getDefaultConfig(company_id),
      );

      return await this.repo.save(created);
    } catch (err) {
      // Handle race condition (unique constraint)
      const fallback = await this.repo.findOne({
        where: { company_id },
      });

      if (fallback) return fallback;

      throw new InternalServerErrorException(
        'Gagal membuat default pengaturan anggota',
      );
    }
  }

  /**
   * ================= UPSERT CONFIG =================
   */
  async upsert(
    company_id: string,
    dto: CreatePengaturanAnggotaDto,
  ): Promise<PengaturanAnggota> {
    const existing = await this.repo.findOne({
      where: { company_id },
    });

    if (!existing) {
      const created = this.repo.create({
        ...this.getDefaultConfig(company_id),
        ...dto,
        company_id,
      });

      return await this.repo.save(created);
    }

    await this.repo.update({ company_id }, dto);

    const updated = await this.repo.findOne({
      where: { company_id },
    });

    if (!updated) {
      throw new InternalServerErrorException(
        'Pengaturan anggota tidak ditemukan setelah update',
      );
    }

    return updated;
  }
}
