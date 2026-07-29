//==============================================================================================
// D:\aruna\apps\api\src\company\accounting\accounting-setting\services\expense-types.service.ts
//==============================================================================================

import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, DataSource } from "typeorm";

import { ExpenseType } from "../entities/expense-type.entity";

@Injectable()
export class ExpenseTypesService {
  constructor(
    @InjectRepository(ExpenseType)
    private readonly repo: Repository<ExpenseType>,
    private readonly dataSource: DataSource,
  ) {}

  private toFrontend(type: ExpenseType) {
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
    throw new BadRequestException("Kategori pengeluaran wajib dipilih");
  }

  if (!payload.name?.trim()) {
    throw new BadRequestException("Nama jenis pengeluaran wajib diisi");
  }

  if (!payload.companyId) {
    throw new BadRequestException("Company tidak terdeteksi");
  }

  const queryRunner = this.dataSource.createQueryRunner();

  await queryRunner.connect();
  await queryRunner.startTransaction();

  try {
    const type = this.repo.create({
      categoryId: payload.categoryId,
      name: payload.name.trim(),
      description: payload.description ?? null,
      companyId: payload.companyId,
      isActive: true,
    });

    const saved = await queryRunner.manager.save(type);

    // ================= CEK KATEGORI =================
    const category = await queryRunner.manager.query(
      `
      SELECT name
      FROM finance.expense_categories
      WHERE id = $1
      LIMIT 1
      `,
      [payload.categoryId],
    );

    if (
      category.length &&
      category[0].name.toLowerCase().includes("belanja aset")
    ) {

      // ================= CARI ASSET CATEGORY =================
      await queryRunner.manager.query(
        `
        INSERT INTO assets.asset_categories
        (
          company_id,
          name,
          description,
          is_active
        )
        VALUES ($1,$2,$3,$4)
        `,
        [
          payload.companyId,
          saved.name,
          saved.description,
          true,
        ],
      );
    }

    await queryRunner.commitTransaction();
    return this.toFrontend(saved);
  } catch (err) {
    await queryRunner.rollbackTransaction();
    throw err;
  } finally {
    await queryRunner.release();
  }
}

  // ================= FIND ONE =================
  async findOne(id: string, companyId: string) {
    const type = await this.repo.findOne({
      where: { id, companyId },
    });

    if (!type) {
      throw new NotFoundException("Jenis pengeluaran tidak ditemukan");
    }
    return this.toFrontend(type);
  }

  // ================= FIND ALL =================
  async findAll(params: {
    companyId: string;
    categoryId?: string;
  }) {
    if (!params.companyId) {
      throw new BadRequestException("Company tidak terdeteksi");
    }
    const rows = await this.repo.find({
      where: {
        companyId: params.companyId,
        ...(params.categoryId ? { categoryId: params.categoryId } : {}),
      },
      order: { createdAt: "ASC" },
    });

    return rows.map((t) => this.toFrontend(t));
  }

  // ================= UPDATE =================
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
      throw new NotFoundException("Jenis pengeluaran tidak ditemukan");
    }
    if (type.companyId !== user.company_id) {
      throw new ForbiddenException("Akses company tidak diizinkan");
    }
    if (payload.name !== undefined) {
      if (!payload.name.trim()) {
        throw new BadRequestException("Nama jenis pengeluaran tidak boleh kosong");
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
      throw new NotFoundException("Jenis pengeluaran tidak ditemukan");
    }
    if (type.companyId !== user.company_id) {
      throw new ForbiddenException("Akses company tidak diizinkan");
    }
    await this.repo.delete({ id });
    return { success: true };
  }
}