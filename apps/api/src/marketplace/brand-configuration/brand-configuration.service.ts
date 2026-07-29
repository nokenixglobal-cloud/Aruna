//=============================================================================================
// BrandConfigurationService (FINAL PERFECT - CLEAN + HARD DELETE + SYNC MASTER)
//=============================================================================================

import { Injectable, BadRequestException } from "@nestjs/common";
import { DataSource } from "typeorm";

@Injectable()
export class BrandConfigurationService {
  constructor(private ds: DataSource) {}

  // ================= TENANT =================
  async getByTenant(tenantId: string) {
    return this.ds.query(
      `
      SELECT 
        bc.id,
        bc.brand_id,
        b.name,
        b.kode AS code,
        b.description,
        bc.is_active
      FROM production.brand_configuration bc
      JOIN inventory.brands b 
        ON b.id = bc.brand_id
      WHERE 
        bc.tenant_id = $1
      ORDER BY b.name ASC
      `,
      [tenantId]
    );
  }

  async updateByTenant(tenantId: string, brandIds: string[]) {
    if (!brandIds?.length) {
      throw new BadRequestException("Minimal 1 brand harus dipilih");
    }

    const uniqueIds = Array.from(new Set(brandIds));

    await this.ds.transaction(async (trx) => {
      // ✅ HARD DELETE CONFIG
      await trx.query(
        `
        DELETE FROM production.brand_configuration
        WHERE tenant_id = $1
        `,
        [tenantId]
      );

      // ✅ INSERT ULANG
      const values = uniqueIds
        .map((_, i) => `($1,$${i + 2},true)`)
        .join(",");

      await trx.query(
        `
        INSERT INTO production.brand_configuration
        (tenant_id, brand_id, is_active)
        VALUES ${values}
        `,
        [tenantId, ...uniqueIds]
      );
    });

    return { success: true };
  }

  // ================= UNIT =================
  async getByUnit(unitId: string) {
    return this.ds.query(
      `
      SELECT 
        bc.id,
        bc.brand_id,
        b.name,
        b.kode AS code,
        b.description,
        bc.is_active
      FROM production.brand_configuration bc
      JOIN inventory.brands b 
        ON b.id = bc.brand_id
      WHERE 
        bc.unit_uuid = $1
      ORDER BY b.name ASC
      `,
      [unitId]
    );
  }

  // ================= UPDATE UNIT =================

  async updateByUnit(unitId: string, brandIds: string[]) {
    if (!brandIds?.length) {
      throw new BadRequestException("Minimal 1 brand harus dipilih");
    }

    const uniqueIds = Array.from(new Set(brandIds));

    await this.ds.transaction(async (trx) => {
      // ✅ 1. HARD DELETE CONFIG (clean reset)
      await trx.query(
        `
        DELETE FROM production.brand_configuration
        WHERE unit_uuid = $1
        `,
        [unitId]
      );

      // ✅ 2. NONAKTIFKAN SEMUA BRAND MILIK UNIT
      await trx.query(
        `
        UPDATE inventory.brands
        SET is_active = false
        WHERE unit_uuid = $1
          AND scope = 'unit'
        `,
        [unitId]
      );

      // ✅ 3. AKTIFKAN KEMBALI BRAND YANG DIPILIH
      await trx.query(
        `
        UPDATE inventory.brands
        SET is_active = true
        WHERE id = ANY($1)
        `,
        [uniqueIds]
      );

      // ✅ 4. INSERT CONFIG BARU
      const values = uniqueIds
        .map((_, i) => `($1,$${i + 2},true)`)
        .join(",");

      await trx.query(
        `
        INSERT INTO production.brand_configuration
        (unit_uuid, brand_id, is_active)
        VALUES ${values}
        `,
        [unitId, ...uniqueIds]
      );
    });

    return { success: true };
  }
  // ================= TOGGLE =================
  async toggleActive(id: string, isActive: boolean) {
    await this.ds.query(
      `
      UPDATE production.brand_configuration
      SET is_active = $2
      WHERE id = $1
      `,
      [id, isActive]
    );

    return { success: true };
  }


  // ================= DELETE SINGLE (SMART DELETE) =================
  async deleteOne(id: string) {
    // 🔥 ambil brand_id dulu
    const data = await this.ds.query(
      `
      SELECT brand_id FROM production.brand_configuration
      WHERE id = $1
      `,
      [id]
    );

    const brandId = data?.[0]?.brand_id;

    if (brandId) {
      // 🔥 cek apakah dipakai produk
      const used = await this.ds.query(
        `
        SELECT COUNT(*) as total
        FROM inventory.products
        WHERE brand_id = $1
        `,
        [brandId]
      );

      if (Number(used[0].total) === 0) {
        // ✅ tidak dipakai → HARD DELETE master
        await this.ds.query(
          `
          DELETE FROM inventory.brands
          WHERE id = $1
          `,
          [brandId]
        );
      } else {
        // ❌ dipakai → NONAKTIFKAN saja
        await this.ds.query(
          `
          UPDATE inventory.brands
          SET is_active = false
          WHERE id = $1
          `,
          [brandId]
        );
      }
    }

    // ✅ hapus config
    await this.ds.query(
      `
      DELETE FROM production.brand_configuration
      WHERE id = $1
      `,
      [id]
    );

    return { success: true };
  }
}