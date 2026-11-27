//=========================================================================
// apps\api\src\master\master-product-units\product-units.service.ts
//=========================================================================

import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { ProductUnitEntity } from "./entities/product-unit.entity";
import { CreateProductUnitDto } from "./dto/create-product-unit.dto";
import { UpdateProductUnitDto } from "./dto/update-product-unit.dto";

@Injectable()
export class ProductUnitsService {
  constructor(
    @InjectRepository(ProductUnitEntity)
    private readonly repo: Repository<ProductUnitEntity>,
  ) {}

  async findAll() {
    return this.repo.find({
      order: {
        name: "ASC",
      },
    });
  }

  async findOne(id: string) {
    const unit = await this.repo.findOne({
      where: { id },
    });

    if (!unit) {
      throw new NotFoundException("Satuan tidak ditemukan");
    }

    return unit;
  }

  async create(dto: CreateProductUnitDto) {
    const unit = this.repo.create({
      ...dto,
    });

    return this.repo.save(unit);
  }

  async update(id: string, dto: UpdateProductUnitDto) {
    const unit = await this.repo.findOne({
      where: { id },
    });

    if (!unit) {
      throw new NotFoundException("Satuan tidak ditemukan");
    }

    Object.assign(unit, dto);

    return this.repo.save(unit);
  }

  async toggle(id: string) {
    const unit = await this.repo.findOne({
      where: { id },
    });

    if (!unit) {
      throw new NotFoundException("Satuan tidak ditemukan");
    }

    unit.is_active = !unit.is_active;

    return this.repo.save(unit);
  }

  async remove(id: string) {
    const unit = await this.repo.findOne({
      where: { id },
    });

    if (!unit) {
      throw new NotFoundException("Satuan tidak ditemukan");
    }

    return this.repo.remove(unit);
  }
}