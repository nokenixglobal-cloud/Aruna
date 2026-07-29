//======================================================================
// D:\aruna\apps\api\src\assets\asset-status\asset-status.service.ts
//======================================================================

import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, IsNull } from "typeorm";

import { AssetStatus } from "./entities/asset-status.entity";
import { CreateAssetStatusDto } from "./dto/create-asset-status.dto";

@Injectable()
export class AssetStatusService {
  constructor(
    @InjectRepository(AssetStatus)
    private repo: Repository<AssetStatus>,
  ) {}

  async create(dto: CreateAssetStatusDto) {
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
    return { message: "Status deleted" };
  }
}