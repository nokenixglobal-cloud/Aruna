//========================================================================
// D:\aruna\apps\api\src\modules\inventory\warehouses\warehouses.service.ts
//========================================================================

import {
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { InjectRepository } from "@nestjs/typeorm";
import { Repository, DataSource } from "typeorm";

import { WarehouseEntity } from "./entities/warehouses.entity";
import { CreateWarehouseDto } from "./dto/create-warehouse.dto";
import { UpdateWarehouseDto } from "./dto/update-warehouse.dto";

@Injectable()
export class WarehousesService {
  constructor(
    @InjectRepository(WarehouseEntity)
    private repo: Repository<WarehouseEntity>,
    private dataSource: DataSource
  ) {}

  async findAll(unitUuid: string) {
    return this.repo
      .createQueryBuilder("w")
      .leftJoin(
        "(SELECT * FROM production.population_batches)",
        "pb",
        "pb.warehouse_id = w.id"
      )
      .leftJoin(
        "(SELECT id, name, symbol FROM inventory.product_units)",
        "pu",
        "pu.id = w.product_unit_id"
      )

      .leftJoin(
        "(SELECT id, name FROM inventory.product_categories)",
        "ac",
        "ac.id = pb.animal_category_id"
      )      
      .select([
        "w.id as id",
        "w.unit_uuid as unit_uuid",
        "w.name as name",
        "w.code as code",
        "w.type as type",
        "w.address as address",
        "w.capacity as capacity",
        "w.temperature as temperature",
        "w.product_unit_id as product_unit_id",
        "pu.symbol as product_unit",
        "w.is_active as is_active",
        "w.created_at as created_at",

        "COALESCE(SUM(pb.current_qty),0) as isi",
        "COALESCE(MAX(ac.name), '-') as animal_category",
        `
        GREATEST(
          w.capacity - COALESCE(SUM(pb.current_qty),0),
          0
        ) as sisa_slot
        `,
      ])
      .where("w.unit_uuid = :unitUuid", {
        unitUuid,
      })
      .groupBy("w.id")
      .addGroupBy("pu.symbol")
      .orderBy("w.created_at", "DESC")
      .getRawMany();
  }

    async getPopulationDetail(
    warehouseId: string
  ) {
    return this.dataSource.query(`
      SELECT
        at.name AS animal_type,
        pb.entry_date,
        pb.current_qty AS qty,
        pu.symbol AS unit
      FROM production.population_batches pb

      LEFT JOIN inventory.product_types at
        ON at.id = pb.animal_type_id

      LEFT JOIN inventory.product_units pu
        ON pu.id = pb.product_unit_id

      WHERE pb.warehouse_id = $1
        AND pb.current_qty > 0

      ORDER BY
        pb.entry_date DESC,
        at.name ASC
    `, [warehouseId]);
  }

  async create(
    unitUuid: string,
    dto: CreateWarehouseDto
  ) {
    if (!unitUuid)
      throw new Error(
        "unit_uuid wajib"
      );

    const data =
      this.repo.create({
        ...dto,
        unit_uuid: unitUuid,
        capacity:
          dto.capacity ?? 0,
        temperature:
          dto.temperature ?? null,
        product_unit_id:
          dto.product_unit_id ??
          null,
        is_active:
          dto.is_active ?? true,
      });

    return this.repo.save(data);
  }

  async update(
    id: string,
    dto: UpdateWarehouseDto
  ) {
    const wh =
      await this.repo.findOne({
        where: { id },
      });

    if (!wh)
      throw new NotFoundException(
        "Warehouse not found"
      );

    Object.assign(wh, {
      ...dto,
      capacity:
        dto.capacity ??
        wh.capacity,
      temperature:
        dto.temperature ??
        wh.temperature,
      product_unit_id:
        dto.product_unit_id ??
        wh.product_unit_id,
    });

    return this.repo.save(wh);
  }

  async remove(id: string) {
    await this.repo.delete(id);

    return {
      success: true,
    };
  }
}