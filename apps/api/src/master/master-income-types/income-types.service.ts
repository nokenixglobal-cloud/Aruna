//================================================================
// apps\api\src\master\master-income-types\income-types.service.ts
//================================================================

import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { InjectRepository } from "@nestjs/typeorm";

import {
  Repository,
} from "typeorm";

import { IncomeType } from "./entities/income-type.entity";

import { IncomeCategory } from "../master-income-categories/entities/income-category.entity";

import { CreateIncomeTypeDto } from "./dto/create-income-type.dto";

import { UpdateIncomeTypeDto } from "./dto/update-income-type.dto";


/* =====================================================
   SERVICE
===================================================== */

@Injectable()
export class IncomeTypesService {

  constructor(

    @InjectRepository(IncomeType)
    private readonly repo:
      Repository<IncomeType>,

    @InjectRepository(IncomeCategory)
    private readonly categoryRepo:
      Repository<IncomeCategory>,

  ) {}


  /* ===================================================
     FRONTEND NORMALIZER
  =================================================== */

  private toFrontend(
    type: IncomeType,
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
    dto: CreateIncomeTypeDto,
  ) {

    const categoryId =
      dto.categoryId;

    const name =
      dto.name?.trim();


    if (!categoryId) {

      throw new BadRequestException(
        "Kategori pendapatan wajib dipilih",
      );
    }


    if (!name) {

      throw new BadRequestException(
        "Nama jenis pendapatan wajib diisi",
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
        "Kategori pendapatan tidak ditemukan atau tidak aktif",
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
        `Jenis pendapatan "${name}" sudah tersedia pada kategori "${category.name}"`,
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

        isActive:
          true,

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
          createdAt:
            "ASC",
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
        "ID jenis pendapatan tidak tersedia",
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
        "Jenis pendapatan tidak ditemukan",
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

    dto: UpdateIncomeTypeDto,
  ) {

    if (!id) {

      throw new BadRequestException(
        "ID jenis pendapatan tidak tersedia",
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
        "Jenis pendapatan tidak ditemukan",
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

            isActive:
              true,
          },

        });


      if (!category) {

        throw new NotFoundException(
          "Kategori pendapatan tidak ditemukan atau tidak aktif",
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
          "Nama jenis pendapatan tidak boleh kosong",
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
          name:
            type.name,
        },

      });


    if (
      duplicate &&
      duplicate.id !== id
    ) {

      throw new BadRequestException(
        `Jenis pendapatan "${type.name}" sudah tersedia pada kategori tersebut`,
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
        "ID jenis pendapatan tidak tersedia",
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
        "Jenis pendapatan tidak ditemukan",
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