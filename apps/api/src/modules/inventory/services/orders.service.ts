//===================================================================
// D:\aruna\apps\api\src\modules\inventory\services\orders.service.ts
//===================================================================

import { Injectable } from "@nestjs/common";
import { Pool } from "pg";
import { CreateOrderDto } from "../dto/create-order.dto";

@Injectable()
export class OrdersService {
  constructor(private readonly db: Pool) {}

  // ============================================================
  // CREATE ORDER
  // ============================================================
  async createOrder(dto: CreateOrderDto) {
    const client = await this.db.connect();

    try {
      await client.query("BEGIN");

      const orderNumber = `ORD-${Date.now()}`;

      // 🔥 INSERT ORDER
      const orderRes = await client.query(
        `
        INSERT INTO inventory.orders (
          unit_uuid,
          order_number,
          status,
          total_amount,
          dp_amount,
          customer_name,
          customer_phone,
          customer_email,
          customer_address,
          pic_id,
          pic_name,
          pickup_date,
          pickup_time,
          notes
        )
        VALUES (
          $1,$2,$3,$4,
          $5,$6,$7,$8,$9,
          $10,$11,$12,$13,$14
        )
        RETURNING *
        `,
        [
          dto.unit_id,
          orderNumber,
          dto.status || "DRAFT",
          dto.total || 0,

          dto.dp || 0,
          dto.customer?.name || null,
          dto.customer?.phone || null,
          dto.customer?.email || null,
          dto.customer?.address || null,

          dto.pic?.id || null,
          dto.pic?.name || null,

          dto.pickup_date || null,
          dto.pickup_time || null,

          dto.notes || null,
        ]
      );

      const order = orderRes.rows[0];

      // 🔥 INSERT ITEMS (BULK SAFE)
			for (const item of dto.items || []) {
				const isAssembled = item.product_id?.startsWith("assembled-");
				const realProductId = isAssembled
					? null
					: item.product_id;
				const assembledId = isAssembled
					? item.product_id.replace("assembled-", "")
					: null;
				await client.query(
					`
          INSERT INTO inventory.order_items (
            order_id,
            product_type,
            product_id,
            assembled_template_id,
            name,
            quantity,
            base_price,
            total_price,
            unit_uuid,
            meta_json
          )
          VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
					`,
          [
            order.id,
            isAssembled ? "assembled" : "product",
            realProductId,
            assembledId,
            item.name,
            item.qty,
            item.price,
            item.price * item.qty,
            dto.unit_id,
            JSON.stringify(item.meta || {})
          ]
				);
			}

      await client.query("COMMIT");

			const itemsRes = await client.query(
				`SELECT * FROM inventory.order_items WHERE order_id = $1`,
				[order.id]
			);

			return {
				...order,
				items: itemsRes.rows,
			};
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }

  // ============================================================
  // GET ALL ORDERS
  // ============================================================
  async findAll() {
    const ordersRes = await this.db.query(`
      SELECT *
      FROM inventory.orders
      ORDER BY created_at DESC
    `);

    const rows = ordersRes.rows;

    for (const order of rows) {
      const itemsRes = await this.db.query(
        `SELECT * FROM inventory.order_items WHERE order_id = $1`,
        [order.id]
      );

      order.items = itemsRes.rows;
    }

    return rows;
  }
  // ============================================================
  // GET ORDER BY ID + ITEMS
  // ============================================================
  async findOne(id: string) {
    const orderRes = await this.db.query(
      `SELECT * FROM inventory.orders WHERE id = $1`,
      [id]
    );

    if (!orderRes.rows.length) return null;

    const itemsRes = await this.db.query(
      `SELECT * FROM inventory.order_items WHERE order_id = $1`,
      [id]
    );

    return {
      ...orderRes.rows[0],
      items: itemsRes.rows,
    };
  }

  // ============================================================
  // GET WAITING KASIR (UNTUK POS)
  // ============================================================
  async findWaitingKasir() {
    const res = await this.db.query(`
      SELECT *
      FROM inventory.orders
      WHERE status = 'WAITING_PAYMENT'
      ORDER BY created_at DESC
    `);

    return res.rows;
  }

  // ============================================================
  // SEND TO KASIR
  // ============================================================
  async sendToKasir(id: string) {
    const res = await this.db.query(
      `
      UPDATE inventory.orders
      SET status = 'WAITING_PAYMENT',
          updated_at = NOW()
      WHERE id = $1
      RETURNING *
      `,
      [id]
    );

    return res.rows[0];
  }

  // ============================================================
  // DELETE ORDER
  // ============================================================
  async remove(id: string) {
    await this.db.query(
      `DELETE FROM inventory.orders WHERE id = $1`,
      [id]
    );

    return {
      success: true,
      message: "Order berhasil dihapus",
    };
  }  
}