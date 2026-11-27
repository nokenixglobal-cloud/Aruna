//===============================================================
// apps\api\src\productions\manufacturing\manufactur-production.service.ts
//===============================================================

import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { DataSource } from 'typeorm';

import {
  ProductionListDto,
} from './dto/manufactur-production.dto';

@Injectable()
export class ProductionService {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  //=====================================================
  // LIST PRODUCTION JOBS
  //=====================================================
  async findAll(
    unitId: string,
    query?: ProductionListDto,
  ) {
    const where: string[] = [
      `o.unit_uuid = $1`,
      `oi.product_type = 'assembled'`,
      `o.payment_status IN ('DP','PAID')`,
    ];

    const params: any[] = [unitId];
    let i = 2;

    if (
      query?.status &&
      query.status !== 'all'
    ) {
      where.push(
        `LOWER(oi.production_status) = LOWER($${i++})`,
      );
      params.push(query.status);
    }

    if (query?.keyword) {
      where.push(`
        (
          LOWER(o.order_number) LIKE LOWER($${i})
          OR LOWER(oi.name) LIKE LOWER($${i})
          OR LOWER(o.customer_name) LIKE LOWER($${i})
        )
      `);

      params.push(
        `%${query.keyword}%`,
      );

      i++;
    }

    const rows =
      await this.dataSource.query(
        `
        SELECT
          oi.id AS order_item_id,
          o.id AS order_id,
          o.order_number,
          o.customer_name,
          o.pic_name AS production_pic,
          o.pic_phone AS production_pic_phone,
          oi.name AS product_name,
          oi.quantity,
          oi.production_status,
          oi.meta_json,
          o.pickup_date,
          o.pickup_time,
          o.created_at
        FROM inventory.orders o
        JOIN inventory.order_items oi
          ON oi.order_id = o.id
        WHERE ${where.join(' AND ')}
        ORDER BY o.created_at DESC
        `,
        params,
      );

    return {
      success: true,
      data: rows,
    };
  }
  //=====================================================
  // DETAIL
  //=====================================================
  async findOne(
    id: string,
    unitId?: string,
  ) {
    const params: any[] = [id];
    let where = `oi.id = $1`;

    if (unitId) {
      params.push(unitId);
      where += ` AND o.unit_uuid = $2`;
    }

    // =========================
    // ORDER HEADER
    // =========================
    const rows = await this.dataSource.query(
      `
      SELECT
        oi.id AS order_item_id,
        oi.product_id,
        oi.order_id,

        o.id AS order_id,
        o.order_number,
        o.customer_name,
        o.customer_phone,
        o.customer_email,
        o.customer_address,

        o.pic_name AS production_pic,
        o.pic_phone AS production_pic_phone,
        oi.name AS product_name,
        oi.quantity,
        oi.meta_json,

        o.payment_status,
        oi.production_status,
        oi.qc_status,
        oi.packing_status,

        o.pickup_date,
        o.pickup_time,
        o.notes,
        o.created_at,

        oi.production_started_at,
        oi.qc_checked_at,
        oi.packed_at,
        oi.delivered_at,
        oi.production_finished_at,
        oi.updated_at

      FROM inventory.order_items oi

      JOIN inventory.orders o
        ON o.id = oi.order_id

      LEFT JOIN companies.company_manpower mp
        ON CAST(mp.id AS TEXT) = CAST(oi.production_pic AS TEXT)

      WHERE ${where}
      LIMIT 1
      `,
      params,
    );

    if (!rows.length) {
      throw new NotFoundException(
        'Data produksi tidak ditemukan',
      );
    }

    const item = rows[0];

    // =========================
    // PRODUCT ASSEMBLED
    // =========================
    const productRows =
      await this.dataSource.query(
        `
        SELECT
          ap.id,
          ap.name,
          ap.slug,
          ap.image_url,
          ap.sku,
          ap.barcode,
          ap.short_description,
          ap.description,
          ap.unit_uuid,
          ap.is_active,
          ap.is_published,
          ap.created_at,
          ap.updated_at,

          pu.name  AS unit_name,
          pu.symbol AS unit_symbol,

          ppu.name AS pricing_unit_name,
          ppu.symbol AS pricing_unit_symbol

        FROM inventory.products_assembled ap

        LEFT JOIN inventory.product_units pu
          ON pu.id = ap.product_unit_id

        LEFT JOIN inventory.product_units ppu
          ON ppu.id = ap.pricing_unit_id

        WHERE ap.id = $1
        LIMIT 1
        `,
        [item.product_id],
      );

    const product = productRows[0] || null;

    // =========================
    // MATERIALS
    // =========================
    const materialsRaw =
      await this.dataSource.query(
        `
        SELECT
          c.id,
          c.product_id,
          c.variant_id,
          c.name,
          c.quantity,
          c.cost_per_unit,
          c.unit_name
        FROM inventory.product_assembled_components c
        WHERE c.assembled_product_id = $1
        ORDER BY c.created_at ASC
        `,
        [item.product_id],
      );

    const materials = materialsRaw.map((m: any) => ({
      ...m,
      quantity: Number(m.quantity || 0),
      cost_per_unit: Number(m.cost_per_unit || 0),
    }));

    // =========================
    // COSTING
    // =========================
    const costingRows =
      await this.dataSource.query(
        `
        SELECT
          total_cost,
          margin_percent,
          estimated_price,
          overhead_cost,
          labor_cost,
          profit_cost
        FROM inventory.product_assembled_cost_snapshots
        WHERE assembled_product_id = $1
        ORDER BY created_at DESC
        LIMIT 1
        `,
        [item.product_id],
      );

    const costing =
      costingRows?.length
        ? {
            total_cost: Number(
              costingRows[0]
                .total_cost || 0,
            ),
            margin_percent:
              Number(
                costingRows[0]
                  .margin_percent ||
                  0,
              ),
            estimated_price:
              Number(
                costingRows[0]
                  .estimated_price ||
                  0,
              ),
            overhead_cost:
              Number(
                costingRows[0]
                  .overhead_cost ||
                  0,
              ),
            labor_cost:
              Number(
                costingRows[0]
                  .labor_cost ||
                  0,
              ),
            profit_cost:
              Number(
                costingRows[0]
                  .profit_cost ||
                  0,
              ),
          }
        : null;

    return {
      success: true,
      data: {
        ...item,

      product: (() => {
        const unitText = String(
          product?.pricing_unit_symbol ||
          product?.pricing_unit_name ||
          product?.unit_symbol ||
          product?.unit_name ||
          'unit',
        ).toLowerCase();

        let calculation_type = 'unit';

        if (
          unitText.includes('m2') ||
          unitText.includes('cm2')
        ) {
          calculation_type = 'm2';
        } else if (
          unitText.includes('m3') ||
          unitText.includes('cm3')
        ) {
          calculation_type = 'm3';
        } else if (
          unitText.includes('m1') ||
          unitText.includes('cm1')
        ) {
          calculation_type = 'm1';
        }

        const materialSubtotal = materials.reduce(
          (sum: number, m: any) =>
            sum + m.quantity * m.cost_per_unit,
          0,
        );

        const price =
          costing?.estimated_price ??
          materialSubtotal;

        return {
          ...product,

          unit_name: product?.unit_name,
          pricing_unit_name:
            product?.pricing_unit_name,

          materials,
          costing,

          component_count:
            materials.length,

          cost_estimate: Number(price),
          final_price: Number(price),
          price: Number(price),

          calculation_type,
        };
      })(),
      },
    };
  }
  //=====================================================
  // START PRODUCTION
  //=====================================================
  async start(id: string) {
    await this.ensureExists(id);

    await this.dataSource.query(
      `
      UPDATE inventory.order_items
      SET
        production_status = 'process',
        production_started_at = NOW(),
        updated_at = NOW()
      WHERE id = $1
      `,
      [id],
    );

    return {
      success: true,
      message: 'Produksi dimulai',
    };
  }

  //=====================================================
  // QC
  //=====================================================
  async qc(id: string) {
    await this.ensureExists(id);

    await this.dataSource.query(
      `
      UPDATE inventory.order_items
      SET
        production_status = 'qc',
        qc_status = 'checking',
        qc_checked_at = NOW(),
        updated_at = NOW()
      WHERE id = $1
      `,
      [id],
    );

    return {
      success: true,
      message: 'Masuk tahap QC',
    };
  }

  //=====================================================
  // PACKING
  //=====================================================
  async packing(id: string) {
    await this.ensureExists(id);
    await this.dataSource.query(
      `
      UPDATE inventory.order_items
      SET
        production_status = 'packing',
        packing_status = 'packing',
        packed_at = NOW(),
        updated_at = NOW()
      WHERE id = $1
      `,
      [id],
    );

    return {
      success: true,
      message: 'Masuk tahap packing',
    };
  }

  //=====================================================
  // DONE
  //=====================================================
  async done(id: string) {
    await this.ensureExists(id);

    await this.dataSource.query(
      `
      UPDATE inventory.order_items
      SET
        production_status = 'done',
        qc_status = 'passed',
        packing_status = 'packed',
        production_finished_at = NOW(),
        updated_at = NOW()
      WHERE id = $1
      `,
      [id],
    );

    return {
      success: true,
      message: 'Produksi selesai',
    };
  }

  //=====================================================
  // RESET / RETURN TO QUEUE
  //=====================================================
  async queue(id: string) {
    await this.ensureExists(id);

    await this.dataSource.query(
      `
      UPDATE inventory.order_items
      SET
        production_status = 'queue',
        qc_status = NULL,
        packing_status = NULL,
        updated_at = NOW()
      WHERE id = $1
      `,
      [id],
    );

    return {
      success: true,
      message: 'Dikembalikan ke queue',
    };
  }

  //=====================================================
  // GENERIC UPDATE STATUS
  //=====================================================
  async updateStatus(
    id: string,
    status: string,
  ) {
    if (status === 'process')
      return this.start(id);

    if (status === 'qc')
      return this.qc(id);

    if (status === 'packing')
      return this.packing(id);

    if (
      status === 'done' ||
      status === 'completed'
    )
      return this.done(id);

    if (status === 'queue')
      return this.queue(id);

    throw new BadRequestException(
      'Status tidak valid',
    );
  }

  //=====================================================
  // PRIVATE CHECKER
  //=====================================================
  private async ensureExists(id: string) {
    const rows =
      await this.dataSource.query(
        `
        SELECT id
        FROM inventory.order_items
        WHERE id = $1
        LIMIT 1
        `,
        [id],
      );

    if (!rows.length) {
      throw new NotFoundException(
        'Item produksi tidak ditemukan',
      );
    }
  }
}