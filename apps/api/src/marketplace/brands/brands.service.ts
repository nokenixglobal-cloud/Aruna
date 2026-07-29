//===========================================================
// D:\aruna\apps\api\src\marketplace\brands\brands.service.ts
//===========================================================

import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { BrandsEntity, BrandScope } from "./entities/brands.entity";

import { CreateBrandDto } from "./dto/create-brand.dto";
import { UpdateBrandDto } from "./dto/update-brand.dto";

@Injectable()
export class BrandsService {
  constructor(
    @InjectRepository(BrandsEntity)
    private repo: Repository<BrandsEntity>,
  ) {}

  /* ================= SYSTEM ================= */

  findAll() {
    return this.repo.find({
      where: { scope: BrandScope.SYSTEM },
      order: { name: "ASC" },
    });
  }

  async create(dto: CreateBrandDto, unitId?: string) {
    const brand = this.repo.create({
      ...dto,
      scope: unitId ? BrandScope.UNIT : BrandScope.SYSTEM,
      unit_uuid: unitId ?? null,
    });

    return this.repo.save(brand);
  }

  async update(id: string, dto: UpdateBrandDto) {
    const brand = await this.repo.findOne({
      where: { id, scope: BrandScope.SYSTEM },
    });

    if (!brand) {
      throw new NotFoundException("Brand tidak ditemukan");
    }

    Object.assign(brand, dto);
    return this.repo.save(brand);
  }

  async toggle(id: string) {
    const brand = await this.repo.findOne({
      where: { id, scope: BrandScope.SYSTEM },
    });

    if (!brand) {
      throw new NotFoundException("Brand tidak ditemukan");
    }

    brand.is_active = !brand.is_active;
    return this.repo.save(brand);
  }

  async remove(id: string) {
    const brand = await this.repo.findOne({
      where: { id, scope: BrandScope.SYSTEM },
    });

    if (!brand) {
      throw new NotFoundException("Brand tidak ditemukan");
    }

    return this.repo.remove(brand);
  }

  /* ================= UNIT ================= */

  async findForUnit(unitId: string) {
    return this.repo
      .createQueryBuilder("b")
      .where(
        `(b.scope = :systemScope OR (b.scope = :unitScope AND b.unit_uuid = :unitId))`
      )
      .setParameters({
        systemScope: BrandScope.SYSTEM,
        unitScope: BrandScope.UNIT,
        unitId,
      })
      .orderBy("b.name", "ASC")
      .getMany();
  }

  /* ================= CREATE (UNIT) ================= */

  async createForUnit(
    unitId: string,
    dto: CreateBrandDto
  ) {
    const brand = this.repo.create({
      ...dto,
      scope: BrandScope.UNIT,
      unit_uuid: unitId,
    });

    return this.repo.save(brand);
  }

  /* ================= UPDATE (UNIT) ================= */

  async updateForUnit(
    unitId: string,
    id: string,
    dto: UpdateBrandDto
  ) {
    const brand = await this.repo.findOne({
      where: {
        id,
        scope: BrandScope.UNIT,
        unit_uuid: unitId,
      },
    });

    if (!brand) {
      throw new NotFoundException("Brand tidak ditemukan");
    }

    Object.assign(brand, dto);
    return this.repo.save(brand);
  }

  /* ================= TOGGLE (UNIT) ================= */

  async toggleForUnit(
    unitId: string,
    id: string,
  ) {
    const brand = await this.repo.findOne({
      where: {
        id,
        scope: BrandScope.UNIT,
        unit_uuid: unitId,
      },
    });

    if (!brand) {
      throw new NotFoundException("Brand tidak ditemukan");
    }

    brand.is_active = !brand.is_active;
    return this.repo.save(brand);
  }

  /* ================= REMOVE (UNIT) ================= */

  async removeForUnit(
    unitId: string,
    id: string
  ) {
    const brand = await this.repo.findOne({
      where: {
        id,
        scope: BrandScope.UNIT,
        unit_uuid: unitId,
      },
    });

    if (!brand) {
      throw new NotFoundException("Brand tidak ditemukan");
    }

    return this.repo.remove(brand);
  }
}