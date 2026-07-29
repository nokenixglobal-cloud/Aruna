//=========================================================================================
// D:\aruna\apps\api\src\assets\asset-condition-history\asset-condition-history.service.ts
//=========================================================================================

import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { AssetConditionHistory } from "./entities/asset-condition-history.entity";

@Injectable()
export class AssetConditionHistoryService {

  constructor(
    @InjectRepository(AssetConditionHistory)
    private repo: Repository<AssetConditionHistory>
  ) {}

  async create(dto: any, companyId: string) {
    const data = this.repo.create({
      ...dto,
      company_id: companyId
    });

    return this.repo.save(data);
  }

  async findByAsset(assetId: string) {
    return this.repo.find({
      where: { asset_id: assetId },
      order: { tanggal: "DESC" }
    });
  }
}