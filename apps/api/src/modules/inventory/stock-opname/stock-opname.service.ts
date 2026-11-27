//=============================================================================
// apps/api/src/modules/inventory/stock-opname/stock-opname.service.ts
//=============================================================================

import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import {
  DataSource,
  Repository,
} from "typeorm";

import { StockOpname } from "./entities/stock-opname.entity";
import { StockOpnameItem } from "./entities/stock-opname-item.entity";

import { MovementDirection } from "../inventory/enums/movement-direction.enum";
import { StockMovement } from "../stock-movements/entities/stock-movement.entity";

import { CreateStockOpnameDto } from "./dto/create-stock-opname.dto";
import { UpdateStockOpnameDto } from "./dto/update-stock-opname.dto";

@Injectable()
export class StockOpnameService {
  constructor(
    @InjectRepository(StockOpname)
    private readonly opnameRepo: Repository<StockOpname>,

    @InjectRepository(StockOpnameItem)
    private readonly itemRepo: Repository<StockOpnameItem>,

    private readonly dataSource: DataSource,
  ) {}

  /**
   * Stock Opname hanya boleh berada pada salah satu scope:
   * TENANT atau UNIT.
   */
  private validateScope(
    tenantId?: string | null,
    unitUuid?: string | null,
  ) {
    const hasTenant = !!tenantId;
    const hasUnit = !!unitUuid;

    if (hasTenant === hasUnit) {
      throw new BadRequestException(
        "Stock opname harus memiliki TENANT atau UNIT",
      );
    }
  }

  /**
   * Validasi status opname.
   */
  private validateStatus(status?: string | null) {
    if (
      status &&
      !["draft", "finalized"].includes(status)
    ) {
      throw new BadRequestException(
        "Status stock opname harus draft atau finalized",
      );
    }
  }

  /**
   * Pastikan quantity valid.
   */
  private validateQuantity(
    systemQty: number,
    countedQty: number,
  ) {
    if (!Number.isFinite(systemQty) || systemQty < 0) {
      throw new BadRequestException(
        "system_qty harus berupa angka >= 0",
      );
    }

    if (!Number.isFinite(countedQty) || countedQty < 0) {
      throw new BadRequestException(
        "counted_qty harus berupa angka >= 0",
      );
    }
  }

  /**
   * Validasi item opname agar product/variant tidak duplikat.
   */
  private validateItems(
    items: Array<{
      product_id: string;
      variant_id?: string | null;
      system_qty: number;
      counted_qty: number;
    }>,
  ) {
    if (!items || items.length === 0) {
      throw new BadRequestException(
        "Stock opname minimal memiliki 1 item",
      );
    }

    const keys = new Set<string>();

    for (const item of items) {
      if (!item.product_id) {
        throw new BadRequestException(
          "product_id wajib diisi",
        );
      }

      this.validateQuantity(
        Number(item.system_qty),
        Number(item.counted_qty),
      );

      const key =
        `${item.product_id}:${item.variant_id ?? "BASE"}`;

      if (keys.has(key)) {
        throw new BadRequestException(
          "Product/variant yang sama tidak boleh muncul lebih dari satu kali dalam stock opname",
        );
      }

      keys.add(key);
    }
  }

  async findAll(
    tenantId?: string,
    unitUuid?: string,
    warehouseId?: string,
    status?: string,
  ) {
    this.validateScope(
      tenantId,
      unitUuid,
    );

    this.validateStatus(status);

    const qb =
      this.opnameRepo
        .createQueryBuilder("opname")
        .where(
          tenantId
            ? "opname.tenant_id = :tenantId"
            : "opname.unit_uuid = :unitUuid",
          tenantId
            ? { tenantId }
            : { unitUuid },
        );

    if (tenantId) {
      qb.andWhere(
        "opname.unit_uuid IS NULL",
      );
    } else {
      qb.andWhere(
        "opname.tenant_id IS NULL",
      );
    }

    if (warehouseId) {
      qb.andWhere(
        "opname.warehouse_id = :warehouseId",
        { warehouseId },
      );
    }

    if (status) {
      qb.andWhere(
        "opname.status = :status",
        { status },
      );
    }

    return qb
      .orderBy(
        "opname.opname_date",
        "DESC",
      )
      .addOrderBy(
        "opname.created_at",
        "DESC",
      )
      .getMany();
  }

  async findOne(id: string) {
    const opname =
      await this.opnameRepo.findOne({
        where: { id },
      });

    if (!opname) {
      throw new NotFoundException(
        "Stock opname not found",
      );
    }

    const items =
      await this.itemRepo.find({
        where: {
          opname_id: id,
        },
        order: {
          created_at: "ASC",
        },
      });

    return {
      ...opname,
      items,
    };
  }

  async create(
    dto: CreateStockOpnameDto,
    user?: any,
  ) {
    this.validateScope(
      dto.tenant_id,
      dto.unit_uuid,
    );

    this.validateStatus(dto.status);

    this.validateItems(
      dto.items,
    );

    return this.dataSource.transaction(
      async (manager) => {
        const opnameRepo =
          manager.getRepository(
            StockOpname,
          );

        const itemRepo =
          manager.getRepository(
            StockOpnameItem,
          );

        const opname =
          opnameRepo.create({
            tenant_id:
              dto.tenant_id ?? null,

            unit_uuid:
              dto.unit_uuid ?? null,

            warehouse_id:
              dto.warehouse_id,

            opname_date:
              dto.opname_date,

            status:
              dto.status ?? "draft",

            notes:
              dto.notes ?? null,

            created_by:
              user?.id ??
              dto.created_by ??
              null,
          });

        const savedOpname =
          await opnameRepo.save(
            opname,
          );

        const items =
          dto.items.map((item) =>
            itemRepo.create({
              opname_id:
                savedOpname.id,

              product_id:
                item.product_id,

              variant_id:
                item.variant_id ?? null,

              system_qty:
                Number(item.system_qty),

              counted_qty:
                Number(item.counted_qty),

              notes:
                item.notes ?? null,
            }),
          );

        await itemRepo.save(
          items,
        );

        return {
          ...savedOpname,
          items,
        };
      },
    );
  }

  async update(
    id: string,
    dto: UpdateStockOpnameDto,
  ) {
    const opname =
      await this.opnameRepo.findOne({
        where: { id },
      });

    if (!opname) {
      throw new NotFoundException(
        "Stock opname not found",
      );
    }

    if (
      opname.status === "finalized"
    ) {
      throw new BadRequestException(
        "Stock opname yang sudah finalized tidak dapat diubah",
      );
    }

    if (dto.status) {
      this.validateStatus(
        dto.status,
      );

      if (
        dto.status === "finalized"
      ) {
        throw new BadRequestException(
          "Gunakan endpoint finalize untuk menyelesaikan stock opname",
        );
      }
    }

    if (dto.items) {
      this.validateItems(
        dto.items,
      );
    }

    return this.dataSource.transaction(
      async (manager) => {
        const opnameRepo =
          manager.getRepository(
            StockOpname,
          );

        const itemRepo =
          manager.getRepository(
            StockOpnameItem,
          );

        Object.assign(
          opname,
          {
            warehouse_id:
              dto.warehouse_id ??
              opname.warehouse_id,

            opname_date:
              dto.opname_date ??
              opname.opname_date,

            status:
              dto.status ??
              opname.status,

            notes:
              dto.notes !== undefined
                ? dto.notes
                : opname.notes,

            created_by:
              dto.created_by ??
              opname.created_by,
          },
        );

        const savedOpname =
          await opnameRepo.save(
            opname,
          );

        if (dto.items) {
          await itemRepo.delete({
            opname_id: id,
          });

          const items =
            dto.items.map(
              (item) =>
                itemRepo.create({
                  opname_id: id,

                  product_id:
                    item.product_id,

                  variant_id:
                    item.variant_id ??
                    null,

                  system_qty:
                    Number(item.system_qty),

                  counted_qty:
                    Number(item.counted_qty),

                  notes:
                    item.notes ??
                    null,
                }),
            );

          await itemRepo.save(
            items,
          );
        }

        const items =
          await itemRepo.find({
            where: {
              opname_id: id,
            },
            order: {
              created_at: "ASC",
            },
          });

        return {
          ...savedOpname,
          items,
        };
      },
    );
  }

  /**
   * Finalisasi opname dilakukan dalam satu transaksi:
   * - mengunci dokumen dan saldo stok,
   * - memastikan snapshot system_qty belum berubah,
   * - menyamakan qty_on_hand dengan counted_qty,
   * - mencatat selisih ke stock_movements,
   * - mengubah status menjadi finalized.
   */
  async finalize(
    id: string,
    user?: any,
  ) {
    return this.dataSource.transaction(
      async (manager) => {
        const opnameRepo =
          manager.getRepository(
            StockOpname,
          );

        const itemRepo =
          manager.getRepository(
            StockOpnameItem,
          );

        const movementRepo =
          manager.getRepository(
            StockMovement,
          );

        const opname =
          await opnameRepo
            .createQueryBuilder(
              "opname",
            )
            .setLock(
              "pessimistic_write",
            )
            .where(
              "opname.id = :id",
              { id },
            )
            .getOne();

        if (!opname) {
          throw new NotFoundException(
            "Stock opname not found",
          );
        }

        if (
          opname.status === "finalized"
        ) {
          throw new BadRequestException(
            "Stock opname sudah finalized",
          );
        }

        const items =
          await itemRepo.find({
            where: {
              opname_id: id,
            },
          });

        if (items.length === 0) {
          throw new BadRequestException(
            "Stock opname tidak memiliki item",
          );
        }

        for (const item of items) {
          const systemQty =
            Number(
              item.system_qty,
            );

          const countedQty =
            Number(
              item.counted_qty,
            );

          this.validateQuantity(
            systemQty,
            countedQty,
          );

          const stockRows =
            await manager.query(
              `
              SELECT
                id,
                qty_on_hand,
                qty_reserved
              FROM inventory.inventory_stocks
              WHERE product_id = $1
                AND warehouse_id = $2
                AND (
                  variant_id = $3
                  OR (
                    variant_id IS NULL
                    AND $3::uuid IS NULL
                  )
                )
                AND (
                  (
                    tenant_id = $4
                    AND unit_uuid IS NULL
                  )
                  OR
                  (
                    tenant_id IS NULL
                    AND unit_uuid = $5
                  )
                )
              FOR UPDATE
              `,
              [
                item.product_id,
                opname.warehouse_id,
                item.variant_id ?? null,
                opname.tenant_id,
                opname.unit_uuid,
              ],
            );

          const stock =
            stockRows[0] ?? null;

          if (!stock) {
            throw new BadRequestException(
              `Stock product ${item.product_id} pada warehouse ${opname.warehouse_id} tidak ditemukan.`,
            );
          }

          const qtyBefore =
            Number(
              stock.qty_on_hand ?? 0,
            );

          if (
            Math.abs(
              qtyBefore - systemQty,
            ) > 0.0005
          ) {
            throw new BadRequestException(
              `Stock product ${item.product_id} berubah dari ${systemQty} menjadi ${qtyBefore}. Perbarui draft opname sebelum finalisasi.`,
            );
          }

          const difference =
            countedQty - qtyBefore;

          if (
            Math.abs(difference) <=
            0.0005
          ) {
            continue;
          }

          const qtyReserved =
            Number(
              stock.qty_reserved ?? 0,
            );

          const movementDate =
            new Date();

          await manager.query(
            `
            UPDATE inventory.inventory_stocks
            SET
              qty_on_hand = $1,
              qty_available = $2,
              last_movement_at = $3,
              updated_at = NOW()
            WHERE id = $4
            `,
            [
              countedQty,
              Math.max(
                0,
                countedQty -
                  qtyReserved,
              ),
              movementDate,
              stock.id,
            ],
          );

          const movement =
            movementRepo.create({
              tenant_id:
                opname.tenant_id,

              unit_uuid:
                opname.unit_uuid,

              product_id:
                item.product_id,

              variant_id:
                item.variant_id ??
                null,

              warehouse_id:
                opname.warehouse_id,

              movement_type:
                "OPNAME",

              quantity:
                Math.abs(
                  difference,
                ),

              movement_direction:
                difference > 0
                  ? MovementDirection.IN
                  : MovementDirection.OUT,

              movement_reason:
                "STOCK_OPNAME",

              qty_before:
                qtyBefore,

              qty_after:
                countedQty,

              cost_price: null,
              cost_per_unit: null,
              total_cost: null,

              source:
                "STOCK_OPNAME",

              reference_id:
                opname.id,

              reference_type:
                "STOCK_OPNAME",

              notes:
                [
                  opname.notes,
                  item.notes,
                ]
                  .filter(Boolean)
                  .join(" | ") ||
                null,

              created_by:
                user?.id ??
                opname.created_by ??
                null,

              movement_date:
                movementDate,
            });

          await movementRepo.save(
            movement,
          );
        }

        opname.status =
          "finalized";

        const savedOpname =
          await opnameRepo.save(
            opname,
          );

        return {
          ...savedOpname,
          items,
        };
      },
    );
  }

  async remove(id: string) {
    return this.dataSource.transaction(
      async (manager) => {
        const opnameRepo =
          manager.getRepository(
            StockOpname,
          );

        const itemRepo =
          manager.getRepository(
            StockOpnameItem,
          );

        const opname =
          await opnameRepo.findOne({
            where: { id },
          });

        if (!opname) {
          throw new NotFoundException(
            "Stock opname not found",
          );
        }

        if (
          opname.status === "finalized"
        ) {
          throw new BadRequestException(
            "Stock opname yang sudah finalized tidak dapat dihapus",
          );
        }

        await itemRepo.delete({
          opname_id: id,
        });

        await opnameRepo.delete(
          id,
        );

        return {
          success: true,
        };
      },
    );
  }
}
