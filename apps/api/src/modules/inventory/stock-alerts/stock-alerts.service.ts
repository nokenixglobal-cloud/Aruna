//====================================================================
// apps\api\src\modules\inventory\stock-alerts\stock-alerts.service.ts
//====================================================================

import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { InjectRepository } from "@nestjs/typeorm";

import {
  Repository,
} from "typeorm";

import { StockAlert } from "./entities/stock-alert.entity";

import { CreateStockAlertDto } from "./dto/create-stock-alert.dto";

import { UpdateStockAlertDto } from "./dto/update-stock-alert.dto";

@Injectable()
export class StockAlertsService {
  constructor(
    @InjectRepository(StockAlert)
    private readonly repo: Repository<StockAlert>,
  ) {}

  private validateScope(
    tenantId?: string | null,
    unitUuid?: string | null,
  ) {
    const hasTenant = !!tenantId;
    const hasUnit = !!unitUuid;

    if (hasTenant === hasUnit) {
      throw new BadRequestException(
        "Stock alert harus memiliki TENANT atau UNIT",
      );
    }
  }

  async findAll(
    tenantId?: string,
    unitUuid?: string,
    productId?: string,
    variantId?: string,
    warehouseId?: string,
  ) {
    this.validateScope(
      tenantId,
      unitUuid,
    );

    const qb =
      this.repo
        .createQueryBuilder("alert")
        .where(
          tenantId
            ? "alert.tenant_id = :tenantId"
            : "alert.unit_uuid = :unitUuid",
          tenantId
            ? { tenantId }
            : { unitUuid },
        );

    if (tenantId) {
      qb.andWhere(
        "alert.unit_uuid IS NULL",
      );
    } else {
      qb.andWhere(
        "alert.tenant_id IS NULL",
      );
    }

    if (productId) {
      qb.andWhere(
        "alert.product_id = :productId",
        { productId },
      );
    }

    if (variantId) {
      qb.andWhere(
        "alert.variant_id = :variantId",
        { variantId },
      );
    }

    if (warehouseId) {
      qb.andWhere(
        "alert.warehouse_id = :warehouseId",
        { warehouseId },
      );
    }

    return qb
      .orderBy(
        "alert.product_id",
        "ASC",
      )
      .getMany();
  }

  async findOne(id: string) {
    const alert =
      await this.repo.findOne({
        where: { id },
      });

    if (!alert) {
      throw new NotFoundException(
        "Stock alert not found",
      );
    }

    return alert;
  }

  async create(
    dto: CreateStockAlertDto,
  ) {
    this.validateScope(
      dto.tenant_id,
      dto.unit_uuid,
    );

    const minQty =
      dto.min_qty ?? 0;

    if (minQty < 0) {
      throw new BadRequestException(
        "min_qty tidak boleh kurang dari 0",
      );
    }

    const duplicateQuery =
      this.repo
        .createQueryBuilder("alert")
        .where(
          "alert.product_id = :productId",
          {
            productId:
              dto.product_id,
          },
        )
        .andWhere(
          "alert.warehouse_id = :warehouseId",
          {
            warehouseId:
              dto.warehouse_id,
          },
        );

    if (dto.variant_id) {
      duplicateQuery.andWhere(
        "alert.variant_id = :variantId",
        {
          variantId:
            dto.variant_id,
        },
      );
    } else {
      duplicateQuery.andWhere(
        "alert.variant_id IS NULL",
      );
    }

    if (dto.tenant_id) {
      duplicateQuery
        .andWhere(
          "alert.tenant_id = :tenantId",
          {
            tenantId:
              dto.tenant_id,
          },
        )
        .andWhere(
          "alert.unit_uuid IS NULL",
        );
    } else {
      duplicateQuery
        .andWhere(
          "alert.unit_uuid = :unitUuid",
          {
            unitUuid:
              dto.unit_uuid,
          },
        )
        .andWhere(
          "alert.tenant_id IS NULL",
        );
    }

    const existing =
      await duplicateQuery.getOne();

    if (existing) {
      throw new BadRequestException(
        "Stock alert untuk product, variant, warehouse, dan scope tersebut sudah ada",
      );
    }

    const alert =
      this.repo.create({
        tenant_id:
          dto.tenant_id ?? null,

        unit_uuid:
          dto.unit_uuid ?? null,

        product_id:
          dto.product_id,

        variant_id:
          dto.variant_id ?? null,

        warehouse_id:
          dto.warehouse_id,

        min_qty:
          minQty,
      });

    return this.repo.save(alert);
  }

  async update(
    id: string,
    dto: UpdateStockAlertDto,
  ) {
    const alert =
      await this.repo.findOne({
        where: { id },
      });

    if (!alert) {
      throw new NotFoundException(
        "Stock alert not found",
      );
    }

    const tenantId =
      dto.tenant_id !== undefined
        ? dto.tenant_id
        : alert.tenant_id;

    const unitUuid =
      dto.unit_uuid !== undefined
        ? dto.unit_uuid
        : alert.unit_uuid;

    this.validateScope(
      tenantId,
      unitUuid,
    );

    const minQty =
      dto.min_qty !== undefined
        ? dto.min_qty
        : alert.min_qty;

    if (minQty < 0) {
      throw new BadRequestException(
        "min_qty tidak boleh kurang dari 0",
      );
    }

    Object.assign(alert, {
      tenant_id:
        tenantId ?? null,

      unit_uuid:
        unitUuid ?? null,

      product_id:
        dto.product_id ??
        alert.product_id,

      variant_id:
        dto.variant_id !== undefined
          ? dto.variant_id
          : alert.variant_id,

      warehouse_id:
        dto.warehouse_id ??
        alert.warehouse_id,

      min_qty:
        minQty,
    });

    return this.repo.save(alert);
  }

  async remove(id: string) {
    const alert =
      await this.repo.findOne({
        where: { id },
      });

    if (!alert) {
      throw new NotFoundException(
        "Stock alert not found",
      );
    }

    await this.repo.delete(id);

    return {
      success: true,
    };
  }
}

