//===================================================================================================
// D:\aruna\apps\api\src\company\accounting\accounting-setting\services\expense-categories.service.ts
//===================================================================================================

import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { ExpenseCategory } from "../entities/expense-category.entity";
import { UpdateExpenseCategoryDto } from "../dto/update-expense-category.dto";

@Injectable()
export class ExpenseCategoriesService {
  constructor(
    @InjectRepository(ExpenseCategory)
    private readonly repo: Repository<ExpenseCategory>,
  ) {}

  // ================= HELPER =================
  private toFrontend(category: ExpenseCategory) {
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
      throw new BadRequestException("Nama kategori pengeluaran wajib diisi");
    }

    if (!payload.companyId) {
      throw new BadRequestException("Company tidak terdeteksi");
    }

    const category = this.repo.create({
      name: payload.name.trim(),
      description: payload.description ?? null,
      companyId: payload.companyId,
      isActive: true,
    });

    const saved = await this.repo.save(category);
    return this.toFrontend(saved);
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
      throw new NotFoundException("Kategori pengeluaran tidak ditemukan");
    }

    return this.toFrontend(category);
  }

  // ================= UPDATE / TOGGLE =================
  async updateSensitive(
    id: string,
    dto: UpdateExpenseCategoryDto,
    user: { company_id: string },
  ) {
    const category = await this.repo.findOne({
      where: { id },
      relations: ["types"],
    });

    if (!category) {
      throw new NotFoundException("Kategori pengeluaran tidak ditemukan");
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
      category.isActive = dto.is_active;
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
      throw new NotFoundException("Kategori pengeluaran tidak ditemukan");
    }

    if (category.companyId !== user.company_id) {
      throw new ForbiddenException("Akses company tidak diizinkan");
    }

    await this.repo.delete({ id });
    return { success: true };
  }
}