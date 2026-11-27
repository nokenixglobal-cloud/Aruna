//======================================================
// apps\api\src\sales\sales.order\sales.order.service.ts
//======================================================

import {
  BadRequestException,
  Injectable,
} from "@nestjs/common";

import { DataSource } from "typeorm";

@Injectable()
export class SalesOrderService {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  // ====================================================
  // CREATE ORDER
  // ====================================================

  async create(dto: any) {
    if (!dto.items?.length) {
      throw new BadRequestException(
        "Item kosong",
      );
    }

    // --------------------------------------------------
    // ORDER OWNERSHIP
    // --------------------------------------------------

    const tenantId =
      dto.tenant_id || null;

    const unitUuid =
      dto.unit_uuid ||
      dto.unit_id ||
      null;

    // Tenant dan unit harus eksklusif.
    if (tenantId && unitUuid) {
      throw new BadRequestException(
        "Order tidak boleh memiliki tenant_id dan unit_uuid sekaligus",
      );
    }

    if (!tenantId && !unitUuid) {
      throw new BadRequestException(
        "Order harus memiliki tenant_id atau unit_uuid",
      );
    }

    // --------------------------------------------------
    // ORDER NUMBER
    // --------------------------------------------------

    const orderNumber = Math.max(
      1,
      Number(dto.order_number) || 1,
    );

    // --------------------------------------------------
    // ORDER CODE
    // --------------------------------------------------

    const code = `ORD-${Date.now()}`;

    // --------------------------------------------------
    // CREATE ORDER
    // --------------------------------------------------

    const order =
      await this.dataSource.query(
        `
        INSERT INTO inventory.orders (
          tenant_id,
          company_id,
          order_number,
          order_date,
          status,
          payment_status,
          production_status,
          total_amount,
          tax_amount,
          service_amount,
          created_at,
          updated_at,
          unit_uuid,
          dp_amount,
          customer_name,
          customer_phone,
          customer_email,
          customer_address,
          pic_id,
          pic_name,
          pic_phone,
          pickup_date,
          pickup_time,
          notes
        )
        VALUES (
          $1,
          NULL,
          $2,
          NOW(),
          $3,
          $4,
          $5,
          $6,
          $7,
          $8,
          NOW(),
          NOW(),
          $9,
          $10,
          $11,
          $12,
          $13,
          $14,
          $15,
          $16,
          $17,
          $18,
          $19,
          $20
        )
        RETURNING *
        `,
        [
          // $1
          tenantId,

          // $2
          orderNumber,

          // $3
          dto.send_to_kasir
            ? "WAITING_PAYMENT"
            : "DRAFT",

          // $4
          "UNPAID",

          // $5
          "PENDING",

          // $6
          Number(dto.total) || 0,

          // $7
          Number(dto.tax) || 0,

          // $8
          Number(dto.service) || 0,

          // $9
          unitUuid,

          // $10
          Number(dto.dp) || 0,

          // $11
          dto.customer?.name ||
            "Customer",

          // $12
          dto.customer?.phone ||
            null,

          // $13
          dto.customer?.email ||
            null,

          // $14
          dto.customer?.address ||
            null,

          // $15
          dto.pic?.id ||
            null,

          // $16
          dto.pic?.name ||
            null,

          // $17
          dto.pic?.phone ||
            null,

          // $18
          dto.pickup_date ||
            null,

          // $19
          dto.pickup_time ||
            null,

          // $20
          dto.notes ||
            null,
        ],
      );

    const orderId =
      order[0].id;

    // ==================================================
    // ORDER ITEMS
    // ==================================================

    for (const item of dto.items) {
      // ------------------------------------------------
      // ITEM OWNERSHIP
      // ------------------------------------------------

      const itemTenantId =
        item.tenant_id ??
        tenantId ??
        null;

      const itemUnitUuid =
        item.unit_uuid ??
        unitUuid ??
        null;

      // Item juga harus eksklusif.
      if (
        itemTenantId &&
        itemUnitUuid
      ) {
        throw new BadRequestException(
          `Item "${item.name}" tidak boleh memiliki tenant_id dan unit_uuid sekaligus`,
        );
      }

      if (
        !itemTenantId &&
        !itemUnitUuid
      ) {
        throw new BadRequestException(
          `Item "${item.name}" harus memiliki tenant_id atau unit_uuid`,
        );
      }

      // ------------------------------------------------
      // ASSEMBLED
      // ------------------------------------------------

      const isAssembled =
        item.product_id?.startsWith(
          "assembled-",
        );

      const assembledId =
        isAssembled
          ? item.product_id.replace(
              "assembled-",
              "",
            )
          : item.assembled_id ||
            null;

      const normalProductId =
        isAssembled
          ? assembledId
          : item.product_id ||
            null;

      // ------------------------------------------------
      // QUANTITY
      // ------------------------------------------------

      const quantity =
        Number(
          item.meta?.qty ??
            item.qty ??
            1,
        ) || 1;

      // ------------------------------------------------
      // META
      // ------------------------------------------------

      const meta = {
        ...item.meta,

        qty: quantity,

        width:
          item.meta?.width ??
          null,

        height:
          item.meta?.height ??
          null,

        depth:
          item.meta?.depth ??
          null,

        area:
          item.meta?.area ??
          null,

        volume:
          item.meta?.volume ??
          null,

        tenant_id:
          itemTenantId,

        unit_uuid:
          itemUnitUuid,
      };

      // ------------------------------------------------
      // CREATE ORDER ITEM
      // ------------------------------------------------

      await this.dataSource.query(
        `
        INSERT INTO inventory.order_items (
          order_id,
          product_type,
          product_id,
          assembled_id,
          name,
          quantity,
          base_price,
          total_price,
          unit_uuid,
          meta_json
        )
        VALUES (
          $1,
          $2,
          $3,
          $4,
          $5,
          $6,
          $7,
          $8,
          $9,
          $10
        )
        `,
        [
          // $1
          orderId,

          // $2
          isAssembled
            ? "assembled"
            : "product",

          // $3
          normalProductId,

          // $4
          assembledId,

          // $5
          item.name,

          // $6
          quantity,

          // $7
          Number(item.price) || 0,

          // $8
          (Number(item.price) ||
            0) * quantity,

          // $9
          itemUnitUuid,

          // $10
          JSON.stringify(meta),
        ],
      );
    }

    // ==================================================
    // RESULT
    // ==================================================

    return {
      success: true,
      message:
        "Pesanan berhasil dibuat",
      data: order[0],
    };
  }

  // ====================================================
  // FIND ALL
  // ====================================================

  async findAll(
    unitId?: string,
    status?: string,
  ) {
    const where: string[] = [
      "1=1",
    ];

    const params: any[] = [];

    let i = 1;

    if (unitId) {
      where.push(
        `unit_uuid = $${i++}`,
      );

      params.push(unitId);
    }

    if (status) {
      where.push(
        `status = $${i++}`,
      );

      params.push(status);
    }

    const rows =
      await this.dataSource.query(
        `
        SELECT *
        FROM inventory.orders
        WHERE ${where.join(" AND ")}
        ORDER BY created_at DESC
        `,
        params,
      );

    return {
      success: true,
      data: rows,
    };
  }

  // ====================================================
  // FIND ONE
  // ====================================================

  async findOne(id: string) {
    const order =
      await this.dataSource.query(
        `
        SELECT *
        FROM inventory.orders
        WHERE id = $1
        LIMIT 1
        `,
        [id],
      );

    const items =
      await this.dataSource.query(
        `
        SELECT *
        FROM inventory.order_items
        WHERE order_id = $1
        `,
        [id],
      );

    return {
      success: true,
      data: {
        order: order[0],
        items,
      },
    };
  }

  // ====================================================
  // UPDATE STATUS
  // ====================================================

  async updateStatus(
    id: string,
    status: string,
  ) {
    const result =
      await this.dataSource.query(
        `
        UPDATE inventory.orders
        SET
          status = $1,
          updated_at = NOW()
        WHERE id = $2
        RETURNING *
        `,
        [status, id],
      );

    if (!result?.length) {
      throw new Error(
        "Order tidak ditemukan",
      );
    }

    return {
      success: true,
      message:
        "Status diperbarui",
      data: result[0],
    };
  }
}
