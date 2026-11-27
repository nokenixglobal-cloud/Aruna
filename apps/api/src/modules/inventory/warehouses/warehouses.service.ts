//========================================================================
// apps\api\src\modules\inventory\warehouses\warehouses.service.ts
//========================================================================

import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";

import { InjectRepository } from "@nestjs/typeorm";

import {
  Repository,
  DataSource,
} from "typeorm";

import { WarehouseEntity } from "./entities/warehouses.entity";

import { CreateWarehouseDto } from "./dto/create-warehouse.dto";

import { UpdateWarehouseDto } from "./dto/update-warehouse.dto";

@Injectable()
export class WarehousesService {
  constructor(
    @InjectRepository(WarehouseEntity)
    private repo: Repository<WarehouseEntity>,

    private dataSource: DataSource,
  ) {}

  //========================================================================
  // FIND ALL
  //========================================================================

  async findAll(
    tenantId?: string,
    unitUuid?: string,
  ) {
    const isTenant = !!tenantId;
    const isUnit = !!unitUuid;

    if (isTenant === isUnit) {
      throw new BadRequestException(
        "tenantId atau unitUuid wajib diisi salah satu",
      );
    }

    const query = this.repo
      .createQueryBuilder("w")

      .leftJoin(
        "(SELECT * FROM production.population_batches)",
        "pb",
        "pb.warehouse_id = w.id",
      )

      //======================================================================
      // PRODUCT UNIT CONFIGURATION
      //======================================================================

      .leftJoin(
        `(
          SELECT
            id,
            name,
            symbol,
            unit_uuid,
            tenant_id,
            is_active
          FROM inventory.product_units_configuration
        )`,
        "pu",
        isTenant
          ? `
            pu.id = w.product_unit_id
            AND pu.tenant_id = :tenantId
            AND pu.unit_uuid IS NULL
            AND pu.is_active = true
          `
          : `
            pu.id = w.product_unit_id
            AND pu.unit_uuid = :unitUuid
            AND pu.tenant_id IS NULL
            AND pu.is_active = true
          `,
      )

      //======================================================================
      // PRODUCT CATEGORY CONFIGURATION
      //======================================================================

      .leftJoin(
        `(
          SELECT
            id,
            name,
            tenant_id,
            company_id,
            unit_uuid,
            is_active
          FROM inventory.product_categories_configuration
        )`,
        "ac",
        isTenant
          ? `
            ac.id = pb.animal_category_id
            AND ac.tenant_id = :tenantId
            AND ac.company_id IS NULL
            AND ac.unit_uuid IS NULL
            AND ac.is_active = true
          `
          : `
            ac.id = pb.animal_category_id
            AND ac.unit_uuid = :unitUuid
            AND ac.tenant_id IS NULL
            AND ac.is_active = true
          `,
      )

      .select([
        "w.id as id",
        "w.tenant_id as tenant_id",
        "w.unit_uuid as unit_uuid",
        "w.name as name",
        "w.code as code",
        "w.description as description",
        "w.address as address",
        "w.capacity as capacity",
        "w.temperature as temperature",
        "w.product_unit_id as product_unit_id",
        "pu.symbol as product_unit",
        "w.is_active as is_active",
        "w.created_at as created_at",

        "COALESCE(SUM(pb.current_qty), 0) as isi",

        "COALESCE(MAX(ac.name), '-') as animal_category",

        `
        GREATEST(
          w.capacity - COALESCE(SUM(pb.current_qty), 0),
          0
        ) as sisa_slot
        `,
      ]);

    //========================================================================
    // OWNERSHIP FILTER
    //========================================================================

    if (isTenant) {
      query
        .where("w.tenant_id = :tenantId")
        .andWhere("w.unit_uuid IS NULL")
        .setParameter("tenantId", tenantId);
    } else {
      query
        .where("w.unit_uuid = :unitUuid")
        .andWhere("w.tenant_id IS NULL")
        .setParameter("unitUuid", unitUuid);
    }

    return query
      .groupBy("w.id")
      .addGroupBy("pu.symbol")
      .orderBy("w.created_at", "DESC")
      .getRawMany();
  }

  //========================================================================
  // POPULATION DETAIL
  //========================================================================

  async getPopulationDetail(
    warehouseId: string,
  ) {
    return this.dataSource.query(
      `
      SELECT
        at.name AS animal_type,
        pb.entry_date,
        pb.current_qty AS qty,
        pu.symbol AS unit
      FROM production.population_batches pb

      LEFT JOIN inventory.inventory_warehouses w
        ON w.id = pb.warehouse_id

      LEFT JOIN inventory.product_types_configuration at
        ON at.id = pb.animal_type_id
        AND (
          (
            w.tenant_id IS NOT NULL
            AND at.tenant_id = w.tenant_id
            AND at.company_id IS NULL
            AND at.unit_uuid IS NULL
          )
          OR
          (
            w.unit_uuid IS NOT NULL
            AND at.tenant_id IS NULL
            AND at.unit_uuid = w.unit_uuid
          )
        )
        AND at.is_active = true

      LEFT JOIN inventory.product_units_configuration pu
        ON pu.id = pb.product_unit_id
        AND pu.is_active = true

      WHERE pb.warehouse_id = $1
        AND pb.current_qty > 0

      ORDER BY
        pb.entry_date DESC,
        at.name ASC
      `,
      [warehouseId],
    );
  }

  //========================================================================
  // CREATE
  //========================================================================

  async create(
    dto: CreateWarehouseDto,
  ) {
    const {
      tenant_id,
      unit_uuid,
    } = dto;

    const isTenant = !!tenant_id;
    const isUnit = !!unit_uuid;

    if (isTenant === isUnit) {
      throw new BadRequestException(
        "Warehouse harus memiliki TENANT atau UNIT",
      );
    }

    const data = this.repo.create({
      ...dto,

      tenant_id:
        tenant_id ?? null,

      unit_uuid:
        unit_uuid ?? null,

      capacity:
        dto.capacity ?? 0,

      temperature:
        dto.temperature ?? null,

      product_unit_id:
        dto.product_unit_id ?? null,

      is_active:
        dto.is_active ?? true,
    });

    return this.repo.save(data);
  }

  //========================================================================
  // UPDATE
  //========================================================================

  async update(
    id: string,
    dto: UpdateWarehouseDto,
  ) {
    const wh = await this.repo.findOne({
      where: { id },
    });

    if (!wh) {
      throw new NotFoundException(
        "Warehouse not found",
      );
    }

    // Ownership hanya diubah jika dikirim.
    const tenantId =
      dto.tenant_id !== undefined
        ? dto.tenant_id
        : wh.tenant_id;

    const unitUuid =
      dto.unit_uuid !== undefined
        ? dto.unit_uuid
        : wh.unit_uuid;

    const isTenant = !!tenantId;
    const isUnit = !!unitUuid;

    if (isTenant === isUnit) {
      throw new BadRequestException(
        "Warehouse harus memiliki TENANT atau UNIT",
      );
    }

    if (isTenant && unitUuid) {
      throw new BadRequestException(
        "Warehouse TENANT tidak boleh memiliki unit_uuid",
      );
    }

    if (isUnit && tenantId) {
      throw new BadRequestException(
        "Warehouse UNIT tidak boleh memiliki tenant_id",
      );
    }

    Object.assign(wh, {
      ...dto,

      tenant_id:
        tenantId ?? null,

      unit_uuid:
        unitUuid ?? null,

      capacity:
        dto.capacity ?? wh.capacity,

      temperature:
        dto.temperature ?? wh.temperature,

      product_unit_id:
        dto.product_unit_id ??
        wh.product_unit_id,
    });

    return this.repo.save(wh);
  }

  //========================================================================
  // DELETE
  //========================================================================

  async remove(
    id: string,
  ) {
    const wh = await this.repo.findOne({
      where: { id },
    });

    if (!wh) {
      throw new NotFoundException(
        "Warehouse not found",
      );
    }

    await this.repo.delete(id);

    return {
      success: true,
    };
  }
}

