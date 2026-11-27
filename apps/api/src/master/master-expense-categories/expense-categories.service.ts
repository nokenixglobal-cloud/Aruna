//============================================================================
// apps\api\src\master\master-expense-categories\expense-categories.service.ts
//============================================================================

import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { ExpenseCategory } from "./entities/expense-category.entity";

import { CreateExpenseCategoryDto } from "./dto/create-expense-category.dto";
import { UpdateExpenseCategoryDto } from "./dto/update-expense-category.dto";
import { ExpenseType } from "../master-expense-types/entities/expense-type.entity";

/* =====================================================
   SERVICE
===================================================== */

@Injectable()
export class ExpenseCategoriesService {
	constructor(
		@InjectRepository(ExpenseCategory)
		private readonly repo: Repository<ExpenseCategory>,

		@InjectRepository(ExpenseType)
		private readonly typeRepo: Repository<ExpenseType>,
	) {}

  /* ===================================================
     FRONTEND NORMALIZER
  =================================================== */

  private toFrontend(
    category: ExpenseCategory,
  ) {
    return {
      ...category,

      is_active:
        category.isActive,

      types:
        Array.isArray(
          category.types,
        )
          ? category.types.map(
              (type: any) => ({
                ...type,

                is_active:
                  type.isActive,
              }),
            )
          : [],
    };
  }

  /* ===================================================
     CREATE
  =================================================== */

  async create(
    dto: CreateExpenseCategoryDto,
  ) {
    const name =
      dto.name?.trim();

    if (!name) {
      throw new BadRequestException(
        "Nama kategori pengeluaran wajib diisi",
      );
    }

    /* ================================================
       CEK DUPLIKAT MASTER
    ================================================ */

    const existing =
      await this.repo.findOne({
        where: {
          name,
        },
      });

    if (existing) {
      throw new BadRequestException(
        `Kategori pengeluaran "${name}" sudah tersedia`,
      );
    }

    /* ================================================
       CREATE
    ================================================ */

    const category =
      this.repo.create({
        name,

        description:
          dto.description?.trim() ||
          null,

        isActive: true,
      });

    const saved =
      await this.repo.save(
        category,
      );

    return this.toFrontend(
      saved,
    );
  }

  /* ===================================================
     FIND ALL
  =================================================== */

  async findAll() {
    const rows =
      await this.repo
        .createQueryBuilder(
          "category",
        )
        .leftJoinAndSelect(
          "category.types",
          "type",
        )
        .orderBy(
          "category.createdAt",
          "ASC",
        )
        .addOrderBy(
          "type.createdAt",
          "ASC",
        )
        .getMany();

    return rows.map(
      (category) =>
        this.toFrontend(
          category,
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
        "ID kategori tidak tersedia",
      );
    }

    const category =
      await this.repo.findOne({
        where: {
          id,
        },
        relations: [
          "types",
        ],
      });

    if (!category) {
      throw new NotFoundException(
        "Kategori pengeluaran tidak ditemukan",
      );
    }

    return this.toFrontend(
      category,
    );
  }

  /* ===================================================
     UPDATE
  =================================================== */

  async update(
    id: string,
    dto: UpdateExpenseCategoryDto,
  ) {
    if (!id) {
      throw new BadRequestException(
        "ID kategori tidak tersedia",
      );
    }

    const category =
      await this.repo.findOne({
        where: {
          id,
        },
      });

    if (!category) {
      throw new NotFoundException(
        "Kategori pengeluaran tidak ditemukan",
      );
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
          "Nama kategori pengeluaran tidak boleh kosong",
        );
      }

      const duplicate =
        await this.repo.findOne({
          where: {
            name,
          },
        });

      if (
        duplicate &&
        duplicate.id !== id
      ) {
        throw new BadRequestException(
          `Kategori pengeluaran "${name}" sudah tersedia`,
        );
      }

      category.name =
        name;
    }

    /* ================================================
       DESCRIPTION
    ================================================ */

    if (
      dto.description !==
      undefined
    ) {
      category.description =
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
      category.isActive =
        dto.is_active;
    }

    /* ================================================
       SAVE
    ================================================ */

    const saved =
      await this.repo.save(
        category,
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
        "ID kategori tidak tersedia",
      );
    }

    const category =
      await this.repo.findOne({
        where: {
          id,
        },
      });

    if (!category) {
      throw new NotFoundException(
        "Kategori pengeluaran tidak ditemukan",
      );
    }

    /* ================================================
       CEK MASTER TYPE
       Jangan hapus kategori yang masih
       memiliki jenis pengeluaran.
    ================================================ */

		const typeCount =
			await this.typeRepo.count({
				where: {
					categoryId: category.id,
				},
			});

		if (typeCount > 0) {
			throw new BadRequestException(
				"Kategori tidak dapat dihapus karena masih memiliki jenis pengeluaran",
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

