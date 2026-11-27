//================================================================================
// apps\api\src\company-hrd\jabatan-tanggungjawab\jabatan-tanggungjawab.service.ts
//================================================================================

import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { JabatanTanggungjawabRepository } from "./repositories/jabatan-tanggungjawab.repository";
import { CreateJabatanTanggungjawabDto } from "./dto/create-jabatan-tanggungjawab.dto";
import { UpdateJabatanTanggungjawabDto } from "./dto/update-jabatan-tanggungjawab.dto";

@Injectable()
export class JabatanTanggungjawabService {
  constructor(
    private readonly repo: JabatanTanggungjawabRepository,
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
        "Tanggung jawab tidak ditemukan",
      );
    }

    return data;
  }

  // ================= CREATE =================

  async create(
    companyId: string,
    jabatanId: string,
    _userId: string,
    dto: CreateJabatanTanggungjawabDto,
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
        "Maksimal 5 tanggung jawab untuk setiap jabatan",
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
    dto: UpdateJabatanTanggungjawabDto,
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
        "Tanggung jawab tidak ditemukan",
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
        "Tanggung jawab tidak ditemukan",
      );
    }

    return {
      ok: true,
    };
  }
}
