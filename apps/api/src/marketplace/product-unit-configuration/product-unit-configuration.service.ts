//===================================================================================================
// D:\aruna\apps\api\src\marketplace\product-unit-configuration\product-unit-configuration.service.ts
//===================================================================================================

import { Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";

@Injectable()
export class ProductUnitConfigurationService {
  constructor(private readonly db: DataSource) {}

  async saveForUnit(
    tenantId: string, // tetap diterima (biar signature konsisten)
    unitId: string,
    unitIds: string[]
  ) {
    // 🔴 DELETE existing
    await this.db.query(
      `
      DELETE FROM production.product_unit_configuration
      WHERE unit_uuid = $1
      `,
      [unitId]
    );

    // 🔴 INSERT baru
    for (const id of unitIds) {
      await this.db.query(
        `
        INSERT INTO production.product_unit_configuration
        (tenant_id, unit_uuid, product_unit_id, is_active)
        VALUES (NULL, $1, $2, true)
        `,
        [unitId, id]
      );
    }

    return { success: true };
  }

  // 🔥 FIX: return FULL DATA (bukan cuma id)
  async findByUnit(tenantId: string, unitId: string) {
    return this.db.query(
      `
      SELECT
        puc.id AS id,
        puc.product_unit_id AS product_unit_id,
        pu.name,
        pu.symbol,
        pu.description,
        pu.scope,
        puc.is_active
      FROM production.product_unit_configuration puc
      JOIN inventory.product_units pu
        ON pu.id = puc.product_unit_id
      WHERE 
        puc.unit_uuid = $1
        AND puc.deleted_at IS NULL
        AND puc.is_active = true
      ORDER BY pu.name ASC
      `,
      [unitId]
    );
  }
}