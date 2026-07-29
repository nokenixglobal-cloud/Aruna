//=========================================================================
// D:\aruna\apps\api\src\marketplace\product-types\product-types.service.ts
//=========================================================================

import { Injectable, NotFoundException } from "@nestjs/common";
import { DataSource } from "typeorm";

@Injectable()
export class ProductTypesService {
  constructor(private readonly ds: DataSource) {}

  /* ================= SYSTEM ================= */

  findAll() {
    return this.ds.query(`
      SELECT *
      FROM inventory.product_types
      WHERE scope = 'system'
        AND is_active = true
        AND deleted_at IS NULL
      ORDER BY name ASC
    `);
  }

  async create(dto: any, unitId?: string) {
    const { code, name, description, product_category_id } = dto;
    const scope = unitId ? "unit" : "system";
    const existing = await this.ds.query(
      `
      SELECT id FROM inventory.product_types
      WHERE name = $1
        AND unit_uuid = $2
        AND deleted_at IS NULL
      `,
      [name, unitId ?? null]
    );

    if (existing.length) {
      throw new Error("Jenis sudah ada di unit ini");
    }    
    const result = await this.ds.query(
      `
      INSERT INTO inventory.product_types
        (code, name, description, product_category_id, is_active, scope, unit_uuid)
      VALUES
        ($1, $2, $3, $4, true, $5, $6)
      RETURNING *
      `,
      [
        code,
        name,
        description ?? null,
        product_category_id,
        scope,
        unitId ?? null,
      ]
    );

    return result[0];
  }

  async update(id: string, dto: any) {
    const existing = await this.ds.query(
      `SELECT id FROM inventory.product_types WHERE id = $1`,
      [id]
    );

    if (!existing.length) {
      throw new NotFoundException("Jenis tidak ditemukan");
    }

    const { code, name, description, product_category_id } = dto;

    const result = await this.ds.query(
      `
      UPDATE inventory.product_types
      SET
        code        = COALESCE($2, code),
        name        = COALESCE($3, name),
        description = COALESCE($4, description),
        product_category_id = COALESCE($5, product_category_id),
        updated_at  = now()
      WHERE id = $1
      RETURNING *
      `,
      [id, code, name, description ?? null, product_category_id]
    );

    return result[0];
  }

  async toggle(id: string, unitId?: string) {
    const existing = await this.ds.query(
      `
      SELECT id, scope FROM inventory.product_types
      WHERE id = $1
      `,
      [id]
    );
    if (!existing.length) {
      throw new NotFoundException("Jenis tidak ditemukan");
    }
    const row = existing[0];

    if (row.scope === "system" && unitId) {
      const base = await this.ds.query(
        `SELECT * FROM inventory.product_types WHERE id = $1`,
        [id]
      );
      const b = base[0];
      const result = await this.ds.query(
        `
        INSERT INTO inventory.product_types
          (code, name, description, product_category_id, is_active, scope, unit_uuid)
        VALUES
          ($1, $2, $3, $4, false, 'unit', $5)
        RETURNING *
        `,
        [b.code, b.name, b.description, b.product_category_id, unitId]
      );
      return result[0];
    }

    
    // 🔥 kalau unit → toggle langsung
    const result = await this.ds.query(
      `
      UPDATE inventory.product_types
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
      FROM inventory.product_types
      WHERE id = $1
      `,
      [id]
    );

    if (!existing.length) {
      throw new NotFoundException("Jenis tidak ditemukan");
    }
    const row = existing[0];

    // ❌ hanya boleh hapus system (super_admin context)
    if (row.scope !== "system") {
      throw new NotFoundException("Tidak boleh menghapus data ini");
    }

    // ✅ hard delete master (system only)
    await this.ds.query(
      `DELETE FROM inventory.product_types WHERE id = $1`,
      [id]
    );
    return { success: true };
  }

  /* ================= UNIT ================= */

  async findForUnit(unitId: string) {
    return this.ds.query(
      `
      SELECT DISTINCT ON (name) *
      FROM inventory.product_types
      WHERE
        (
          scope = 'system'
          OR (scope = 'unit' AND unit_uuid = $1)
        )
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
        SELECT id
        FROM inventory.product_types
        WHERE id = $1
        `,
        [id]
      );
      if (!existing.length) {
        throw new NotFoundException("Jenis tidak ditemukan");
      }
      await this.ds.query(
        `DELETE FROM inventory.product_types WHERE id = $1`,
        [id]
      );
      return { success: true };
    }

  /* ================= SUPPORT ================= */

  async findById(id: string) {
    const result = await this.ds.query(
      `
      SELECT id, is_active, product_category_id
      FROM inventory.product_types
      WHERE id = $1
      LIMIT 1
      `,
      [id]
    );

    return result[0] ?? null;
  }
}