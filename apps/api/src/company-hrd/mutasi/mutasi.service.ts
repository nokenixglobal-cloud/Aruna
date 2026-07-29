//===========================================================
// D:\aruna\apps\api\src\company-hrd\mutasi\mutasi.service.ts
//===========================================================

import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { MutasiRepository } from './repositories/mutasi.repository';
import { CreateMutasiDto } from './dto/create-mutasi.dto';

@Injectable()
export class MutasiService {
  constructor(private readonly repo: MutasiRepository) {}

  /* ================= LIST ================= */
  async list(companyId: string) {
    return this.repo.list(companyId);
  }

  /* ================= DETAIL ================= */
  async detail(companyId: string, id: string) {
    const data = await this.repo.detail(companyId, id);

    if (!data) {
      throw new NotFoundException('Mutasi tidak ditemukan');
    }

    return data;
  }

  /* ================= CREATE ================= */
  async create(
    companyId: string,
    userId: string,
    dto: CreateMutasiDto,
  ) {
    const mutasi = await this.repo.createMutasi({
      company_id: companyId,
      manpower_id: dto.manpower_id,
      jabatan_id: dto.jabatan_id,
      unit_usaha_id: dto.unit_usaha_id,
      penempatan_type: dto.unit_usaha_id ? 'unit' : 'company',
      alasan: dto.alasan,
      status: 'pending',
    });

    await this.repo.createApproval({
      companyId,
      entityId: mutasi.id,
      requestedBy: userId,
    });

    return mutasi;
  }

  /* ================= APPROVE ================= */
  async approve(companyId: string, id: string) {
    const mutasi = await this.repo.findById(companyId, id);

    if (!mutasi) {
      throw new NotFoundException('Mutasi tidak ditemukan');
    }

    // 1️⃣ Update status mutasi
    await this.repo.updateStatus(companyId, id, 'approved');

    // 2️⃣ Update data manpower (sinkron posisi baru)
    await this.repo.updateManpowerPosition({
      companyId,
      manpowerId: mutasi.manpower_id,
      jabatanId: mutasi.jabatan_id,
      unitUsahaId: mutasi.unit_usaha_id,
      penempatanType: mutasi.penempatan_type,
    });

    return { success: true };
  }

  /* ================= REJECT ================= */
  async reject(companyId: string, id: string) {
    const updated = await this.repo.updateStatus(
      companyId,
      id,
      'rejected',
    );

    if (!updated) {
      throw new NotFoundException('Mutasi tidak ditemukan');
    }

    return updated;
  }
}