//======================================================================
// D:\aruna\apps\api\src\modules\production\population\repositories\population.repository.ts
//======================================================================

import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class PopulationRepository {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  //=====================================================
  // LIST
  //=====================================================
  async findAll(
    unitId: string,
    query?: any,
  ) {
    const where: string[] = [
      `pb.unit_uuid = $1`,
      `pb.deleted_at IS NULL`,
    ];

    const params: any[] = [unitId];
    let i = 2;

    // status
    if (
      query?.status &&
      query.status !== 'all'
    ) {
      where.push(
        `LOWER(pb.status) = LOWER($${i})`,
      );

      params.push(query.status);
      i++;
    }

    // warehouse
    if (query?.warehouse_id) {
      where.push(
        `pb.warehouse_id = $${i}`,
      );

      params.push(
        query.warehouse_id,
      );

      i++;
    }

    // date from
    if (query?.from_date) {
      where.push(
        `pb.entry_date >= $${i}`,
      );

      params.push(
        query.from_date,
      );

      i++;
    }

    // date to
    if (query?.to_date) {
      where.push(
        `pb.entry_date <= $${i}`,
      );

      params.push(
        query.to_date,
      );

      i++;
    }

    // keyword
    if (query?.keyword) {
      where.push(`
        (
          LOWER(pb.batch_code) LIKE LOWER($${i})
          OR LOWER(pb.batch_name) LIKE LOWER($${i})
          OR LOWER(COALESCE(s.name,'')) LIKE LOWER($${i})
          OR LOWER(COALESCE(w.name,'')) LIKE LOWER($${i})
        )
      `);

      params.push(
        `%${query.keyword}%`,
      );

      i++;
    }

    return this.dataSource.query(
      `
      SELECT
        pb.*,

        s.name  AS supplier_name,
        w.name  AS warehouse_name,
        w.code        AS warehouse_code,
        w.address     AS warehouse_address,
        w.capacity    AS warehouse_capacity,        
        pst.name AS source_name,
        pu.name AS product_unit_name,
        pu.symbol AS product_unit_symbol,

        ac.name AS animal_category_name,
        at.name AS animal_types_name,        
        CASE
          WHEN pb.start_qty > 0
          THEN ROUND(
            (
              pb.current_qty /
              pb.start_qty
            ) * 100, 2
          )
          ELSE 0
        END AS survival_rate
      FROM production.population_batches pb
      LEFT JOIN companies.suppliers s
        ON s.supplier_uuid = pb.supplier_uuid
      LEFT JOIN inventory.inventory_warehouses w
        ON w.id = pb.warehouse_id
      LEFT JOIN inventory.population_source_types pst
        ON pst.id = pb.source_type_id
      LEFT JOIN inventory.product_units pu
        ON pu.id = pb.product_unit_id

      LEFT JOIN inventory.product_categories ac
        ON ac.id = pb.animal_category_id

      LEFT JOIN inventory.product_types at
        ON at.id = pb.animal_type_id

      WHERE ${where.join(' AND ')}
      ORDER BY
        pb.entry_date DESC,
        pb.created_at DESC
      `,
      params,
    );
  }

  //=====================================================
  // DETAIL
  //=====================================================
  async findOne(id: string) {
    const rows =
      await this.dataSource.query(
        `
        SELECT
          pb.*,

          s.name  AS supplier_name,
          w.name  AS warehouse_name,
          w.code        AS warehouse_code,
          w.address     AS warehouse_address,
          w.capacity    AS warehouse_capacity,          
          pst.name AS source_name,
          pu.name AS product_unit_name,
          pu.symbol AS product_unit_symbol,

          ac.name AS animal_category_name,
          at.name AS animal_type_name,          
          (
            SELECT COUNT(*)
            FROM production.population_movements pm
            WHERE pm.batch_id = pb.id
          ) AS movement_count,

          (
            SELECT COUNT(*)
            FROM production.population_daily_logs dl
            WHERE dl.batch_id = pb.id
          ) AS daily_log_count,

          (
            SELECT COALESCE(
              SUM(pc.amount),0
            )
            FROM production.population_costs pc
            WHERE pc.batch_id = pb.id
          ) AS total_cost,

          (
            SELECT COALESCE(
              SUM(ph.qty),0
            )
            FROM production.population_harvests ph
            WHERE ph.batch_id = pb.id
          ) AS total_harvest_qty

        FROM production.population_batches pb
        LEFT JOIN companies.suppliers s
          ON s.supplier_uuid = pb.supplier_uuid
        LEFT JOIN inventory.inventory_warehouses w
          ON w.id = pb.warehouse_id
        LEFT JOIN inventory.population_source_types pst
          ON pst.id = pb.source_type_id
        LEFT JOIN inventory.product_units pu
          ON pu.id = pb.product_unit_id

        LEFT JOIN inventory.product_categories ac
          ON ac.id = pb.animal_category_id

        LEFT JOIN inventory.product_types at
          ON at.id = pb.animal_type_id

        WHERE pb.id = $1
          AND pb.deleted_at IS NULL

        LIMIT 1
        `,
        [id],
      );

    return rows[0] || null;
  }

  //=====================================================
  // SUMMARY
  //=====================================================
  async getSummary(unitId: string) {
    const rows =
      await this.dataSource.query(
        `
        SELECT
          COUNT(*) AS total_batch,

          COALESCE(
            SUM(start_qty),0
          ) AS total_start_qty,

          COALESCE(
            SUM(current_qty),0
          ) AS total_current_qty,

          COALESCE(
            SUM(purchase_total),0
          ) AS total_purchase

        FROM production.population_batches

        WHERE unit_uuid = $1
          AND deleted_at IS NULL
        `,
        [unitId],
      );

    return rows[0] || {};
  }
}