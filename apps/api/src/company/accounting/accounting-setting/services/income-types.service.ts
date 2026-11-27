//====================================================================================
// apps\api\src\company\accounting\accounting-setting\services\income-types.service.ts
//====================================================================================

import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from "@nestjs/common";

import {
  InjectRepository,
} from "@nestjs/typeorm";

import {
  Repository,
  DataSource,
} from "typeorm";

import { IncomeType } from "../entities/income-type.entity";

import { IncomeCategory } from "../entities/income-category.entity";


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

    private readonly dataSource:
      DataSource,

  ) {}


  /* =====================================================
     HELPER
  ===================================================== */

  private toFrontend(
    type: IncomeType,
  ) {

    return {
      ...type,

      is_active:
        type.isActive,

      master_type_id:
        type.masterTypeId,
    };
  }


  /* =====================================================
     CREATE
  ===================================================== */

  async create(
    payload: {
      categoryId: string;
      name: string;
      description?: string | null;
      companyId: string;
      masterTypeId?: string | null;
    },
  ) {

    if (!payload.categoryId) {
      throw new BadRequestException(
        "Kategori pemasukan wajib dipilih",
      );
    }

    if (!payload.name?.trim()) {
      throw new BadRequestException(
        "Nama jenis pemasukan wajib diisi",
      );
    }

    if (!payload.companyId) {
      throw new BadRequestException(
        "Company tidak terdeteksi",
      );
    }


    /* ===============================================
       CEK CATEGORY
    =============================================== */

    const category =
      await this.categoryRepo.findOne({
        where: {
          id:
            payload.categoryId,

          companyId:
            payload.companyId,

          isActive:
            true,
        },
      });


    if (!category) {
      throw new NotFoundException(
        "Kategori pemasukan tidak ditemukan atau tidak aktif",
      );
    }


    /* ===============================================
       CREATE
    =============================================== */

    const type =
      this.repo.create({

        categoryId:
          payload.categoryId,

        name:
          payload.name.trim(),

        description:
          payload.description ?? null,

        companyId:
          payload.companyId,

        masterTypeId:
          payload.masterTypeId ?? null,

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


  /* =====================================================
     FIND ONE
  ===================================================== */

  async findOne(
    id: string,
    companyId: string,
  ) {

    if (!companyId) {
      throw new BadRequestException(
        "Company tidak terdeteksi",
      );
    }


    const type =
      await this.repo.findOne({

        where: {
          id,
          companyId,
        },

      });


    if (!type) {
      throw new NotFoundException(
        "Jenis pemasukan tidak ditemukan",
      );
    }


    return this.toFrontend(
      type,
    );
  }


  /* =====================================================
     FIND ALL
  ===================================================== */

  async findAll(
    params: {
      companyId: string;
      categoryId?: string;
    },
  ) {

    if (!params.companyId) {
      throw new BadRequestException(
        "Company tidak terdeteksi",
      );
    }


    const rows =
      await this.repo.find({

        where: {
          companyId:
            params.companyId,

          ...(params.categoryId
            ? {
                categoryId:
                  params.categoryId,
              }
            : {}),
        },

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


  /* =====================================================
     UPDATE / TOGGLE
  ===================================================== */

  async updateSensitive(
    id: string,

    payload: {
      categoryId?: string;
      name?: string;
      description?: string | null;
      is_active?: boolean;
      masterTypeId?: string | null;
    },

    user: {
      company_id: string;
    },
  ) {

    if (!user?.company_id) {
      throw new BadRequestException(
        "Company tidak terdeteksi",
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
        "Jenis pemasukan tidak ditemukan",
      );
    }


    /* ===============================================
       COMPANY SECURITY
    =============================================== */

    if (
      type.companyId !==
      user.company_id
    ) {
      throw new ForbiddenException(
        "Akses company tidak diizinkan",
      );
    }


    /* ===============================================
       CATEGORY
    =============================================== */

    if (
      payload.categoryId !==
      undefined
    ) {

      if (
        !payload.categoryId.trim()
      ) {
        throw new BadRequestException(
          "Kategori pemasukan wajib dipilih",
        );
      }


      const category =
        await this.categoryRepo.findOne({
          where: {
            id:
              payload.categoryId,

            companyId:
              user.company_id,

            isActive:
              true,
          },
        });


      if (!category) {
        throw new NotFoundException(
          "Kategori pemasukan tidak ditemukan atau tidak aktif",
        );
      }


      type.categoryId =
        payload.categoryId;
    }


    /* ===============================================
       NAME
    =============================================== */

    if (
      payload.name !==
      undefined
    ) {

      if (
        !payload.name.trim()
      ) {
        throw new BadRequestException(
          "Nama jenis pemasukan tidak boleh kosong",
        );
      }


      type.name =
        payload.name.trim();
    }


    /* ===============================================
       DESCRIPTION
    =============================================== */

    if (
      payload.description !==
      undefined
    ) {

      type.description =
        payload.description;
    }


    /* ===============================================
       ACTIVE STATUS
    =============================================== */

    if (
      payload.is_active !==
      undefined
    ) {

      type.isActive =
        payload.is_active;
    }


    /* ===============================================
       MASTER REFERENCE
    =============================================== */

    if (
      payload.masterTypeId !==
      undefined
    ) {

      type.masterTypeId =
        payload.masterTypeId;
    }


    const saved =
      await this.repo.save(
        type,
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

    if (!user?.company_id) {
      throw new BadRequestException(
        "Company tidak terdeteksi",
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
        "Jenis pemasukan tidak ditemukan",
      );
    }


    /* ===============================================
       COMPANY SECURITY
    =============================================== */

    if (
      type.companyId !==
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
      id,
    };
  }

}