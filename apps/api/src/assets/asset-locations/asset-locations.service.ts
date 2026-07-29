//========================================================================
// D:\aruna\apps\api\src\assets\asset-locations\asset-locations.service.ts
//========================================================================

import {
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { AssetLocation } from "./entities/asset-location.entity";

@Injectable()
export class AssetLocationsService {

  constructor(
    @InjectRepository(AssetLocation)
    private readonly repo: Repository<AssetLocation>,
  ) {}

  async findAll(companyId: string) {
    return this.repo.find({
      where: {
        company_id: companyId,
      },
      order: {
        name: "ASC",
      },
    });
  }

  async findOne(
    id: string,
    companyId: string,
  ) {
    const item = await this.repo.findOne({
      where: {
        id,
        company_id: companyId,
      },
    });

    if (!item) {
      throw new NotFoundException(
        "Lokasi asset tidak ditemukan",
      );
    }

    return item;
  }

  async create(
    companyId: string,
    data: Partial<AssetLocation>,
  ) {
    const item = this.repo.create({
      ...data,
      company_id: companyId,
    });

    return this.repo.save(item);
  }

  async update(
    id: string,
    companyId: string,
    data: Partial<AssetLocation>,
  ) {
    await this.findOne(id, companyId);

    await this.repo.update(
      {
        id,
        company_id: companyId,
      },
      {
        ...data,
      },
    );

    return this.findOne(id, companyId);
  }

  async setActive(
    id: string,
    companyId: string,
    isActive: boolean,
  ) {
    await this.findOne(id, companyId);

    await this.repo.update(
      {
        id,
        company_id: companyId,
      },
      {
        is_active: isActive,
      },
    );

    return this.findOne(id, companyId);
  }

  async remove(
    id: string,
    companyId: string,
  ) {
    await this.findOne(id, companyId);

    const result = await this.repo.delete({
      id,
      company_id: companyId,
    });

    if (!result.affected) {
      throw new NotFoundException(
        "Lokasi asset tidak ditemukan",
      );
    }

    return {
      success: true,
      message: "Lokasi asset berhasil dihapus",
    };
  }

}