//==========================================================================================
// apps\api\src\company\accounting\accounting-setting\services\expense-categories.service.ts
//==========================================================================================

import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from "@nestjs/common";

import { InjectRepository } from "@nestjs/typeorm";
import {
  Repository,
  DataSource,
} from "typeorm";

import { ExpenseCategory } from "../entities/expense-category.entity";
import { ExpenseType } from "../entities/expense-type.entity";
import { UpdateExpenseCategoryDto } from "../dto/update-expense-category.dto";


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

    private readonly dataSource: DataSource,
  ) {}


  /* =====================================================
     HELPER
  ===================================================== */

  private toFrontend(
    category: ExpenseCategory,
  ) {

    return {
      ...category,

      is_active:
        category.isActive,

      master_category_id:
        category.masterCategoryId,

      types:
        Array.isArray(category.types)
          ? category.types.map(
              (type: ExpenseType) => ({
                ...type,

                is_active:
                  type.isActive,

                master_type_id:
                  type.masterTypeId,
              }),
            )
          : [],
    };
  }


  /* =====================================================
     CREATE
  ===================================================== */

  async create(
    payload: {
      name: string;
      description?: string | null;
      companyId: string;
      masterCategoryId?: string | null;
    },
  ) {

    if (!payload.name?.trim()) {
      throw new BadRequestException(
        "Nama kategori pengeluaran wajib diisi",
      );
    }

    if (!payload.companyId) {
      throw new BadRequestException(
        "Company tidak terdeteksi",
      );
    }

    const category =
      this.repo.create({
        name:
          payload.name.trim(),

        description:
          payload.description ?? null,

        companyId:
          payload.companyId,

        masterCategoryId:
          payload.masterCategoryId ?? null,

        isActive:
          true,
      });

    const saved =
      await this.repo.save(
        category,
      );

    return this.toFrontend(
      saved,
    );
  }


  /* =====================================================
     FIND ALL
  ===================================================== */

  async findAll(
    companyId: string,
  ) {

    if (!companyId) {
      throw new BadRequestException(
        "Company tidak terdeteksi",
      );
    }

    const rows =
      await this.repo
        .createQueryBuilder(
          "category",
        )

        .leftJoinAndSelect(
          "category.types",
          "type",
          "type.companyId = :companyId",
          {
            companyId,
          },
        )

        .where(
          "category.companyId = :companyId",
          {
            companyId,
          },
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


  /* =====================================================
     FIND ONE
  ===================================================== */

  async findOne(
    id: string,
    companyId: string,
  ) {

    const category =
      await this.repo.findOne({
        where: {
          id,
          companyId,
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


  /* =====================================================
     CHECK DEFAULT MASTER
     
     true  = masih ada master yang belum digunakan
     false = semua master sudah digunakan
  ===================================================== */

  async getDefaultStatus(
    companyId: string,
  ) {

    if (!companyId) {
      throw new BadRequestException(
        "Company tidak terdeteksi",
      );
    }

    const availableCategories =
      await this.dataSource.query(
        `
        SELECT COUNT(*)::int AS count
        FROM master.expense_categories mc
        WHERE mc.is_active = true
        AND NOT EXISTS (
          SELECT 1
          FROM finance.expense_categories cc
          WHERE cc.company_id = $1
          AND cc.master_category_id = mc.id
        )
        `,
        [
          companyId,
        ],
      );

    const categoryCount =
      Number(
        availableCategories?.[0]?.count ??
        0,
      );

    return {
      available:
        categoryCount > 0,

      availableCategories:
        categoryCount,
    };
  }


  /* =====================================================
     USE DEFAULT MASTER
     
     Hanya mengambil master yang belum digunakan
  ===================================================== */

  async useDefault(
    companyId: string,
  ) {

    if (!companyId) {
      throw new BadRequestException(
        "Company tidak terdeteksi",
      );
    }

    const queryRunner =
      this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {

      /* ===============================================
         LOAD MASTER CATEGORIES
      =============================================== */

      const masterCategories =
        await queryRunner.manager.query(
          `
          SELECT
            id,
            name,
            description,
            is_active
          FROM master.expense_categories
          WHERE is_active = true
          ORDER BY created_at ASC
          `,
        );


      if (
        !masterCategories.length
      ) {

        await queryRunner.rollbackTransaction();

        return {
          success: true,
          addedCategories: 0,
          addedTypes: 0,
          available: false,
        };
      }


      let addedCategories =
        0;

      let addedTypes =
        0;


      /* ===============================================
         PROCESS CATEGORY
      =============================================== */

      for (
        const masterCategory
        of masterCategories
      ) {

        const existingCategory =
          await queryRunner.manager.findOne(
            ExpenseCategory,
            {
              where: {
                companyId,
                masterCategoryId:
                  masterCategory.id,
              },
            },
          );


        let companyCategory:
          ExpenseCategory;


        /* =============================================
           CATEGORY BELUM ADA
        ============================================= */

        if (!existingCategory) {

          companyCategory =
            queryRunner.manager.create(
              ExpenseCategory,
              {
                companyId,

                masterCategoryId:
                  masterCategory.id,

                name:
                  masterCategory.name,

                description:
                  masterCategory.description ??
                  null,

                isActive:
                  masterCategory.is_active ??
                  true,
              },
            );

          companyCategory =
            await queryRunner.manager.save(
              ExpenseCategory,
              companyCategory,
            );

          addedCategories++;

        } else {

          companyCategory =
            existingCategory;
        }


        /* =============================================
           LOAD MASTER TYPES
        ============================================= */

        const masterTypes =
          await queryRunner.manager.query(
            `
            SELECT
              id,
              name,
              description,
              is_active
            FROM master.expense_types
            WHERE category_id = $1
            AND is_active = true
            ORDER BY created_at ASC
            `,
            [
              masterCategory.id,
            ],
          );


        /* =============================================
           CREATE MISSING TYPES
        ============================================= */

        for (
          const masterType
          of masterTypes
        ) {

          const existingType =
            await queryRunner.manager.findOne(
              ExpenseType,
              {
                where: {
                  companyId,

                  masterTypeId:
                    masterType.id,
                },
              },
            );


          if (existingType) {
            continue;
          }


          const companyType =
            queryRunner.manager.create(
              ExpenseType,
              {
                companyId,

                categoryId:
                  companyCategory.id,

                masterTypeId:
                  masterType.id,

                name:
                  masterType.name,

                description:
                  masterType.description ??
                  null,

                isActive:
                  masterType.is_active ??
                  true,
              },
            );


          await queryRunner.manager.save(
            ExpenseType,
            companyType,
          );

          addedTypes++;
        }
      }


      /* ===============================================
         COMMIT
      =============================================== */

      await queryRunner.commitTransaction();


      /* ===============================================
         CHECK REMAINING DEFAULT
      =============================================== */

      const status =
        await this.getDefaultStatus(
          companyId,
        );


      return {
        success: true,

        addedCategories,

        addedTypes,

        available:
          status.available,

        availableCategories:
          status.availableCategories,
      };

    } catch (error) {

      await queryRunner.rollbackTransaction();

      throw error;

    } finally {

      await queryRunner.release();
    }
  }


  /* =====================================================
     UPDATE / TOGGLE
  ===================================================== */

  async updateSensitive(
    id: string,
    dto: UpdateExpenseCategoryDto,
    user: {
      company_id: string;
    },
  ) {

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

    if (
      category.companyId !==
      user.company_id
    ) {
      throw new ForbiddenException(
        "Akses company tidak diizinkan",
      );
    }


    if (
      dto.name !== undefined
    ) {

      if (
        !dto.name.trim()
      ) {
        throw new BadRequestException(
          "Nama kategori tidak boleh kosong",
        );
      }

      category.name =
        dto.name.trim();
    }


    if (
      dto.description !== undefined
    ) {

      category.description =
        dto.description;
    }


    if (
      dto.is_active !== undefined
    ) {

      category.isActive =
        dto.is_active;
    }


    const saved =
      await this.repo.save(
        category,
      );

    return this.toFrontend(
      saved,
    );
  }


  /* =====================================================
     DELETE
  ===================================================== */

  async removeSensitive(
    id: string,
    user: {
      company_id: string;
    },
  ) {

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

    if (
      category.companyId !==
      user.company_id
    ) {
      throw new ForbiddenException(
        "Akses company tidak diizinkan",
      );
    }


    await this.repo.delete({
      id,
    });


    return {
      success: true,
    };
  }

}