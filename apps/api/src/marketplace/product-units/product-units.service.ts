//=========================================================================
// D:\aruna\apps\api\src\marketplace\product-units\product-units.service.ts
//=========================================================================

import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import {
  ProductUnitEntity,
  ProductUnitScope,
} from "./entities/product-unit.entity";

import { CreateProductUnitDto } from "./dto/create-product-unit.dto";
import { UpdateProductUnitDto } from "./dto/update-product-unit.dto";

@Injectable()
export class ProductUnitsService {
  constructor(
    @InjectRepository(ProductUnitEntity)
    private repo: Repository<ProductUnitEntity>,
  ) {}

  /* ================= SYSTEM ================= */

  findAll() {
    return this.repo.find({
      where: { scope: ProductUnitScope.SYSTEM },
      order: { name: "ASC" },
    });
  }

  async create(dto: CreateProductUnitDto, unitId?: string) {
    const unit = this.repo.create({
      ...dto,
      scope: unitId ? ProductUnitScope.UNIT : ProductUnitScope.SYSTEM,
      unit_uuid: unitId ?? null,
    });

    return this.repo.save(unit);
  }

  async update(id: string, dto: UpdateProductUnitDto) {
    const unit = await this.repo.findOne({
      where: { id, scope: ProductUnitScope.SYSTEM },
    });

    if (!unit) {
      throw new NotFoundException("Satuan tidak ditemukan");
    }

    Object.assign(unit, dto);
    return this.repo.save(unit);
  }

  async toggle(id: string) {
    const unit = await this.repo.findOne({
      where: { id, scope: ProductUnitScope.SYSTEM },
    });

    if (!unit) {
      throw new NotFoundException("Satuan tidak ditemukan");
    }

    unit.is_active = !unit.is_active;
    return this.repo.save(unit);
  }

  async remove(id: string) {
    const unit = await this.repo.findOne({
      where: { id, scope: ProductUnitScope.SYSTEM },
    });

    if (!unit) {
      throw new NotFoundException("Satuan tidak ditemukan");
    }

    return this.repo.remove(unit);
  }

  /* ================= UNIT ================= */

  async findForUnit(unitId: string) {
    return this.repo
      .createQueryBuilder("u")
      .where(
        `(u.scope = :systemScope OR (u.scope = :unitScope AND u.unit_uuid = :unitId))`
      )
      .setParameters({
        systemScope: ProductUnitScope.SYSTEM,
        unitScope: ProductUnitScope.UNIT,
        unitId,
      })
      .orderBy("u.name", "ASC")
      .getMany();
  }

  /* ================= CREATE (UNIT) ================= */

  async createForUnit(
    unitId: string,
    dto: CreateProductUnitDto
  ) {
    const unit = this.repo.create({
      ...dto,
      scope: ProductUnitScope.UNIT,
      unit_uuid: unitId,
    });

    return this.repo.save(unit);
  }

  /* ================= UPDATE (UNIT) ================= */

  async updateForUnit(
    unitId: string,
    id: string,
    dto: UpdateProductUnitDto
  ) {
    const unit = await this.repo.findOne({
      where: {
        id,
        scope: ProductUnitScope.UNIT,
        unit_uuid: unitId,
      },
    });

    if (!unit) {
      throw new NotFoundException("Satuan tidak ditemukan");
    }

    Object.assign(unit, dto);
    return this.repo.save(unit);
  }

  /* ================= TOGGLE (UNIT) ================= */

  async toggleForUnit(
    unitId: string,
    id: string,
  ) {
    const unit = await this.repo.findOne({
      where: {
        id,
        scope: ProductUnitScope.UNIT,
        unit_uuid: unitId,
      },
    });

    if (!unit) {
      throw new NotFoundException("Satuan tidak ditemukan");
    }

    unit.is_active = !unit.is_active;
    return this.repo.save(unit);
  }

  /* ================= REMOVE (UNIT) ================= */

  async removeForUnit(
    unitId: string,
    id: string
  ) {
    const unit = await this.repo.findOne({
      where: {
        id,
        scope: ProductUnitScope.UNIT,
        unit_uuid: unitId,
      },
    });

    if (!unit) {
      throw new NotFoundException("Satuan tidak ditemukan");
    }

    return this.repo.remove(unit);
  }
}