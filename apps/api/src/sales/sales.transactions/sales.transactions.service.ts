// ====================================================================
// D:\aruna\apps\api\src\sales\sales.transactions\sales.transactions.service.ts
// ====================================================================

import { Injectable, BadRequestException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CreatePosCheckoutDto } from './dto/create-pos-checkout.dto';

@Injectable()
export class SalesTransactionsService {
  constructor(private readonly dataSource: DataSource) {}

  async checkout(unitId: string, dto: CreatePosCheckoutDto) {
    if (!dto.items?.length) {
      throw new BadRequestException('Cart kosong');
    }
    const qr = this.dataSource.createQueryRunner();
    await qr.connect();
    await qr.startTransaction();

    try {
      const code = `ORD-${Date.now()}`;
      const hasProduction = dto.items.some(
        (item) => item.assembled_template_id,
      );
      const orderStatus = hasProduction
        ? 'confirmed'
        : 'completed';
      const fulfillmentStatus = hasProduction
        ? 'pending'
        : 'fulfilled';
      const paymentStatus =
        dto.payment.payMode === 'full'
          ? 'paid'
          : 'partial';

      // ==================================================
      // 1. INSERT ORDER
      // ==================================================
      const order = await qr.manager.query(
        `
        INSERT INTO sales.orders (
          tenant_id, unit_id, order_number,
          customer_id, customer_name, customer_phone,
          status, payment_status, fulfillment_status,
          subtotal, discount, tax, total,
          source_channel, created_at, updated_at
        )
          VALUES (
            NULL, $1, $2,
            $3, $4, $5,
            $6, $7, $8,
            $9, $10, $11, $12,
            'POS', NOW(), NOW()
          )
        RETURNING *
        `,
[
          unitId,
          code,
          dto.customer?.id || null,
          dto.customer?.name || 'Customer Umum',
          dto.customer?.phone || null,
          orderStatus,
          paymentStatus,
          fulfillmentStatus,
          dto.totals.subtotal,
          dto.totals.discount,
          dto.totals.tax + dto.totals.service,
          dto.totals.grand_total,
        ],
      );

      const orderId = order[0].id;

      // ==================================================
      // 2. INSERT ITEMS
      // ==================================================
      for (const item of dto.items) {
        let productId =
          item.product_id &&
          item.product_id !== "null"
            ? item.product_id
            : null;
        let variantId = null;
        const assembledId =
          item.assembled_template_id || null;
        if (assembledId) {
          productId = null;
        }

        // ==========================================
        // A. JIKA PRODUCT ID ADA → CEK PRODUCT NORMAL
        // ==========================================
        if (productId) {
          const productCheck = await qr.manager.query(
            `
            SELECT id
            FROM inventory.products
            WHERE id = $1
            LIMIT 1
            `,
            [productId],
          );

          // ==========================================
          // B. JIKA BUKAN PRODUCT → CEK VARIANT
          // ==========================================
          if (!productCheck.length) {
            const variantCheck = await qr.manager.query(
              `
              SELECT id, product_id
              FROM inventory.product_variants
              WHERE id = $1
              LIMIT 1
              `,
              [productId],
            );

            if (variantCheck.length) {
              productId = variantCheck[0].product_id;
              variantId = variantCheck[0].id;
            }
          }
        }

        // ==========================================
        // C. JIKA PRODUCT NULL → CEK ASSEMBLED TEMPLATE
        // ==========================================
        if (!productId && item.assembled_template_id) {
          productId = null;
        }

        // ==========================================
        // D. VALIDASI FINAL
        // ==========================================
        if (!productId && !item.assembled_template_id) {
          throw new BadRequestException(
            `Produk tidak valid: ${item.name}`,
          );
        }

        // ==========================================
        // E. INSERT ORDER ITEM
        // ==========================================
        await qr.manager.query(
          `
          INSERT INTO sales.order_items (
            order_id, product_id, assembled_product_id, variant_id,
            product_name, price, quantity, total, final_price,
            unit_id, production_status, meta_json, created_at
          )
          VALUES (
            $1, $2, $3, $4,
            $5, $6, $7, $8, $9, $10, $11, $12, NOW()
          )
          `,
          [
            orderId,
            productId,
            assembledId,
            variantId,
            item.name,
            item.price,
            item.qty,
            item.subtotal,
            item.price,
            item.unit_id,
            item.assembled_template_id ? 'queue' : 'queue',
            JSON.stringify(item.meta || {})
          ],
        );
      }

      // ==================================================
      // 3. INSERT TRANSACTION
      // ==================================================
      const trx = await qr.manager.query(
        `
        INSERT INTO sales.transactions (
          amount, status, invoice_number, unit_uuid, order_id,
          payment_channel, customer_id, paid_at, grand_total,
          created_at, updated_at
        )
        VALUES (
          $1, 'paid', $2,
          $3, $4,
          $5, $6,
          NOW(), $7,
          NOW(), NOW()
        )
        RETURNING *
        `,
        [
          dto.payment.paid,
          code,
          unitId,
          orderId,
          dto.payment.method,
          dto.customer?.id || null,
          dto.totals.grand_total,
        ],
      );

      const trxId = trx[0].id;

      // ==================================================
      // 4. INSERT PAYMENT
      // ==================================================
      await qr.manager.query(
        `
        INSERT INTO sales.payments (
          order_id, transaction_id, method, amount,
          paid_amount, remaining_amount,
          pay_mode, status, paid_at, created_at
        )
        VALUES (
          $1, $2, $3, $4, $5, $6, 
          $7, 'paid',
          NOW(), NOW()
        )
        `,
        [
          orderId,
          trxId,
          dto.payment.method,
          dto.payment.paid,
          dto.payment.paid,
          dto.payment.remaining,
          dto.payment.payMode,
        ],
      );

      // ==========================================
      // UPDATE PESANAN AWAL (inventory.orders)
      // ==========================================
      if (dto.order_id) {
        await qr.manager.query(
          `
          UPDATE inventory.orders
          SET
            status = $1,
            payment_status = $2,
            production_status = $3,
            dp_amount = $4,
            updated_at = NOW()
          WHERE id = $5
          `,
          [
            dto.payment.payMode === 'full'
              ? 'PAID'
              : 'PAID_DP',

            dto.payment.payMode === 'full'
              ? 'PAID'
              : 'DP',

            'QUEUE',
            dto.payment.paid,
            dto.order_id,
          ],
        );
      }

      await qr.commitTransaction();

      return {
        success: true,
        message: 'Checkout berhasil',
        data: {
          order_id: orderId,
          transaction_id: trxId,
          invoice_number: code,
        },
      };
    } catch (err) {
      await qr.rollbackTransaction();
      throw err;
    } finally {
      await qr.release();
    }
  }

  // ==================================================
  // GET ALL ORDERS
  // ==================================================
  async findAllOrders(
    unitId: string,
    query: {
      page?: number;
      limit?: number;
      status?: string;
      payment_status?: string;
    },
  ) {
    const page = query.page || 1;
    const limit = query.limit || 10;
    const offset = (page - 1) * limit;

    const where: string[] = ['o.unit_id = $1'];
    const params: any[] = [unitId];
    let idx = 2;

    if (query.status) {
      where.push(`status = $${idx++}`);
      params.push(query.status);
    }

    if (query.payment_status) {
      where.push(`payment_status = $${idx++}`);
      params.push(query.payment_status);
    }

    const rows = await this.dataSource.query(
      `
      SELECT
        o.*,

        COUNT(oi.id)::int AS item_count,
        COALESCE(SUM(oi.quantity),0)::numeric AS total_qty,

        MIN(
          COALESCE(
            oi.product_name,
            p.name,
            pa.name
          )
        ) AS first_product_name

      FROM sales.orders o
      LEFT JOIN sales.order_items oi
        ON oi.order_id = o.id

      LEFT JOIN inventory.products p
        ON p.id = oi.product_id

      LEFT JOIN inventory.products_assembled pa
        ON pa.id = oi.assembled_product_id

      WHERE ${where.join(' AND ')}

      GROUP BY o.id
      ORDER BY o.created_at DESC
      LIMIT ${limit}
      OFFSET ${offset}
      `,
      params,
    );

    const total = await this.dataSource.query(
      `
      SELECT COUNT(*)::int AS total
      FROM sales.orders o
      WHERE ${where.join(' AND ')}
      `,
      params,
    );

    return {
      success: true,
      data: rows,
      meta: {
        page,
        limit,
        total: total[0].total,
      },
    };
  }

  // ==================================================
  // GET ONE ORDER
  // ==================================================
  async findOneOrder(unitId: string, orderId: string) {
    const order = await this.dataSource.query(
      `
      SELECT *
      FROM sales.orders
      WHERE id = $1
      AND unit_id = $2
      LIMIT 1
      `,
      [orderId, unitId],
    );

    if (!order.length) {
      throw new BadRequestException('Order tidak ditemukan');
    }

    const items = await this.dataSource.query(
      `
      SELECT *
      FROM sales.order_items
      WHERE order_id = $1
      ORDER BY id ASC
      `,
      [orderId],
    );

    return {
      success: true,
      data: {
        order: order[0],
        items,
      },
    };
  }

  // ==================================================
  // UPDATE ORDER STATUS
  // ==================================================
  async updateOrderStatus(
    unitId: string,
    orderId: string,
    body: {
      status: string;
      payment_status?: string;
      fulfillment_status?: string;
    },
  ) {
    await this.dataSource.query(
      `
      UPDATE sales.orders
      SET
        status = $1,
        payment_status = COALESCE($2, payment_status),
        fulfillment_status = COALESCE($3, fulfillment_status),
        updated_at = NOW()
      WHERE id = $4
      AND unit_id = $5
      `,
      [
        body.status,
        body.payment_status || null,
        body.fulfillment_status || null,
        orderId,
        unitId,
      ],
    );

    return {
      success: true,
      message: 'Status order berhasil diperbarui',
    };
  }

  // ==================================================
  // CREATE ORDER ONLY (NO PAYMENT)
  // ==================================================
  async createOrderOnly(
    unitId: string,
    dto: CreatePosCheckoutDto,
  ) {
    const code = `ORD-${Date.now()}`;

    const hasProduction = dto.items.some(
      (item) => item.assembled_template_id,
    );

    const orderStatus = hasProduction
      ? 'confirmed'
      : 'completed';

    const fulfillmentStatus = hasProduction
      ? 'pending'
      : 'fulfilled';

    const paymentStatus =
      dto.payment.payMode === 'full'
        ? 'paid'
        : 'partial';

    const order = await this.dataSource.query(
      `
      INSERT INTO sales.orders (
        tenant_id, unit_id, order_number, customer_id, customer_name,
        customer_phone, status, payment_status, fulfillment_status,
        subtotal, discount, tax, total, source_channel, created_at, updated_at
      )
      VALUES (
        NULL,
        $1,$2,$3,$4,$5,
        'pending',
        'unpaid',
        'pending',
        $6,$7,$8,$9,
        'MANUAL',
        NOW(),
        NOW()
      )
      RETURNING *
      `,
      [
        unitId,
        code,
        dto.customer?.id || null,
        dto.customer?.name || 'Customer Umum',
        dto.customer?.phone || null,
        dto.totals.subtotal,
        dto.totals.discount,
        dto.totals.tax + dto.totals.service,
        dto.totals.grand_total,
      ],
    );

    const orderId = order[0].id;

    for (const item of dto.items) {
      await this.dataSource.query(
        `
        INSERT INTO sales.order_items (
          order_id, product_id, assembled_product_id, variant_id,
          product_name, price, quantity, total, final_price,
          unit_id, production_status, meta_json, created_at
        )
        VALUES (
          $1,$2,$3,$4,$5,$6,$7,$8,NOW()
        )
        `,
        [
          orderId,
          item.product_id,
          item.name,
          item.price,
          item.qty,
          item.subtotal,
          item.price,
          unitId,
          JSON.stringify(item.meta || {})
        ],
      );
    }

    return {
      success: true,
      message: 'Pesanan berhasil dibuat',
      data: {
        order_id: orderId,
        invoice_number: code,
      },
    };
  }
    
  // ==================================================
  // SALES LIST
  // GET /seller/:unitId/sales
  // ==================================================
  async findAllSales(
    unitId: string,
    query: {
      page?: number;
      limit?: number;
      status?: string;
    },
  ) {
    const page = query.page || 1;
    const limit = query.limit || 10;
    const offset = (page - 1) * limit;

    const where: string[] = ['unit_uuid = $1'];
    const params: any[] = [unitId];
    let idx = 2;

    if (query.status) {
      where.push(`status = $${idx++}`);
      params.push(query.status);
    }

    const rows = await this.dataSource.query(
      `
      SELECT
        id, invoice_number, amount, grand_total, status, payment_channel,
        paid_at, created_at
      FROM sales.transactions
      WHERE ${where.join(' AND ')}
      ORDER BY created_at DESC
      LIMIT ${limit}
      OFFSET ${offset}
      `,
      params,
    );

    const total = await this.dataSource.query(
      `
      SELECT COUNT(*)::int AS total
      FROM sales.transactions
      WHERE ${where.join(' AND ')}
      `,
      params,
    );

    return {
      success: true,
      data: rows,
      meta: {
        page,
        limit,
        total: total[0].total,
      },
    };
  }

  // ==================================================
  // SALES DETAIL
  // GET /seller/:unitId/sales/:trxId
  // ==================================================
  async findOneSale(unitId: string, trxId: string) {
    const trx = await this.dataSource.query(
      `
      SELECT *
      FROM sales.transactions
      WHERE id = $1
      AND unit_uuid = $2
      LIMIT 1
      `,
      [trxId, unitId],
    );

    if (!trx.length) {
      throw new BadRequestException('Transaksi tidak ditemukan');
    }

    const items = await this.dataSource.query(
      `
      SELECT oi.*
      FROM sales.order_items oi
      JOIN sales.transactions t
        ON t.order_id = oi.order_id
      WHERE t.id = $1
      `,
      [trxId],
    );

    return {
      success: true,
      data: {
        transaction: trx[0],
        items,
      },
    };
  }

  // ==================================================
  // REFUND
  // PATCH /seller/:unitId/sales/:trxId/refund
  // ==================================================
  async refundSale(
    unitId: string,
    trxId: string,
    body: {
      reason?: string;
    },
  ) {
    const trx = await this.dataSource.query(
      `
      SELECT *
      FROM sales.transactions
      WHERE id = $1
      AND unit_uuid = $2
      LIMIT 1
      `,
      [trxId, unitId],
    );

    if (!trx.length) {
      throw new BadRequestException('Transaksi tidak ditemukan');
    }

    await this.dataSource.query(
      `
      UPDATE sales.transactions
      SET
        status = 'refunded',
        updated_at = NOW()
      WHERE id = $1
      `,
      [trxId],
    );

    await this.dataSource.query(
      `
      UPDATE sales.orders
      SET
        status = 'cancelled',
        payment_status = 'refunded',
        updated_at = NOW()
      WHERE id = $1
      `,
      [trx[0].order_id],
    );

    return {
      success: true,
      message: 'Refund berhasil',
      data: {
        transaction_id: trxId,
        reason: body.reason || null,
      },
    };
  }
}