//=======================================================================================
// apps/api/src/company/accounting/tax-types/tax-types.service.ts
//=======================================================================================

import {
  Injectable,
  BadRequestException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { TaxType } from "./entities/tax-type.entity";
import { CreateTaxTypeDto } from "./dto/create-tax-type.dto";
import { UpdateTaxTypeDto } from "./dto/update-tax-type.dto";

@Injectable()
export class TaxTypesService {
  constructor(
    @InjectRepository(TaxType)
    private readonly taxTypeRepo: Repository<TaxType>,
  ) {}

  /* =========================================================
     CREATE TAX TYPE
  ========================================================= */

  async create(
    companyId: string,
    dto: CreateTaxTypeDto,
  ) {
    const existing =
      await this.taxTypeRepo.findOne({
        where: {
          companyId,
          code: dto.code,
        },
      });

    if (existing) {
      throw new BadRequestException(
        "Kode pajak sudah digunakan",
      );
    }

    const taxType =
      this.taxTypeRepo.create({
        companyId,

        code: dto.code,
        category: dto.category,
        type: dto.type,
        name: dto.name,

        rate: dto.rate,

        description:
          dto.description ?? null,

        isActive:
          dto.is_active !== undefined
            ? dto.is_active
            : true,
      });

    return this.taxTypeRepo.save(
      taxType,
    );
  }

  /* =========================================================
     LIST TAX TYPES
  ========================================================= */

  async findAll(
    companyId: string,
  ) {
    return this.taxTypeRepo.find({
      where: {
        companyId,
      },
      order: {
        category: "ASC",
        name: "ASC",
      },
    });
  }

  /* =========================================================
     GET TAX TYPE
  ========================================================= */

  async findOne(
    companyId: string,
    id: string,
  ) {
    const taxType =
      await this.taxTypeRepo.findOne({
        where: {
          id,
          companyId,
        },
      });

    if (!taxType) {
      throw new BadRequestException(
        "Data jenis pajak tidak ditemukan",
      );
    }

    return taxType;
  }

  /* =========================================================
     UPDATE TAX TYPE
  ========================================================= */

  async update(
    companyId: string,
    id: string,
    dto: UpdateTaxTypeDto,
  ) {
    const taxType =
      await this.findOne(
        companyId,
        id,
      );

    if (
      dto.code &&
      dto.code !== taxType.code
    ) {
      const existing =
        await this.taxTypeRepo.findOne({
          where: {
            companyId,
            code: dto.code,
          },
        });

      if (existing) {
        throw new BadRequestException(
          "Kode pajak sudah digunakan",
        );
      }
    }

    Object.assign(taxType, {
      ...(dto.code !== undefined && {
        code: dto.code,
      }),

      ...(dto.category !== undefined && {
        category: dto.category,
      }),

      ...(dto.type !== undefined && {
        type: dto.type,
      }),

      ...(dto.name !== undefined && {
        name: dto.name,
      }),

      ...(dto.rate !== undefined && {
        rate: dto.rate,
      }),

      ...(dto.description !== undefined && {
        description: dto.description,
      }),

      ...(dto.is_active !== undefined && {
        isActive: dto.is_active,
      }),
    });

    return this.taxTypeRepo.save(
      taxType,
    );
  }

  /* =========================================================
     DELETE TAX TYPE
  ========================================================= */

  async remove(
    companyId: string,
    id: string,
  ) {
    const taxType =
      await this.findOne(
        companyId,
        id,
      );

    await this.taxTypeRepo.remove(
      taxType,
    );

    return {
      success: true,
    };
  }
}