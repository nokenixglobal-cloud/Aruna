//==================================================================
// apps\api\src\master\master-expense-types\expense-types.service.ts
//==================================================================

import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { InjectRepository } from "@nestjs/typeorm";
import {
  Repository,
} from "typeorm";

import { ExpenseType } from "./entities/expense-type.entity";
import { ExpenseCategory } from "../master-expense-categories/entities/expense-category.entity";

import { CreateExpenseTypeDto } from "./dto/create-expense-type.dto";
import { UpdateExpenseTypeDto } from "./dto/update-expense-type.dto";

/* =====================================================
   SERVICE
===================================================== */

@Injectable()
export class ExpenseTypesService {
  constructor(
    @InjectRepository(ExpenseType)
    private readonly repo: Repository<ExpenseType>,

    @InjectRepository(ExpenseCategory)
    private readonly categoryRepo: Repository<ExpenseCategory>,
  ) {}

  /* ===================================================
     FRONTEND NORMALIZER
  =================================================== */

  private toFrontend(
    type: ExpenseType,
  ) {
    return {
      ...type,

      categoryId:
        type.categoryId,

      is_active:
        type.isActive,
    };
  }

  /* ===================================================
     CREATE
  =================================================== */

  async create(
    dto: CreateExpenseTypeDto,
  ) {
    const categoryId =
      dto.categoryId;

    const name =
      dto.name?.trim();

    if (!categoryId) {
      throw new BadRequestException(
        "Kategori pengeluaran wajib dipilih",
      );
    }

    if (!name) {
      throw new BadRequestException(
        "Nama jenis pengeluaran wajib diisi",
      );
    }

    /* ================================================
       CEK CATEGORY
    ================================================ */

    const category =
      await this.categoryRepo.findOne({
        where: {
          id: categoryId,
          isActive: true,
        },
      });

    if (!category) {
      throw new NotFoundException(
        "Kategori pengeluaran tidak ditemukan atau tidak aktif",
      );
    }

    /* ================================================
       CEK DUPLIKAT
    ================================================ */

    const existing =
      await this.repo.findOne({
        where: {
          categoryId,
          name,
        },
      });

    if (existing) {
      throw new BadRequestException(
        `Jenis pengeluaran "${name}" sudah tersedia pada kategori "${category.name}"`,
      );
    }

    /* ================================================
       CREATE
    ================================================ */

    const type =
      this.repo.create({
        categoryId,

        name,

        description:
          dto.description?.trim() ||
          null,

        isActive: true,
      });

    const saved =
      await this.repo.save(
        type,
      );

    return this.toFrontend(
      saved,
    );
  }

  /* ===================================================
     FIND ALL
  =================================================== */

  async findAll(
    categoryId?: string,
  ) {
    const where =
      categoryId
        ? {
            categoryId,
          }
        : {};

    const rows =
      await this.repo.find({
        where,

        relations: [
          "category",
        ],

        order: {
          createdAt: "ASC",
        },
      });

    return rows.map(
      (type) =>
        this.toFrontend(
          type,
        ),
    );
  }

  /* ===================================================
     FIND ONE
  =================================================== */

  async findOne(
    id: string,
  ) {
    if (!id) {
      throw new BadRequestException(
        "ID jenis pengeluaran tidak tersedia",
      );
    }

    const type =
      await this.repo.findOne({
        where: {
          id,
        },

        relations: [
          "category",
        ],
      });

    if (!type) {
      throw new NotFoundException(
        "Jenis pengeluaran tidak ditemukan",
      );
    }

    return this.toFrontend(
      type,
    );
  }

  /* ===================================================
     UPDATE
  =================================================== */

  async update(
    id: string,
    dto: UpdateExpenseTypeDto,
  ) {
    if (!id) {
      throw new BadRequestException(
        "ID jenis pengeluaran tidak tersedia",
      );
    }

    const type =
      await this.repo.findOne({
        where: {
          id,
        },
      });

    if (!type) {
      throw new NotFoundException(
        "Jenis pengeluaran tidak ditemukan",
      );
    }

    /* ================================================
       CATEGORY
    ================================================ */

    let categoryId =
      type.categoryId;

    if (
      dto.categoryId !==
      undefined
    ) {
      const category =
        await this.categoryRepo.findOne({
          where: {
            id:
              dto.categoryId,
            isActive: true,
          },
        });

      if (!category) {
        throw new NotFoundException(
          "Kategori pengeluaran tidak ditemukan atau tidak aktif",
        );
      }

      categoryId =
        dto.categoryId;

      type.categoryId =
        dto.categoryId;
    }

    /* ================================================
       NAME
    ================================================ */

    if (
      dto.name !==
      undefined
    ) {
      const name =
        dto.name.trim();

      if (!name) {
        throw new BadRequestException(
          "Nama jenis pengeluaran tidak boleh kosong",
        );
      }

      type.name =
        name;
    }

    /* ================================================
       DESCRIPTION
    ================================================ */

    if (
      dto.description !==
      undefined
    ) {
      type.description =
        dto.description?.trim() ||
        null;
    }

    /* ================================================
       STATUS
    ================================================ */

    if (
      dto.is_active !==
      undefined
    ) {
      type.isActive =
        dto.is_active;
    }

    /* ================================================
       CEK DUPLIKAT SETELAH UPDATE
    ================================================ */

    const duplicate =
      await this.repo.findOne({
        where: {
          categoryId,
          name: type.name,
        },
      });

    if (
      duplicate &&
      duplicate.id !== id
    ) {
      throw new BadRequestException(
        `Jenis pengeluaran "${type.name}" sudah tersedia pada kategori tersebut`,
      );
    }

    /* ================================================
       SAVE
    ================================================ */

    const saved =
      await this.repo.save(
        type,
      );

    return this.toFrontend(
      saved,
    );
  }

  /* ===================================================
     DELETE
  =================================================== */

  async remove(
    id: string,
  ) {
    if (!id) {
      throw new BadRequestException(
        "ID jenis pengeluaran tidak tersedia",
      );
    }

    const type =
      await this.repo.findOne({
        where: {
          id,
        },
      });

    if (!type) {
      throw new NotFoundException(
        "Jenis pengeluaran tidak ditemukan",
      );
    }

    await this.repo.delete({
      id,
    });

    return {
      success: true,
      id,
    };
  }
}

