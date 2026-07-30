//======================================================
// apps\api\src\sales\sales.order\sales.order.service.ts
//======================================================

import {
  BadRequestException,
  Injectable,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class SalesOrderService {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  async create(dto: any) {
    if (!dto.items?.length) {
      throw new BadRequestException('Item kosong');
    }

    const code = `ORD-${Date.now()}`;
    const order = await this.dataSource.query(
      `
			INSERT INTO inventory.orders (
				tenant_id, company_id, order_number, order_date, status, payment_status, 
        production_status, total_amount, tax_amount, service_amount, created_at,
				updated_at, unit_uuid, dp_amount, customer_name, customer_phone, customer_email, 
        customer_address, pic_id, pic_name, pic_phone, pickup_date, pickup_time, notes
			)
			VALUES (
				NULL,
				NULL,
				$1,
				NOW(),
				$2, $3, $4, $5, $6, $7, 
				NOW(),
				NOW(),
				$8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19
			)
      RETURNING *
      `,
				[
					code,                          // $1
					dto.send_to_kasir ? 'WAITING_PAYMENT' : 'DRAFT', // $2
					'UNPAID',
					'PENDING',                      // $4
					dto.total || 0,              // $5
          dto.tax || 0,
          dto.service || 0,          
					dto.unit_id,                 // $6
					dto.dp || 0,                 // $7
					dto.customer?.name || 'Customer', // $8
					dto.customer?.phone || null, // $9
					dto.customer?.email || null, // $10
					dto.customer?.address || null, // $11
					dto.pic?.id || null,         // $12
					dto.pic?.name || null,       // $13
          dto.pic?.phone || null,
					dto.pickup_date || null,     // $14
					dto.pickup_time || null,     // $15
					dto.notes || null            // $16
				],
    );

    const orderId = order[0].id;

    for (const item of dto.items) {
    const isAssembled =
      item.product_id?.startsWith('assembled-');

    const assembledId = isAssembled
      ? item.product_id.replace('assembled-', '')
      : item.assembled_template_id || null;

    const normalProductId = isAssembled
      ? assembledId
      : item.product_id || null;

      await this.dataSource.query(
        `
        INSERT INTO inventory.order_items (
          order_id, product_type, product_id, assembled_template_id,
          name, quantity, base_price, total_price, unit_uuid, meta_json
        )
        VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10
        )
        `,
        [
          orderId,
          isAssembled
            ? 'assembled'
            : 'product',
          normalProductId,
          assembledId,
          item.name,

          Number(item.meta?.qty || item.qty || 1),

          item.price,

          item.price *
            Number(item.meta?.qty || item.qty || 1),

          dto.unit_id,

          JSON.stringify({
            ...item.meta,

            qty: Number(item.meta?.qty || item.qty || 1),

            width: item.meta?.width || null,
            height: item.meta?.height || null,
            depth: item.meta?.depth || null,

            area: item.meta?.area || null,
            volume: item.meta?.volume || null,
          }),
        ],
      );
    }

    return {
      success: true,
      message: 'Pesanan berhasil dibuat',
      data: order[0],
    };
  }

  async findAll(
    unitId?: string,
    status?: string,
  ) {
    const where: string[] = ['1=1'];
    const params: any[] = [];
    let i = 1;

    if (unitId) {
      where.push(`unit_uuid = $${i++}`);
      params.push(unitId);
    }

    if (status) {
      where.push(`status = $${i++}`);
      params.push(status);
    }

    const rows = await this.dataSource.query(
      `
      SELECT *
      FROM inventory.orders
      WHERE ${where.join(' AND ')}
      ORDER BY created_at DESC
      `,
      params,
    );

    return {
      success: true,
      data: rows,
    };
  }

  async findOne(id: string) {
    const order = await this.dataSource.query(
      `
      SELECT *
      FROM inventory.orders
      WHERE id = $1
      LIMIT 1
      `,
      [id],
    );

    const items = await this.dataSource.query(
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

  async updateStatus(
    id: string,
    status: string,
  ) {
    const result = await this.dataSource.query(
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
        'Order tidak ditemukan',
      );
    }

    return {
      success: true,
      message: 'Status diperbarui',
      data: result[0],
    };
  }
}