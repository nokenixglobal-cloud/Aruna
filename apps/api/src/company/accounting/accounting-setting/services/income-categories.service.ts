//==================================================================================================
// D:\aruna\apps\api\src\company\accounting\accounting-setting\services\income-categories.service.ts
//==================================================================================================

import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { IncomeCategory } from "../entities/income-category.entity";
import { UpdateIncomeCategoryDto } from "../dto/update-income-category.dto";

@Injectable()
export class IncomeCategoriesService {
  constructor(
    @InjectRepository(IncomeCategory)
    private readonly repo: Repository<IncomeCategory>,
  ) {}

  private toFrontend(category: IncomeCategory) {
    return {
      ...category,
      is_active: category.isActive,
      types: Array.isArray(category.types)
        ? category.types.map((t: any) => ({
            ...t,
            is_active: t.isActive,
          }))
        : [],
    };
  }

  // ================= CREATE =================
  async create(payload: {
    name: string;
    description?: string | null;
    companyId: string;
  }) {
    if (!payload.name?.trim()) {
      throw new BadRequestException("Nama kategori pemasukan wajib diisi");
    }

    if (!payload.companyId) {
      throw new BadRequestException("Company tidak terdeteksi");
    }

    const category = new IncomeCategory();
    category.name = payload.name.trim();
    category.description = payload.description ?? null;
    category.companyId = payload.companyId;
    category.isActive = true;

    const saved = await this.repo.save(category);

    return {
      id: saved.id,
      name: saved.name,
      description: saved.description,
      is_active: saved.isActive,
      types: [],
    };
  }

  // ================= FIND ALL =================
  async findAll(companyId: string) {
    if (!companyId) {
      throw new BadRequestException("Company tidak terdeteksi");
    }

    const rows = await this.repo
      .createQueryBuilder("category")
      .leftJoinAndSelect(
        "category.types",
        "type",
        "type.companyId = :companyId",
        { companyId },
      )
      .where("category.companyId = :companyId", { companyId })
      .orderBy("category.createdAt", "ASC")
      .addOrderBy("type.createdAt", "ASC")
      .getMany();

    return rows.map((c) => this.toFrontend(c));
  }

  // ================= FIND ONE =================
  async findOne(id: string, companyId: string) {
    const category = await this.repo.findOne({
      where: { id, companyId },
      relations: ["types"],
    });

    if (!category) {
      throw new NotFoundException("Kategori pemasukan tidak ditemukan");
    }

    return this.toFrontend(category);
  }

  // ================= UPDATE / TOGGLE =================
  async updateSensitive(
    id: string,
    dto: UpdateIncomeCategoryDto,
    user: { company_id: string },
  ) {
    const category = await this.repo.findOne({
      where: { id },
      relations: ["types"],
    });

    if (!category) {
      throw new NotFoundException("Kategori pemasukan tidak ditemukan");
    }

    if (category.companyId !== user.company_id) {
      throw new ForbiddenException("Akses company tidak diizinkan");
    }

    if (dto.name !== undefined) {
      if (!dto.name.trim()) {
        throw new BadRequestException("Nama kategori tidak boleh kosong");
      }
      category.name = dto.name.trim();
    }

    if (dto.description !== undefined) {
      category.description = dto.description;
    }

    if (dto.is_active !== undefined) {
      category.isActive = Boolean(dto.is_active);
    }

    const saved = await this.repo.save(category);
    return this.toFrontend(saved);
  }

  // ================= DELETE =================
  async removeSensitive(id: string, user: { company_id: string }) {
    const category = await this.repo.findOne({
      where: { id },
      relations: ["types"],
    });

    if (!category) {
      throw new NotFoundException("Kategori pemasukan tidak ditemukan");
    }

    if (category.companyId !== user.company_id) {
      throw new ForbiddenException("Akses company tidak diizinkan");
    }

    await this.repo.delete({ id });
    return { success: true };
  }
}