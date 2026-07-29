//=============================================================================================
// D:\aruna\apps\api\src\company\accounting\accounting-setting\services\income-types.service.ts
//=============================================================================================

import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { IncomeType } from "../entities/income-type.entity";

@Injectable()
export class IncomeTypesService {
  constructor(
    @InjectRepository(IncomeType)
    private readonly repo: Repository<IncomeType>,
  ) {}

  private toFrontend(type: IncomeType) {
    return {
      ...type,
      is_active: type.isActive,
    };
  }

  // ================= CREATE =================
  async create(payload: {
    categoryId: string;
    name: string;
    description?: string | null;
    companyId: string;
  }) {
    if (!payload.categoryId) {
      throw new BadRequestException("Kategori pemasukan wajib dipilih");
    }

    if (!payload.name?.trim()) {
      throw new BadRequestException("Nama jenis pemasukan wajib diisi");
    }

    if (!payload.companyId) {
      throw new BadRequestException("Company tidak terdeteksi");
    }

    const type = this.repo.create({
      categoryId: payload.categoryId,
      name: payload.name.trim(),
      description: payload.description ?? null,
      companyId: payload.companyId,
      isActive: true,
    });

    const saved = await this.repo.save(type);
    return this.toFrontend(saved);
  }

  // ================= FIND ONE =================
  async findOne(id: string, companyId: string) {
    const type = await this.repo.findOne({
      where: { id, companyId },
    });

    if (!type) {
      throw new NotFoundException("Jenis pemasukan tidak ditemukan");
    }

    return this.toFrontend(type);
  }

  // ================= FIND ALL =================
  async findAll(companyId: string) {
    if (!companyId) {
      throw new BadRequestException("Company tidak terdeteksi");
    }

    const rows = await this.repo.find({
      where: { companyId },
      order: { createdAt: "ASC" },
    });

    return rows.map((t) => this.toFrontend(t));
  }

  // ================= UPDATE / TOGGLE =================
  async updateSensitive(
    id: string,
    payload: {
      name?: string;
      description?: string | null;
      is_active?: boolean;
    },
    user: { company_id: string },
  ) {
    const type = await this.repo.findOne({ where: { id } });

    if (!type) {
      throw new NotFoundException("Jenis pemasukan tidak ditemukan");
    }

    if (type.companyId !== user.company_id) {
      throw new ForbiddenException("Akses company tidak diizinkan");
    }

    if (payload.name !== undefined) {
      if (!payload.name.trim()) {
        throw new BadRequestException("Nama jenis pemasukan tidak boleh kosong");
      }
      type.name = payload.name.trim();
    }

    if (payload.description !== undefined) {
      type.description = payload.description;
    }

    if (payload.is_active !== undefined) {
      type.isActive = payload.is_active;
    }

    const saved = await this.repo.save(type);
    return this.toFrontend(saved);
  }

  // ================= DELETE =================
  async removeSensitive(id: string, user: { company_id: string }) {
    const type = await this.repo.findOne({ where: { id } });

    if (!type) {
      throw new NotFoundException("Jenis pemasukan tidak ditemukan");
    }

    if (type.companyId !== user.company_id) {
      throw new ForbiddenException("Akses company tidak diizinkan");
    }

    await this.repo.delete({ id });

    return { success: true };
  }
}