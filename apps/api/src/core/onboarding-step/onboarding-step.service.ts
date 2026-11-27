//=============================================================
// apps\api\src\core\onboarding-step\onboarding-step.service.ts
//=============================================================

import {
  Injectable,
} from "@nestjs/common";

import {
  InjectRepository,
} from "@nestjs/typeorm";

import {
  Repository,
} from "typeorm";

import {
  OnboardingStepEntity,
} from "./entities/onboarding-step.entity";

import {
  CreateOnboardingStepDto,
} from "./dto/create-onboarding-step.dto";

import {
  UpdateOnboardingStepDto,
} from "./dto/update-onboarding-step.dto";

@Injectable()
export class OnboardingStepService {

  constructor(
    @InjectRepository(
      OnboardingStepEntity,
    )
    private readonly repo:
      Repository<OnboardingStepEntity>,
  ) {}

  /* =====================================================
     CREATE
  ===================================================== */

  async create(
    dto: CreateOnboardingStepDto,
  ) {

    const entity =
      this.repo.create({
        ...dto,
        company_type_kode:
          dto.company_type_kode ?? null,
        bidang_usaha_id:
          dto.bidang_usaha_id ?? null,
        description:
          dto.description ?? null,
      });

    return this.repo.save(entity);
  }

  /* =====================================================
     LIST
  ===================================================== */

  async findAll() {

    return this.repo.find({
      order: {
        order_number: "ASC",
      },
    });
  }

  /* =====================================================
     DETAIL
  ===================================================== */

  async findOne(
    id: string,
  ) {

    return this.repo.findOne({
      where: {
        id,
      },
    });
  }

  /* =====================================================
     UPDATE
  ===================================================== */

  async update(
    id: string,
    dto: UpdateOnboardingStepDto,
  ) {

    await this.repo.update(
      id,
      dto,
    );

    return this.findOne(id);
  }

  /* =====================================================
     DELETE
  ===================================================== */

  async remove(
    id: string,
  ) {

    return this.repo.delete(id);
  }

  /* =====================================================
     ONBOARDING CONTEXT
     
     Prioritas:
     1. company type
     2. bidang usaha
     3. kombinasi keduanya
     4. umum
  ===================================================== */

  async getForContext(
    companyTypeKode?: string,
    bidangUsahaId?: string,
  ) {

    const qb =
      this.repo
        .createQueryBuilder("step")
        .where(
          "step.is_active = :active",
          {
            active: true,
          },
        );

    if (
      companyTypeKode
    ) {

      qb.andWhere(
        `
        (
          step.company_type_kode IS NULL
          OR step.company_type_kode = :companyTypeKode
        )
        `,
        {
          companyTypeKode,
        },
      );

    }

    if (
      bidangUsahaId
    ) {

      qb.andWhere(
        `
        (
          step.bidang_usaha_id IS NULL
          OR step.bidang_usaha_id = :bidangUsahaId
        )
        `,
        {
          bidangUsahaId,
        },
      );

    }

    return qb
      .orderBy(
        "step.order_number",
        "ASC",
      )
      .getMany();
  }
}