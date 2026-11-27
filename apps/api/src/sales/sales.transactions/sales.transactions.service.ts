// ====================================================================
// apps\api\src\sales\sales.transactions\sales.transactions.service.ts
// ====================================================================

import {
  Injectable,
  BadRequestException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

import { CreatePosCheckoutDto } from './dto/create-pos-checkout.dto';
import { CashService } from './services/cash.service';
import { InventoryStockService } from './services/inventory-stock.service';
import { AssembledStockService } from './services/assembled-stock.service';

@Injectable()
export class SalesTransactionsService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly cashService: CashService,
    private readonly inventoryStockService: InventoryStockService,
    private readonly assembledStockService: AssembledStockService,
  ) {}

  // ==================================================
  // SCOPE
  // ==================================================

  private resolveScope(
    unitId: string | null | undefined,
    tenantId: string | null | undefined,
  ) {
    const resolvedTenantId =
      tenantId || null;

    const resolvedUnitUuid =
      resolvedTenantId
        ? null
        : unitId || null;

    if (
      (resolvedTenantId && resolvedUnitUuid) ||
      (!resolvedTenantId && !resolvedUnitUuid)
    ) {
      throw new BadRequestException(
        'Scope harus memiliki tepat satu: tenant_id atau unit_uuid.',
      );
    }

    return {
      tenantId: resolvedTenantId,
      unitUuid: resolvedUnitUuid,
    };
  }

  // ==================================================
  // RESOLVE WAREHOUSE
  // ==================================================

  private async resolveWarehouseId(
    manager: any,
    warehouseId: string | undefined,
    tenantId: string | null,
    unitUuid: string | null,
  ): Promise<string> {
    const result = await manager.query(
      `
      SELECT id
      FROM inventory.inventory_warehouses
      WHERE
        is_active = true
        AND (
          (
            tenant_id = $1
            AND unit_uuid IS NULL
          )
          OR
          (
            unit_uuid = $2
            AND tenant_id IS NULL
          )
        )
        ${
          warehouseId
            ? 'AND id = $3'
            : ''
        }
      ORDER BY created_at ASC
      LIMIT 1
      `,
      warehouseId
        ? [
            tenantId,
            unitUuid,
            warehouseId,
          ]
        : [
            tenantId,
            unitUuid,
          ],
    );

    if (!result.length) {
      throw new BadRequestException(
        warehouseId
          ? 'Warehouse tidak ditemukan, tidak aktif, atau tidak sesuai dengan scope checkout.'
          : 'Tidak ada warehouse aktif untuk scope checkout.',
      );
    }

    return result[0].id;
  }

  // ==================================================
  // CHECKOUT
  // ==================================================

  async checkout(
    unitId: string,
    dto: CreatePosCheckoutDto,
  ) {
    // ==================================================
    // VALIDASI CART
    // ==================================================

    if (!dto.items?.length) {
      throw new BadRequestException(
        'Cart kosong.',
      );
    }

    // ==================================================
    // RESOLVE SCOPE
    // ==================================================

    const {
      tenantId,
      unitUuid,
    } = this.resolveScope(
      unitId,
      dto.tenant_id,
    );

    // ==================================================
    // QUERY RUNNER
    // ==================================================

    const qr =
      this.dataSource.createQueryRunner();

    await qr.connect();
    await qr.startTransaction();

    try {
      // ==================================================
      // RESOLVE WAREHOUSE
      // HARUS DI DALAM TRANSACTION
      // ==================================================

      const warehouseId =
        await this.resolveWarehouseId(
          qr.manager,
          dto.warehouse_id,
          tenantId,
          unitUuid,
        );

      // ==================================================
      // NOMOR ORDER / INVOICE
      // ==================================================

      const code =
        `ORD-${Date.now()}`;

      // ==================================================
      // STATUS
      // ==================================================

      const hasProduction =
        dto.items.some(
          (item) => !!item.assembled_id,
        );

      const orderStatus =
        hasProduction
          ? 'confirmed'
          : 'completed';

      const fulfillmentStatus =
        hasProduction
          ? 'pending'
          : 'fulfilled';

      const paymentStatus =
        dto.payment.payMode === 'full'
          ? 'paid'
          : 'partial';

      // ==================================================
      // 1. INSERT SALES ORDER
      // ==================================================

      const order =
        await qr.manager.query(
          `
          INSERT INTO sales.orders (
            tenant_id,
            unit_id,
            order_number,
            customer_id,
            customer_name,
            customer_phone,
            status,
            payment_status,
            fulfillment_status,
            subtotal,
            discount,
            tax,
            total,
            source_channel,
            created_at,
            updated_at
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
            $10,
            $11,
            $12,
            $13,
            'POS',
            NOW(),
            NOW()
          )
          RETURNING *
          `,
          [
            tenantId,
            unitUuid,
            code,
            dto.customer?.id || null,
            dto.customer?.name ||
              'Customer Umum',
            dto.customer?.phone || null,
            orderStatus,
            paymentStatus,
            fulfillmentStatus,
            dto.totals.subtotal,
            dto.totals.discount,
            dto.totals.tax +
              dto.totals.service,
            dto.totals.grand_total,
          ],
        );

      if (!order.length) {
        throw new BadRequestException(
          'Sales order gagal dibuat.',
        );
      }

      const orderId =
        order[0].id;

      // ==================================================
      // 2. INSERT ORDER ITEMS
      // ==================================================

      /**
       * Simpan hasil normalisasi item agar hasil yang sama
       * digunakan kembali saat pengurangan stok.
       */
      const resolvedItems: Array<{
        productId: string | null;
        variantId: string | null;
        assembledId: string | null;
        warehouseId: string | null;
        quantity: number;
        name?: string;
      }> = [];

      for (const item of dto.items) {
        let productId =
          item.product_id &&
          item.product_id !== 'null'
            ? item.product_id
            : null;

        let variantId =
          item.variant_id || null;

        const assembledId =
          item.assembled_id || null;

        // ==================================================
        // ASSEMBLED PRODUCT
        // ==================================================

        if (assembledId) {
          productId = null;
          variantId = null;

          const assembledCheck =
            await qr.manager.query(
              `
              SELECT id
              FROM inventory.products_assembled
              WHERE id = $1
              LIMIT 1
              `,
              [assembledId],
            );

          if (!assembledCheck.length) {
            throw new BadRequestException(
              `Assembled product tidak valid: ${item.name}`,
            );
          }
        }

        // ==================================================
        // PRODUCT / VARIANT
        // ==================================================

        if (productId) {
          const productCheck =
            await qr.manager.query(
              `
              SELECT id
              FROM inventory.products
              WHERE id = $1
              LIMIT 1
              `,
              [productId],
            );

          if (!productCheck.length) {
            const variantCheck =
              await qr.manager.query(
                `
                SELECT
                  id,
                  product_id
                FROM inventory.product_variants
                WHERE id = $1
                LIMIT 1
                `,
                [productId],
              );

            if (variantCheck.length) {
              productId =
                variantCheck[0].product_id;

              variantId =
                variantCheck[0].id;
            } else {
              throw new BadRequestException(
                `Produk tidak valid: ${item.name}`,
              );
            }
          }
        }

        // ==================================================
        // JIKA HANYA VARIANT_ID YANG DIKIRIM
        // ==================================================

        if (
          !productId &&
          variantId
        ) {
          const variantCheck =
            await qr.manager.query(
              `
              SELECT
                id,
                product_id
              FROM inventory.product_variants
              WHERE id = $1
              LIMIT 1
              `,
              [variantId],
            );

          if (!variantCheck.length) {
            throw new BadRequestException(
              `Variant tidak valid: ${item.name}`,
            );
          }

          productId =
            variantCheck[0].product_id;
        }

        // ==================================================
        // FINAL VALIDATION
        // ==================================================

        if (
          !productId &&
          !assembledId
        ) {
          throw new BadRequestException(
            `Produk tidak valid: ${item.name}`,
          );
        }

        if (
          !item.qty ||
          Number(item.qty) <= 0
        ) {
          throw new BadRequestException(
            `Quantity tidak valid: ${item.name}`,
          );
        }

        // ==================================================
        // INSERT SALES ORDER ITEM
        // ==================================================

        await qr.manager.query(
          `
          INSERT INTO sales.order_items (
            order_id,
            product_id,
            assembled_product_id,
            variant_id,
            product_name,
            price,
            quantity,
            total,
            final_price,
            unit_id,
            production_status,
            meta_json,
            created_at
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
            $10,
            $11,
            $12,
            NOW()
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
            unitUuid,
            'queue',
            JSON.stringify(
              item.meta || {},
            ),
          ],
        );

        // ==================================================
        // SIMPAN HASIL NORMALISASI UNTUK STOCK
        // ==================================================
        resolvedItems.push({
          productId,
          variantId,
          assembledId,
          warehouseId: item.warehouse_id || null,
          quantity: item.qty,
          name: item.name,
        });
      }

      // ==================================================
      // 3. INSERT SALES TRANSACTION
      // ==================================================

      const trx =
        await qr.manager.query(
          `
          INSERT INTO sales.transactions (
            amount,
            status,
            invoice_number,
            tenant_id,
            unit_uuid,
            order_id,
            payment_channel,
            customer_id,
            paid_at,
            grand_total,
            created_at,
            updated_at
          )
          VALUES (
            $1,
            'paid',
            $2,
            $3,
            $4,
            $5,
            $6,
            $7,
            NOW(),
            $8,
            NOW(),
            NOW()
          )
          RETURNING *
          `,
          [
            dto.payment.paid,
            code,
            tenantId,
            unitUuid,
            orderId,
            dto.payment.method,
            dto.customer?.id || null,
            dto.totals.grand_total,
          ],
        );

      if (!trx.length) {
        throw new BadRequestException(
          'Sales transaction gagal dibuat.',
        );
      }

      const salesTransactionId =
        trx[0].id;

      // ==================================================
      // 3A. RESOLVE COMPANY ID
      // ==================================================

      let companyId:
        string | null = null;

      if (unitUuid) {
        const company =
          await qr.manager.query(
            `
            SELECT company_id
            FROM companies.company_units
            WHERE unit_uuid = $1
            LIMIT 1
            `,
            [unitUuid],
          );

        if (!company.length) {
          throw new BadRequestException(
            `Company untuk unit tidak ditemukan: ${unitUuid}`,
          );
        }

        companyId =
          company[0].company_id;
      }

      // ==================================================
      // 3B. INSERT FINANCE TRANSACTION
      // ==================================================

      const financeTrx =
        await qr.manager.query(
          `
          INSERT INTO finance.transactions (
            company_id,
            transaction_type,
            status,
            amount,
            payment_method,
            reference_no,
            source_type,
            source_id,
            description,
            paid_at,
            created_at,
            updated_at,
            tenant_id,
            unit_uuid
          )
          VALUES (
            $1,
            'SALE',
            'paid',
            $2,
            $3,
            $4,
            'SALES_TRANSACTION',
            $5,
            $6,
            NOW(),
            NOW(),
            NOW(),
            $7,
            $8
          )
          RETURNING id
          `,
          [
            companyId,
            dto.payment.paid,
            dto.payment.method,
            code,
            salesTransactionId,
            `Pembayaran POS ${code}`,
            tenantId,
            unitUuid,
          ],
        );

      if (!financeTrx.length) {
        throw new BadRequestException(
          'Finance transaction gagal dibuat.',
        );
      }

      const financeTransactionId =
        financeTrx[0].id;

      // ==================================================
      // 3C. HUBUNGKAN SALES TRANSACTION
      // KE FINANCE TRANSACTION
      // ==================================================

      await qr.manager.query(
        `
        UPDATE sales.transactions
        SET
          finance_transaction_id = $1,
          updated_at = NOW()
        WHERE id = $2
        `,
        [
          financeTransactionId,
          salesTransactionId,
        ],
      );

      // ==================================================
      // 4. INSERT PAYMENT
      // ==================================================

      await qr.manager.query(
        `
        INSERT INTO sales.payments (
          order_id,
          transaction_id,
          method,
          amount,
          paid_amount,
          remaining_amount,
          pay_mode,
          status,
          paid_at,
          created_at,
          tenant_id,
          unit_uuid
        )
        VALUES (
          $1,
          $2,
          $3,
          $4,
          $5,
          $6,
          $7,
          'paid',
          NOW(),
          NOW(),
          $8,
          $9
        )
        `,
        [
          orderId,
          salesTransactionId,
          dto.payment.method,
          dto.payment.paid,
          dto.payment.paid,
          dto.payment.remaining,
          dto.payment.payMode,
          tenantId,
          unitUuid,
        ],
      );

      // ==================================================
      // 5. UPDATE CASH / BANK / E-WALLET
      // ==================================================

      await this.cashService.recordPayment(
        qr.manager,
        {
          paymentMethod:
            dto.payment.method,

          cashAccountId:
             dto.payment.cash_account_id,

          amount:
            dto.payment.paid,

          transactionId:
            financeTransactionId,

          invoiceNumber:
            code,

          description:
            `Pembayaran POS ${code}`,

          tenantId,
          unitUuid,
        },
      );

      // ==================================================
      // 6. UPDATE STOCK
      // ==================================================

      for (const item of resolvedItems) {
        // ==================================================
        // ASSEMBLED PRODUCT
        // ==================================================

        if (item.assembledId) {
          await this.assembledStockService.deductComponents(
            qr.manager,
            {
              assembledProductId:
                item.assembledId,

              quantity:
                item.quantity,

              warehouseId,

              tenantId,

              unitUuid,
            },
          );

          continue;
        }

        // ==================================================
        // NORMAL PRODUCT
        // ==================================================

        if (!item.productId) {
          throw new BadRequestException(
            `Product ID tidak ditemukan untuk item: ${item.name}`,
          );
        }

        await this.inventoryStockService.deductStock(
          qr.manager,
          {
            productId:
              item.productId,

            variantId:
              item.variantId,

            quantity:
              item.quantity,

            warehouseId,

            tenantId,

            unitUuid,
          },
        );
      }

      // ==================================================
      // 7. UPDATE INVENTORY ORDER
      // ==================================================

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
            dto.payment.payMode ===
            'full'
              ? 'PAID'
              : 'PAID_DP',

            dto.payment.payMode ===
            'full'
              ? 'PAID'
              : 'DP',

            'QUEUE',

            dto.payment.paid,

            dto.order_id,
          ],
        );
      }

      // ==================================================
      // COMMIT
      // ==================================================

      await qr.commitTransaction();

      // ==================================================
      // RESPONSE
      // ==================================================

      return {
        success: true,
        message:
          'Checkout berhasil',
        data: {
          order_id:
            orderId,

          transaction_id:
            salesTransactionId,

          invoice_number:
            code,
        },
      };
    } catch (err) {
      // ==================================================
      // ROLLBACK
      // ==================================================

      await qr.rollbackTransaction();
      throw err;
    } finally {
      // ==================================================
      // RELEASE
      // ==================================================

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
      tenant_id?: string;
    },
  ) {
    const {
      tenantId,
      unitUuid,
    } = this.resolveScope(
      unitId,
      query.tenant_id,
    );

    const page =
      query.page || 1;

    const limit =
      query.limit || 10;

    const offset =
      (page - 1) * limit;

    const where: string[] = [];
    const params: any[] = [];
    let idx = 1;

    if (tenantId) {
      where.push(
        `o.tenant_id = $${idx++}`,
      );
      params.push(tenantId);

      where.push(
        `o.unit_id IS NULL`,
      );
    } else {
      where.push(
        `o.unit_id = $${idx++}`,
      );
      params.push(unitUuid);

      where.push(
        `o.tenant_id IS NULL`,
      );
    }

    if (query.status) {
      where.push(
        `o.status = $${idx++}`,
      );
      params.push(query.status);
    }

    if (query.payment_status) {
      where.push(
        `o.payment_status = $${idx++}`,
      );
      params.push(
        query.payment_status,
      );
    }

    const rows =
      await this.dataSource.query(
        `
        SELECT
          o.*,
          COUNT(oi.id)::int AS item_count,
          COALESCE(
            SUM(oi.quantity),
            0
          )::numeric AS total_qty,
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

    const total =
      await this.dataSource.query(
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
        total:
          total[0].total,
      },
    };
  }

  // ==================================================
  // GET ONE ORDER
  // ==================================================

  async findOneOrder(
    unitId: string,
    orderId: string,
    tenantId?: string,
  ) {
    const scope =
      this.resolveScope(
        unitId,
        tenantId,
      );

    const order =
      await this.dataSource.query(
        `
        SELECT *
        FROM sales.orders
        WHERE id = $1
        AND (
          (
            $2::uuid IS NOT NULL
            AND tenant_id = $2
            AND unit_id IS NULL
          )
          OR
          (
            $2::uuid IS NULL
            AND unit_id = $3
            AND tenant_id IS NULL
          )
        )
        LIMIT 1
        `,
        [
          orderId,
          scope.tenantId,
          scope.unitUuid,
        ],
      );

    if (!order.length) {
      throw new BadRequestException(
        'Order tidak ditemukan',
      );
    }

    const items =
      await this.dataSource.query(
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
        order:
          order[0],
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
      tenant_id?: string;
    },
  ) {
    const scope =
      this.resolveScope(
        unitId,
        body.tenant_id,
      );

    await this.dataSource.query(
      `
      UPDATE sales.orders
      SET
        status = $1,
        payment_status =
          COALESCE(
            $2,
            payment_status
          ),
        fulfillment_status =
          COALESCE(
            $3,
            fulfillment_status
          ),
        updated_at = NOW()
      WHERE id = $4
      AND (
        (
          $5::uuid IS NOT NULL
          AND tenant_id = $5
          AND unit_id IS NULL
        )
        OR
        (
          $5::uuid IS NULL
          AND unit_id = $6
          AND tenant_id IS NULL
        )
      )
      `,
      [
        body.status,
        body.payment_status ||
          null,
        body.fulfillment_status ||
          null,
        orderId,
        scope.tenantId,
        scope.unitUuid,
      ],
    );

    return {
      success: true,
      message:
        'Status order berhasil diperbarui',
    };
  }

  // ==================================================
  // CREATE ORDER ONLY
  // ==================================================

  async createOrderOnly(
    unitId: string,
    dto: CreatePosCheckoutDto,
  ) {
    if (!dto.items?.length) {
      throw new BadRequestException(
        'Cart kosong',
      );
    }

    const {
      tenantId,
      unitUuid,
    } = this.resolveScope(
      unitId,
      dto.tenant_id,
    );

    const code =
      `ORD-${Date.now()}`;

    const order =
      await this.dataSource.query(
        `
        INSERT INTO sales.orders (
          tenant_id,
          unit_id,
          order_number,
          customer_id,
          customer_name,
          customer_phone,
          status,
          payment_status,
          fulfillment_status,
          subtotal,
          discount,
          tax,
          total,
          source_channel,
          created_at,
          updated_at
        )
        VALUES (
          $1,
          $2,
          $3,
          $4,
          $5,
          $6,
          'pending',
          'unpaid',
          'pending',
          $7,
          $8,
          $9,
          $10,
          'MANUAL',
          NOW(),
          NOW()
        )
        RETURNING *
        `,
        [
          tenantId,
          unitUuid,
          code,
          dto.customer?.id ||
            null,
          dto.customer?.name ||
            'Customer Umum',
          dto.customer?.phone ||
            null,
          dto.totals.subtotal,
          dto.totals.discount,
          dto.totals.tax +
            dto.totals.service,
          dto.totals.grand_total,
        ],
      );

    if (!order.length) {
      throw new BadRequestException(
        'Pesanan gagal dibuat.',
      );
    }

    const orderId =
      order[0].id;

    for (const item of dto.items) {
      let productId =
        item.product_id &&
        item.product_id !== 'null'
          ? item.product_id
          : null;

      const assembledId =
        item.assembled_id ||
        null;

      let variantId =
        item.variant_id ||
        null;

      if (assembledId) {
        productId = null;
        variantId = null;
      }

      if (
        !productId &&
        !assembledId
      ) {
        throw new BadRequestException(
          `Produk tidak valid: ${item.name}`,
        );
      }

      await this.dataSource.query(
        `
        INSERT INTO sales.order_items (
          order_id,
          product_id,
          assembled_product_id,
          variant_id,
          product_name,
          price,
          quantity,
          total,
          final_price,
          unit_id,
          production_status,
          meta_json,
          created_at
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
          $10,
          $11,
          $12,
          NOW()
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
          unitUuid,
          'queue',
          JSON.stringify(
            item.meta || {},
          ),
        ],
      );
    }

    return {
      success: true,
      message:
        'Pesanan berhasil dibuat',
      data: {
        order_id:
          orderId,
        invoice_number:
          code,
      },
    };
  }

  // ==================================================
  // SALES LIST
  // ==================================================

  async findAllSales(
    unitId: string,
    query: {
      page?: number;
      limit?: number;
      status?: string;
      tenant_id?: string;
    },
  ) {
    const {
      tenantId,
      unitUuid,
    } = this.resolveScope(
      unitId,
      query.tenant_id,
    );

    const page =
      query.page || 1;

    const limit =
      query.limit || 10;

    const offset =
      (page - 1) * limit;

    const where: string[] = [];
    const params: any[] = [];
    let idx = 1;

    if (tenantId) {
      where.push(
        `tenant_id = $${idx++}`,
      );
      params.push(tenantId);

      where.push(
        `unit_uuid IS NULL`,
      );
    } else {
      where.push(
        `unit_uuid = $${idx++}`,
      );
      params.push(unitUuid);

      where.push(
        `tenant_id IS NULL`,
      );
    }

    if (query.status) {
      where.push(
        `status = $${idx++}`,
      );
      params.push(query.status);
    }

    const rows =
      await this.dataSource.query(
        `
        SELECT
          id,
          invoice_number,
          amount,
          grand_total,
          status,
          payment_channel,
          paid_at,
          created_at
        FROM sales.transactions
        WHERE ${where.join(' AND ')}
        ORDER BY created_at DESC
        LIMIT ${limit}
        OFFSET ${offset}
        `,
        params,
      );

    const total =
      await this.dataSource.query(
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
        total:
          total[0].total,
      },
    };
  }

  // ==================================================
  // SALES DETAIL
  // ==================================================

  async findOneSale(
    unitId: string,
    trxId: string,
    tenantId?: string,
  ) {
    const scope =
      this.resolveScope(
        unitId,
        tenantId,
      );

    const trx =
      await this.dataSource.query(
        `
        SELECT *
        FROM sales.transactions
        WHERE id = $1
        AND (
          (
            $2::uuid IS NOT NULL
            AND tenant_id = $2
            AND unit_uuid IS NULL
          )
          OR
          (
            $2::uuid IS NULL
            AND unit_uuid = $3
            AND tenant_id IS NULL
          )
        )
        LIMIT 1
        `,
        [
          trxId,
          scope.tenantId,
          scope.unitUuid,
        ],
      );

    if (!trx.length) {
      throw new BadRequestException(
        'Transaksi tidak ditemukan',
      );
    }

    const items =
      await this.dataSource.query(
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
        transaction:
          trx[0],
        items,
      },
    };
  }

  // ==================================================
  // REFUND
  // ==================================================

  async refundSale(
    unitId: string,
    trxId: string,
    body: {
      reason?: string;
      tenant_id?: string;
    },
  ) {
    const scope = 
      this.resolveScope(
        unitId,
        body.tenant_id,
      );

    const trx =
      await this.dataSource.query(
        `
        SELECT *
        FROM sales.transactions
        WHERE id = $1
        AND (
          (
            $2::uuid IS NOT NULL
            AND tenant_id = $2
            AND unit_uuid IS NULL
          )
          OR
          (
            $2::uuid IS NULL
            AND unit_uuid = $3
            AND tenant_id IS NULL
          )
        )
        LIMIT 1
        `,
        [
          trxId,
          scope.tenantId,
          scope.unitUuid,
        ],
      );

    if (!trx.length) {
      throw new BadRequestException(
        'Transaksi tidak ditemukan',
      );
    }

    await this.dataSource.query(
      `
      UPDATE sales.transactions
      SET
        status = 'refunded',
        is_refund = true,
        refund_reason = $1,
        refunded_at = NOW(),
        updated_at = NOW()
      WHERE id = $2
      `,
      [
        body.reason || null,
        trxId,
      ],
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
      message:
        'Refund berhasil',
      data: {
        transaction_id:
          trxId,
        reason:
          body.reason || null,
      },
    };
  }
}