//================================================================================
// apps/api/src/master/master-brands/brands.service.ts
//================================================================================

import {
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import {
  InjectRepository,
} from "@nestjs/typeorm";

import {
  Repository,
} from "typeorm";

import {
  BrandEntity,
} from "./entities/brand.entity";

import {
  CreateBrandDto,
} from "./dto/create-brand.dto";

import {
  UpdateBrandDto,
} from "./dto/update-brand.dto";

@Injectable()
export class BrandsService {
  constructor(
    @InjectRepository(BrandEntity)
    private readonly repo: Repository<BrandEntity>,
  ) {}

  // =====================================================
  // FIND ALL
  // =====================================================

  async findAll() {
    return this.repo.find({
      order: {
        name: "ASC",
      },
    });
  }

  // =====================================================
  // FIND ONE
  // =====================================================

  async findOne(id: string) {
    const brand =
      await this.repo.findOne({
        where: {
          id,
        },
      });

    if (!brand) {
      throw new NotFoundException(
        "Brand tidak ditemukan",
      );
    }

    return brand;
  }

  // =====================================================
  // CREATE
  // =====================================================

  async create(
    dto: CreateBrandDto,
  ) {
    const brand =
      this.repo.create({
        ...dto,
      });

    return this.repo.save(
      brand,
    );
  }

  // =====================================================
  // UPDATE
  // =====================================================

  async update(
    id: string,
    dto: UpdateBrandDto,
  ) {
    const brand =
      await this.repo.findOne({
        where: {
          id,
        },
      });

    if (!brand) {
      throw new NotFoundException(
        "Brand tidak ditemukan",
      );
    }

    Object.assign(
      brand,
      dto,
    );

    return this.repo.save(
      brand,
    );
  }

  // =====================================================
  // TOGGLE
  // =====================================================

  async toggle(
    id: string,
  ) {
    const brand =
      await this.repo.findOne({
        where: {
          id,
        },
      });

    if (!brand) {
      throw new NotFoundException(
        "Brand tidak ditemukan",
      );
    }

    brand.is_active =
      !brand.is_active;

    return this.repo.save(
      brand,
    );
  }

  // =====================================================
  // REMOVE
  // =====================================================

  async remove(
    id: string,
  ) {
    const brand =
      await this.repo.findOne({
        where: {
          id,
        },
      });

    if (!brand) {
      throw new NotFoundException(
        "Brand tidak ditemukan",
      );
    }

    return this.repo.remove(
      brand,
    );
  }
}