//=============================================================================
// D:\aruna\apps\api\src\marketplace\product-classes\product-classes.service.ts
//=============================================================================

import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ProductClass } from "./entities/product-class.entity";
import { CreateProductClassDto } from "./dto/create-product-class.dto";
import { UpdateProductClassDto } from "./dto/update-product-class.dto";

@Injectable()
export class ProductClassesService {
  constructor(
    @InjectRepository(ProductClass)
    private repo: Repository<ProductClass>
  ) {}

  findAll() {
    return this.repo.find({ order: { created_at: "DESC" } });
  }

  async findOne(id: string) {
    const data = await this.repo.findOne({ where: { id } });
    if (!data) throw new NotFoundException("Product class tidak ditemukan");
    return data;
  }

  create(dto: CreateProductClassDto) {
    const entity = this.repo.create(dto);
    return this.repo.save(entity);
  }

  async update(id: string, dto: UpdateProductClassDto) {
    const data = await this.findOne(id);
    Object.assign(data, dto);
    return this.repo.save(data);
  }

  async remove(id: string) {
    const data = await this.findOne(id);
    return this.repo.remove(data);
  }

  async toggleActive(id: string) {
    const data = await this.findOne(id);
    data.is_active = !data.is_active;
    return this.repo.save(data);
  }
}
