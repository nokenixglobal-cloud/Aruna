// ====================================================================
// apps\api\src\sales\sales.transactions\services\inventory-stock.service.ts
// ====================================================================

import {
  BadRequestException,
  Injectable,
} from '@nestjs/common';
import { EntityManager } from 'typeorm';

@Injectable()
export class InventoryStockService {
  /**
   * Mengurangi stock barang normal / variant saat checkout.
   *
   * Scope:
   * - UNIT   : unit_uuid terisi, tenant_id NULL
   * - TENANT : tenant_id terisi, unit_uuid NULL
   *
   * Method ini harus dipanggil menggunakan EntityManager dari
   * QueryRunner transaction checkout.
   */
  async deductStock(
    manager: EntityManager,
    params: {
      productId: string;
      variantId?: string | null;
      quantity: number;
      warehouseId: string;
      tenantId: string | null;
      unitUuid: string | null;
    },
  ): Promise<void> {
    const {
      productId,
      variantId = null,
      quantity,
      warehouseId,
      tenantId,
      unitUuid,
    } = params;

    // ================================================================
    // VALIDASI
    // ================================================================

    if (!productId) {
      throw new BadRequestException(
        'Product ID wajib diisi.',
      );
    }

    if (!quantity || quantity <= 0) {
      throw new BadRequestException(
        'Quantity stock harus lebih besar dari 0.',
      );
    }

    if (!warehouseId) {
      throw new BadRequestException(
        'Warehouse ID wajib diisi.',
      );
    }

    const isTenantScope =
      !!tenantId && !unitUuid;

    const isUnitScope =
      !!unitUuid && !tenantId;

    if (!isTenantScope && !isUnitScope) {
      throw new BadRequestException(
        'Scope harus memiliki tepat satu: tenant_id atau unit_uuid.',
      );
    }

    // ================================================================
    // LOCK STOCK
    // ================================================================

    const scopeColumn =
      isTenantScope
        ? 'tenant_id'
        : 'unit_uuid';

    const scopeValue =
      isTenantScope
        ? tenantId
        : unitUuid;


console.log('DEBUG DEDUCT STOCK', {
  productId,
  variantId,
  quantity,
  warehouseId,
  tenantId,
  unitUuid,
});
        
    const stocks =
      await manager.query(
        `
        SELECT
          id,
          product_id,
          variant_id,
          warehouse_id,
          qty_on_hand,
          qty_reserved,
          qty_available
        FROM inventory.inventory_stocks
        WHERE product_id = $1
        AND (
          variant_id = $2
          OR (
            variant_id IS NULL
            AND $2 IS NULL
          )
        )
        AND warehouse_id = $3
        AND ${scopeColumn} = $4
        AND ${
          isTenantScope
            ? 'unit_uuid IS NULL'
            : 'tenant_id IS NULL'
        }
        FOR UPDATE
        `,
        [
          productId,
          variantId,
          warehouseId,
          scopeValue,
        ],
      );

    if (!stocks.length) {
      throw new BadRequestException(
        'Data stock tidak ditemukan.',
      );
    }

    const stock =
      stocks[0];

    // ================================================================
    // VALIDASI STOCK
    // ================================================================

    const qtyOnHand =
      Number(
        stock.qty_on_hand || 0,
      );

    const qtyReserved =
      Number(
        stock.qty_reserved || 0,
      );

    const qtyAvailable =
      Number(
        stock.qty_available || 0,
      );

    if (
      qtyAvailable < quantity
    ) {
      throw new BadRequestException(
        `Stock tidak cukup. Tersedia: ${qtyAvailable}, dibutuhkan: ${quantity}.`,
      );
    }

    // ================================================================
    // HITUNG STOCK BARU
    // ================================================================

    const newQtyOnHand =
      qtyOnHand - quantity;

    const newQtyAvailable =
      qtyAvailable - quantity;

    // qty_reserved tidak berubah karena checkout
    // langsung mengurangi stock tersedia.
    const newQtyReserved =
      qtyReserved;

    if (
      newQtyOnHand < 0 ||
      newQtyAvailable < 0
    ) {
      throw new BadRequestException(
        'Stock tidak boleh menjadi negatif.',
      );
    }

    // ================================================================
    // UPDATE INVENTORY STOCK
    // ================================================================

    await manager.query(
      `
      UPDATE inventory.inventory_stocks
      SET
        qty_on_hand = $1,
        qty_reserved = $2,
        qty_available = $3,
        last_movement_at = NOW(),
        updated_at = NOW()
      WHERE id = $4
      `,
      [
        newQtyOnHand,
        newQtyReserved,
        newQtyAvailable,
        stock.id,
      ],
    );
  }
}