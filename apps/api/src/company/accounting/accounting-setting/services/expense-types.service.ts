//=====================================================================================
// apps\api\src\company\accounting\accounting-setting\services\expense-types.service.ts
//=====================================================================================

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

import { ExpenseType } from "../entities/expense-type.entity";


/* =====================================================
   SERVICE
===================================================== */

@Injectable()
export class ExpenseTypesService {

  constructor(
    @InjectRepository(ExpenseType)
    private readonly repo: Repository<ExpenseType>,

    private readonly dataSource: DataSource,
  ) {}


  /* =====================================================
     HELPER
  ===================================================== */

  private toFrontend(
    type: ExpenseType,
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
        "Kategori pengeluaran wajib dipilih",
      );
    }

    if (!payload.name?.trim()) {
      throw new BadRequestException(
        "Nama jenis pengeluaran wajib diisi",
      );
    }

    if (!payload.companyId) {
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
         CREATE TYPE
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
        await queryRunner.manager.save(
          type,
        );


      /* ===============================================
         CEK CATEGORY
      =============================================== */

      const category =
        await queryRunner.manager.query(
          `
          SELECT
            name
          FROM finance.expense_categories
          WHERE id = $1
          AND company_id = $2
          LIMIT 1
          `,
          [
            payload.categoryId,
            payload.companyId,
          ],
        );


      /* ===============================================
         ASSET CATEGORY
         
         Tetap mempertahankan behaviour lama.
      =============================================== */

      if (
        category.length &&
        category[0].name
          .toLowerCase()
          .includes("belanja aset")
      ) {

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


      /* ===============================================
         COMMIT
      =============================================== */

      await queryRunner.commitTransaction();


      return this.toFrontend(
        saved,
      );

    } catch (err) {

      await queryRunner.rollbackTransaction();

      throw err;

    } finally {

      await queryRunner.release();
    }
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
        "Jenis pengeluaran tidak ditemukan",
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
     UPDATE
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
        "Jenis pengeluaran tidak ditemukan",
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
      payload.categoryId !== undefined
    ) {

      if (
        !payload.categoryId.trim()
      ) {
        throw new BadRequestException(
          "Kategori pengeluaran wajib dipilih",
        );
      }

      type.categoryId =
        payload.categoryId;
    }


    /* ===============================================
       NAME
    =============================================== */

    if (
      payload.name !== undefined
    ) {

      if (
        !payload.name.trim()
      ) {
        throw new BadRequestException(
          "Nama jenis pengeluaran tidak boleh kosong",
        );
      }

      type.name =
        payload.name.trim();
    }


    /* ===============================================
       DESCRIPTION
    =============================================== */

    if (
      payload.description !== undefined
    ) {

      type.description =
        payload.description;
    }


    /* ===============================================
       ACTIVE STATUS
    =============================================== */

    if (
      payload.is_active !== undefined
    ) {

      type.isActive =
        payload.is_active;
    }


    /* ===============================================
       MASTER REFERENCE
       
       Biasanya hanya digunakan saat
       konfigurasi data default.
    =============================================== */

    if (
      payload.masterTypeId !== undefined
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
        "Jenis pengeluaran tidak ditemukan",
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
    };
  }

}

