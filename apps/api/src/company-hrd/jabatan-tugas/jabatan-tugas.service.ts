//================================================================
// apps\api\src\company-hrd\jabatan-tugas\jabatan-tugas.service.ts
//================================================================

import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { JabatanTugasRepository } from "./repositories/jabatan-tugas.repository";
import { CreateJabatanTugasDto } from "./dto/create-jabatan-tugas.dto";
import { UpdateJabatanTugasDto } from "./dto/update-jabatan-tugas.dto";

@Injectable()
export class JabatanTugasService {
  constructor(
    private readonly repo: JabatanTugasRepository,
  ) {}

  // ================= VALIDATE JABATAN =================

  private async ensureJabatan(
    companyId: string,
    jabatanId: string,
  ) {
    const jabatan = await this.repo.findJabatan(
      companyId,
      jabatanId,
    );

    if (!jabatan) {
      throw new NotFoundException(
        "Jabatan tidak ditemukan",
      );
    }
  }

  // ================= LIST =================

  async list(
    companyId: string,
    jabatanId: string,
  ) {
    await this.ensureJabatan(
      companyId,
      jabatanId,
    );

    return this.repo.list(
      companyId,
      jabatanId,
    );
  }

  // ================= DETAIL =================

  async detail(
    companyId: string,
    jabatanId: string,
    id: string,
  ) {
    await this.ensureJabatan(
      companyId,
      jabatanId,
    );

    const data = await this.repo.detail(
      companyId,
      jabatanId,
      id,
    );

    if (!data) {
      throw new NotFoundException(
        "Tugas tidak ditemukan",
      );
    }

    return data;
  }

  // ================= CREATE =================

  async create(
    companyId: string,
    jabatanId: string,
    _userId: string,
    dto: CreateJabatanTugasDto,
  ) {
    await this.ensureJabatan(
      companyId,
      jabatanId,
    );

    const total = await this.repo.count(
      companyId,
      jabatanId,
    );

    if (total >= 5) {
      throw new BadRequestException(
        "Maksimal 5 tugas untuk setiap jabatan",
      );
    }

    const item = await this.repo.create(
      jabatanId,
      dto,
    );

    return item;
  }

  // ================= UPDATE =================

  async update(
    companyId: string,
    jabatanId: string,
    id: string,
    _userId: string,
    dto: UpdateJabatanTugasDto,
  ) {
    await this.ensureJabatan(
      companyId,
      jabatanId,
    );

    const item = await this.repo.update(
      companyId,
      jabatanId,
      id,
      dto,
    );

    if (!item) {
      throw new NotFoundException(
        "Tugas tidak ditemukan",
      );
    }

    return item;
  }

  // ================= DELETE =================

  async remove(
    companyId: string,
    jabatanId: string,
    id: string,
    _userId: string,
  ) {
    await this.ensureJabatan(
      companyId,
      jabatanId,
    );

    const removed = await this.repo.remove(
      companyId,
      jabatanId,
      id,
    );

    if (!removed) {
      throw new NotFoundException(
        "Tugas tidak ditemukan",
      );
    }

    return {
      ok: true,
    };
  }
}
