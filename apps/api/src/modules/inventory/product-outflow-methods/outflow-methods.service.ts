//=============================================================================
// D:\aruna\apps\api\src\modules\inventory\product-outflow-methods\outflow-methods.service.ts
//=============================================================================

import {
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { OutflowMethodEntity } from "./entities/outflow-methods.entity";
import { CreateOutflowMethodDto } from "./dto/create-outflow-method.dto";
import { UpdateOutflowMethodDto } from "./dto/update-outflow-method.dto";

@Injectable()
export class OutflowMethodsService {
  constructor(
    @InjectRepository(OutflowMethodEntity)
    private repo: Repository<OutflowMethodEntity>
  ) {}

  async findAll(unitUuid: string) {
    return this.repo
      .createQueryBuilder("x")
      .where(
        `
        deleted_at IS NULL
        AND
        (
          scope = 'system'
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
    dto: CreateOutflowMethodDto
  ) {
    const data = this.repo.create({
      ...dto,
      code: dto.code.trim().toUpperCase(),
      name: dto.name.trim(),
      description:
        dto.description?.trim(),
      scope: "unit",
      unit_uuid: unitUuid,
      is_active:
        dto.is_active ?? true,
      sort_order:
        dto.sort_order ?? 0,
    });

    return this.repo.save(data);
  }

  async update(
    id: string,
    dto: UpdateOutflowMethodDto
  ) {
    const row =
      await this.repo.findOne({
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
    const row =
      await this.repo.findOne({
        where: { id },
      });

    if (!row)
      throw new NotFoundException(
        "Data not found"
      );

    row.is_active =
      !row.is_active;
    row.updated_at =
      new Date();

    return this.repo.save(row);
  }

  async remove(id: string) {
    const row =
      await this.repo.findOne({
        where: { id },
      });

    if (!row)
      throw new NotFoundException(
        "Data not found"
      );

    row.deleted_at =
      new Date();
    row.updated_at =
      new Date();

    await this.repo.save(row);

    return {
      success: true,
    };
  }
}