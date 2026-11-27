//==============================================================
// apps\api\src\modules\inventory\showcases\showcases.service.ts
//==============================================================

import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";

import { InjectRepository } from "@nestjs/typeorm";

import {
  Repository,
} from "typeorm";

import { ShowcaseEntity } from "./entities/showcase.entity";

import { CreateShowcaseDto } from "./dto/create-showcase.dto";

import { UpdateShowcaseDto } from "./dto/update-showcase.dto";

@Injectable()
export class ShowcasesService {
  constructor(
    @InjectRepository(ShowcaseEntity)
    private repo: Repository<ShowcaseEntity>,
  ) {}

  //========================================================================
  // FIND ALL
  //========================================================================

  async findAll(
    tenantId?: string,
    unitUuid?: string,
    warehouseId?: string,
  ) {
    const isTenant = !!tenantId;
    const isUnit = !!unitUuid;

    if (isTenant === isUnit) {
      throw new BadRequestException(
        "tenantId atau unitUuid wajib diisi salah satu",
      );
    }

    const query = this.repo
      .createQueryBuilder("s")
      .where(
        isTenant
          ? "s.tenant_id = :tenantId"
          : "s.unit_uuid = :unitUuid",
        isTenant
          ? { tenantId }
          : { unitUuid },
      );

    if (warehouseId) {
      query.andWhere(
        "s.warehouse_id = :warehouseId",
        { warehouseId },
      );
    }

    return query
      .orderBy(
        "s.sort_order",
        "ASC",
      )
      .addOrderBy(
        "s.created_at",
        "DESC",
      )
      .getMany();
  }

  //========================================================================
  // FIND ONE
  //========================================================================

  async findOne(
    id: string,
  ) {
    const showcase =
      await this.repo.findOne({
        where: { id },
      });

    if (!showcase) {
      throw new NotFoundException(
        "Showcase not found",
      );
    }

    return showcase;
  }

  //========================================================================
  // CREATE
  //========================================================================

  async create(
    dto: CreateShowcaseDto,
  ) {
    const {
      tenant_id,
      unit_uuid,
    } = dto;

    const isTenant = !!tenant_id;
    const isUnit = !!unit_uuid;

    if (isTenant === isUnit) {
      throw new BadRequestException(
        "Showcase harus memiliki TENANT atau UNIT",
      );
    }

    const warehouse =
      await this.repo.manager.query(
        `
        SELECT
          id,
          tenant_id,
          unit_uuid
        FROM inventory.inventory_warehouses
        WHERE id = $1
        LIMIT 1
        `,
        [dto.warehouse_id],
      );

    if (!warehouse.length) {
      throw new NotFoundException(
        "Warehouse not found",
      );
    }

    const wh = warehouse[0];

    if (
      isTenant &&
      (
        wh.tenant_id !== tenant_id ||
        wh.unit_uuid !== null
      )
    ) {
      throw new BadRequestException(
        "Warehouse tidak sesuai dengan TENANT",
      );
    }

    if (
      isUnit &&
      (
        wh.unit_uuid !== unit_uuid ||
        wh.tenant_id !== null
      )
    ) {
      throw new BadRequestException(
        "Warehouse tidak sesuai dengan UNIT",
      );
    }

    const data = this.repo.create({
      ...dto,

      tenant_id:
        tenant_id ?? null,

      unit_uuid:
        unit_uuid ?? null,

      sort_order:
        dto.sort_order ?? 0,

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
    dto: UpdateShowcaseDto,
  ) {
    const showcase =
      await this.repo.findOne({
        where: { id },
      });

    if (!showcase) {
      throw new NotFoundException(
        "Showcase not found",
      );
    }

    const tenantId =
      dto.tenant_id !== undefined
        ? dto.tenant_id
        : showcase.tenant_id;

    const unitUuid =
      dto.unit_uuid !== undefined
        ? dto.unit_uuid
        : showcase.unit_uuid;

    const isTenant = !!tenantId;
    const isUnit = !!unitUuid;

    if (isTenant === isUnit) {
      throw new BadRequestException(
        "Showcase harus memiliki TENANT atau UNIT",
      );
    }

    if (
      isTenant &&
      unitUuid
    ) {
      throw new BadRequestException(
        "Showcase TENANT tidak boleh memiliki unit_uuid",
      );
    }

    if (
      isUnit &&
      tenantId
    ) {
      throw new BadRequestException(
        "Showcase UNIT tidak boleh memiliki tenant_id",
      );
    }

    const warehouseId =
      dto.warehouse_id !== undefined
        ? dto.warehouse_id
        : showcase.warehouse_id;

    const warehouse =
      await this.repo.manager.query(
        `
        SELECT
          id,
          tenant_id,
          unit_uuid
        FROM inventory.inventory_warehouses
        WHERE id = $1
        LIMIT 1
        `,
        [warehouseId],
      );

    if (!warehouse.length) {
      throw new NotFoundException(
        "Warehouse not found",
      );
    }

    const wh = warehouse[0];

    if (
      isTenant &&
      (
        wh.tenant_id !== tenantId ||
        wh.unit_uuid !== null
      )
    ) {
      throw new BadRequestException(
        "Warehouse tidak sesuai dengan TENANT",
      );
    }

    if (
      isUnit &&
      (
        wh.unit_uuid !== unitUuid ||
        wh.tenant_id !== null
      )
    ) {
      throw new BadRequestException(
        "Warehouse tidak sesuai dengan UNIT",
      );
    }

    Object.assign(showcase, {
      ...dto,

      tenant_id:
        tenantId ?? null,

      unit_uuid:
        unitUuid ?? null,

      warehouse_id:
        warehouseId,

      sort_order:
        dto.sort_order ??
        showcase.sort_order,

      is_active:
        dto.is_active ??
        showcase.is_active,
    });

    return this.repo.save(showcase);
  }

  //========================================================================
  // TOGGLE ACTIVE
  //========================================================================

  async toggleActive(
    id: string,
  ) {
    const showcase =
      await this.repo.findOne({
        where: { id },
      });

    if (!showcase) {
      throw new NotFoundException(
        "Showcase not found",
      );
    }

    showcase.is_active =
      !showcase.is_active;

    await this.repo.save(showcase);

    return {
      success: true,
      is_active:
        showcase.is_active,
    };
  }

  //========================================================================
  // DELETE — PERMANENT
  //========================================================================

  async remove(
    id: string,
  ) {
    const showcase =
      await this.repo.findOne({
        where: { id },
      });

    if (!showcase) {
      throw new NotFoundException(
        "Showcase not found",
      );
    }

    await this.repo.delete(id);

    return {
      success: true,
      message:
        "Showcase berhasil dihapus permanen",
    };
  }
}