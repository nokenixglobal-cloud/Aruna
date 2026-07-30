// ================================================
// apps\api\src\modules\inventory\population-source\population-source.service.ts
// ================================================
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, IsNull } from "typeorm";

import { PopulationSource } from "./entities/population-source.entity";
import { CreatePopulationSourceDto } from "./dto/create-population-source.dto";
import { UpdatePopulationSourceDto } from "./dto/update-population-source.dto";

@Injectable()
export class PopulationSourceService {
  constructor(
    @InjectRepository(PopulationSource)
    private readonly repo: Repository<PopulationSource>,
  ) {}

  findAll(unitId: string) {
    return this.repo.find({
      where: {
        unit_uuid: unitId,
        deleted_at: IsNull(),
      },
      order: {
        sort_order: "ASC",
        name: "ASC",
      },
    });
  }

  async create(
    unitId: string,
    dto: CreatePopulationSourceDto,
  ) {
    const data = this.repo.create({
      ...dto,
      unit_uuid: unitId,
      code: dto.code.toUpperCase(),
    });

    return this.repo.save(data);
  }

  async update(
    id: string,
    dto: UpdatePopulationSourceDto,
  ) {
    await this.repo.update(id, dto);
    return this.repo.findOneBy({ id });
  }

  async toggle(
    id: string,
    is_active: boolean,
  ) {
    await this.repo.update(id, { is_active });
    return true;
  }

  async remove(id: string) {
    await this.repo.update(id, {
      deleted_at: new Date(),
    });

    return true;
  }
}