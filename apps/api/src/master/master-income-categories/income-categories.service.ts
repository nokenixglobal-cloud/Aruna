//==========================================================================
// apps\api\src\master\master-income-categories\income-categories.service.ts
//==========================================================================

import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { InjectRepository } from "@nestjs/typeorm";

import { Repository } from "typeorm";

import { IncomeCategory } from "./entities/income-category.entity";

import { IncomeType } from "../master-income-types/entities/income-type.entity";

import { CreateIncomeCategoryDto } from "./dto/create-income-category.dto";

import { UpdateIncomeCategoryDto } from "./dto/update-income-category.dto";


/* =====================================================
   SERVICE
===================================================== */

@Injectable()
export class IncomeCategoriesService {

  constructor(

    @InjectRepository(IncomeCategory)
    private readonly repo:
      Repository<IncomeCategory>,

    @InjectRepository(IncomeType)
    private readonly typeRepo:
      Repository<IncomeType>,

  ) {}


  /* ===================================================
     FRONTEND NORMALIZER
  =================================================== */

  private toFrontend(
    category: IncomeCategory,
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
    dto: CreateIncomeCategoryDto,
  ) {

    const name =
      dto.name?.trim();

    if (!name) {

      throw new BadRequestException(
        "Nama kategori pendapatan wajib diisi",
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
        `Kategori pendapatan "${name}" sudah tersedia`,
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
        "ID kategori pendapatan tidak tersedia",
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
        "Kategori pendapatan tidak ditemukan",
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

    dto: UpdateIncomeCategoryDto,
  ) {

    if (!id) {

      throw new BadRequestException(
        "ID kategori pendapatan tidak tersedia",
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
        "Kategori pendapatan tidak ditemukan",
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
          "Nama kategori pendapatan tidak boleh kosong",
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
          `Kategori pendapatan "${name}" sudah tersedia`,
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
        "ID kategori pendapatan tidak tersedia",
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
        "Kategori pendapatan tidak ditemukan",
      );
    }


    /* ================================================
       CEK MASTER TYPE
       
       Jangan hapus kategori yang masih
       memiliki jenis pendapatan.
    ================================================ */

    const typeCount =
      await this.typeRepo.count({
        where: {
          categoryId:
            category.id,
        },
      });


    if (typeCount > 0) {

      throw new BadRequestException(
        "Kategori tidak dapat dihapus karena masih memiliki jenis pendapatan",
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