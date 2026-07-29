//======================================================================
// D:\aruna\apps\api\src\assets\asset-categories\asset-categories.service.ts
//======================================================================

import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { AssetCategory } from "./entities/asset-category.entity";
import { CreateAssetCategoryDto } from "./dto/create-asset-category.dto";

@Injectable()
export class AssetCategoriesService {

  constructor(
    @InjectRepository(AssetCategory)
    private repo: Repository<AssetCategory>,
  ) {}

  async create(dto: CreateAssetCategoryDto) {
    const category = this.repo.create(dto);
    return this.repo.save(category);
  }

  async findAll(companyId: string) {
    return this.repo.find({
      where: {
        company_id: companyId,
        is_active: true,
      },
      order: { name: "ASC" },
    });
  }

  async findOne(id: string) {
    return this.repo.findOne({
      where: { id },
    });
  }

  async remove(id: string) {
    await this.repo.delete(id);
    return { message: "Category deleted" };
  }
}