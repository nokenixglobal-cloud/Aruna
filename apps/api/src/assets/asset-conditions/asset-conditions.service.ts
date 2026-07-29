//======================================================================
// D:\aruna\apps\api\src\assets\asset_conditions\asset-conditions.service.ts
//======================================================================

import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, IsNull } from "typeorm";

import { AssetCondition } from "./entities/asset-condition.entity";
import { CreateAssetConditionDto } from "./dto/create-asset-condition.dto";

@Injectable()
export class AssetConditionsService {
  constructor(
    @InjectRepository(AssetCondition)
    private repo: Repository<AssetCondition>,
  ) {}

  async create(dto: CreateAssetConditionDto) {
    const data = this.repo.create(dto);
    return this.repo.save(data);
  }

  async findAll(companyId?: string) {
    if (companyId) {
      return this.repo.find({
        where: [
          { company_id: companyId },
          { company_id: IsNull() },
        ],
        order: { name: "ASC" },
      });
    }

    return this.repo.find({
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
    return { message: "Condition deleted" };
  }

}