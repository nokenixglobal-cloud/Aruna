//=============================================================================
// D:\aruna\apps\api\src\modules\inventory\product-outflow-reasons\outflow-reasons.service.ts
//=============================================================================

import {
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { OutflowReasonEntity } from "./entities/outflow-reasons.entity";
import { CreateOutflowReasonDto } from "./dto/create-outflow-reason.dto";
import { UpdateOutflowReasonDto } from "./dto/update-outflow-reason.dto";

@Injectable()
export class OutflowReasonsService {
  constructor(
    @InjectRepository(OutflowReasonEntity)
    private repo: Repository<OutflowReasonEntity>
  ) {}

  async findAll(unitUuid: string) {
    return this.repo
      .createQueryBuilder("x")
      .where(
        `
        deleted_at IS NULL
        AND
        (
          (scope = 'system')
          OR
          (scope = 'unit' AND unit_uuid = :unitUuid)
        )
        `,
        { unitUuid }
      )
      .orderBy("x.sort_order", "ASC")
      .addOrderBy("x.name", "ASC")
      .getMany();
  }

  async create(
    unitUuid: string,
    dto: CreateOutflowReasonDto
  ) {
    const data = this.repo.create({
      ...dto,
      code: dto.code.trim().toUpperCase(),
      name: dto.name.trim(),
      unit_uuid: unitUuid,
      scope: "unit",
      is_active: dto.is_active ?? true,
      sort_order: dto.sort_order ?? 0,
    });

    return this.repo.save(data);
  }

  async update(
    id: string,
    dto: UpdateOutflowReasonDto
  ) {
    const row = await this.repo.findOne({
      where: { id },
    });

    if (!row)
      throw new NotFoundException(
        "Data not found"
      );

    Object.assign(row, dto, {
      updated_at: new Date(),
    });

    return this.repo.save(row);
  }

  async toggle(id: string) {
    const row = await this.repo.findOne({
      where: { id },
    });

    if (!row)
      throw new NotFoundException(
        "Data not found"
      );

    row.is_active = !row.is_active;
    row.updated_at = new Date();

    return this.repo.save(row);
  }

  async remove(id: string) {
    const row = await this.repo.findOne({
      where: { id },
    });

    if (!row)
      throw new NotFoundException(
        "Data not found"
      );

    row.deleted_at = new Date();
    row.updated_at = new Date();

    await this.repo.save(row);

    return {
      success: true,
    };
  }
}