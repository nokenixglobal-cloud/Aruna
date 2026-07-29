//===================================================================================
// D:\aruna\apps\api\src\marketplace\product-categories\product-categories.service.ts
//===================================================================================

import { Injectable, NotFoundException } from "@nestjs/common";
import { DataSource } from "typeorm";

@Injectable()
export class ProductCategoriesService {
  constructor(private readonly ds: DataSource) {}

  /* ================= SYSTEM ================= */

  findAll() {
    return this.ds.query(`
      SELECT *
      FROM inventory.product_categories
      WHERE scope = 'system'
        AND is_active = true
        AND deleted_at IS NULL
      ORDER BY name ASC
    `);
  }

  async create(dto: any, unitId?: string) {
    const { code, name, description } = dto;
    const scope = unitId ? "unit" : "system";
    const existing = await this.ds.query(
      `
      SELECT id FROM inventory.product_categories
      WHERE name = $1
        AND unit_uuid ${unitId ? "= $2" : "IS NULL"}
        AND deleted_at IS NULL
      `,
      unitId ? [name, unitId] : [name]
    );
    if (existing.length) {
      throw new Error("Kategori sudah ada di scope ini");
    }
    const result = await this.ds.query(
      `
      INSERT INTO inventory.product_categories
        (code, name, description, is_active, scope, unit_uuid)
      VALUES
        ($1, $2, $3, true, $4, $5)
      RETURNING *
      `,
      [code, name, description ?? null, scope, unitId ?? null]
    );

    return result[0];
  }

  async update(id: string, dto: any) {
    const existing = await this.ds.query(
      `SELECT id FROM inventory.product_categories WHERE id = $1`,
      [id]
    );

    if (!existing.length) {
      throw new NotFoundException("Kategori tidak ditemukan");
    }

    const { code, name, description } = dto;

    const result = await this.ds.query(
      `
      UPDATE inventory.product_categories
      SET
        code        = COALESCE($2, code),
        name        = COALESCE($3, name),
        description = COALESCE($4, description),
        updated_at  = now()
      WHERE id = $1
      RETURNING *
      `,
      [id, code, name, description ?? null]
    );

    return result[0];
  }

  async toggle(id: string, unitId?: string) {
    const existing = await this.ds.query(
      `
      SELECT id, scope FROM inventory.product_categories
      WHERE id = $1
      `,
      [id]
    );

    if (!existing.length) {
      throw new NotFoundException("Kategori tidak ditemukan");
    }
    const row = existing[0];
    // 🔥 system → buat override unit
    if (row.scope === "system" && unitId) {
      const base = await this.ds.query(
        `SELECT * FROM inventory.product_categories WHERE id = $1`,
        [id]
      );
      const b = base[0];
      const result = await this.ds.query(
        `
        INSERT INTO inventory.product_categories
          (code, name, description, is_active, scope, unit_uuid)
        VALUES
          ($1, $2, $3, false, 'unit', $4)
        RETURNING *
        `,
        [b.code, b.name, b.description, unitId]
      );
      return result[0];
    }

    // 🔥 unit → toggle langsung
    const result = await this.ds.query(
      `
      UPDATE inventory.product_categories
      SET is_active = NOT is_active,
          updated_at = now()
      WHERE id = $1
      RETURNING *
      `,
      [id]
    );
    return result[0];
  }

  async remove(id: string) {
    const existing = await this.ds.query(
      `
      SELECT id, scope
      FROM inventory.product_categories
      WHERE id = $1
      `,
      [id]
    );
    if (!existing.length) {
      throw new NotFoundException("Kategori tidak ditemukan");
    }
    const row = existing[0];
    if (row.scope !== "system") {
      throw new NotFoundException("Tidak boleh menghapus data ini");
    }
    await this.ds.query(
      `DELETE FROM inventory.product_categories WHERE id = $1`,
      [id]
    );
    return { success: true };
  }

  /* ================= UNIT ================= */
  async findForUnit(unitId: string) {
    return this.ds.query(
      `
      SELECT DISTINCT ON (name) *
      FROM inventory.product_categories
      WHERE
        (scope = 'system'
        OR (scope = 'unit' AND unit_uuid = $1))
        AND is_active = true
        AND deleted_at IS NULL
      ORDER BY 
        name,
        CASE WHEN scope = 'unit' THEN 0 ELSE 1 END
      `,
      [unitId]
    );
  }

  async removeForUnit(unitId: string, id: string) {
    await this.ds.query(
      `SELECT set_config('app.current_unit', $1, true)`,
      [unitId]
    );
    const existing = await this.ds.query(
      `
      SELECT id, scope, unit_uuid
      FROM inventory.product_categories
      WHERE id = $1
      `,
      [id]
    );
    if (!existing.length) {
      throw new NotFoundException("Kategori tidak ditemukan");
    }
    const row = existing[0];
    if (row.scope === "system" && !row.unit_uuid) {
      throw new NotFoundException("Tidak boleh menghapus data system");
    }
    if (row.unit_uuid && row.unit_uuid !== unitId) {
      throw new NotFoundException("Tidak boleh menghapus data unit lain");
    }
    await this.ds.query(
      `DELETE FROM inventory.product_categories WHERE id = $1`,
      [id]
    );
    return { success: true };
  }
  /* ================= SUPPORT ================= */

  async findById(id: string) {
    const result = await this.ds.query(
      `
      SELECT id, is_active
      FROM inventory.product_categories
      WHERE id = $1
      LIMIT 1
      `,
      [id]
    );

    return result[0] ?? null;
  }
}