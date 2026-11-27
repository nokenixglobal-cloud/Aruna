// ====================================================================
// apps\api\src\sales\sales.transactions\services\assembled-stock.service.ts
// ====================================================================

import {
  BadRequestException,
  Injectable,
} from '@nestjs/common';
import { EntityManager } from 'typeorm';

@Injectable()
export class AssembledStockService {
  /**
   * Kurangi stock komponen dari sebuah assembled product.
   *
   * Scope:
   * - UNIT   : unit_uuid terisi, tenant_id NULL
   * - TENANT : tenant_id terisi, unit_uuid NULL
   *
   * Semua query menggunakan EntityManager yang berasal dari
   * QueryRunner transaction milik checkout.
   */
  async deductComponents(
    manager: EntityManager,
    params: {
      assembledProductId: string;
      quantity: number;
      warehouseId: string;
      tenantId: string | null;
      unitUuid: string | null;
    },
  ): Promise<void> {
    const {
      assembledProductId,
      quantity,
      warehouseId,
      tenantId,
      unitUuid,
    } = params;

    if (!assembledProductId) {
      throw new BadRequestException(
        'Assembled product ID wajib diisi.',
      );
    }

    if (!quantity || quantity <= 0) {
      throw new BadRequestException(
        'Quantity assembled product harus lebih besar dari 0.',
      );
    }

    if (!warehouseId) {
      throw new BadRequestException(
        'Warehouse ID wajib diisi untuk pengurangan stock.',
      );
    }

    // ================================================================
    // VALIDASI SCOPE
    // ================================================================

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
    // AMBIL COMPONENT ASSEMBLED
    // ================================================================

    const scopeWhere = isTenantScope
      ? `
          c.tenant_id = $2
          AND c.unit_uuid IS NULL
        `
      : `
          c.unit_uuid = $2
          AND c.tenant_id IS NULL
        `;

    const scopeValue =
      isTenantScope
        ? tenantId
        : unitUuid;

    const components =
      await manager.query(
        `
        SELECT
          c.id,
          c.assembled_product_id,
          c.product_id,
          c.variant_id,
          c.name,
          c.quantity,
          c.coefficient
        FROM inventory.product_assembled_components c
        WHERE c.assembled_product_id = $1
        AND ${scopeWhere}
        ORDER BY c.id ASC
        `,
        [
          assembledProductId,
          scopeValue,
        ],
      );

    if (!components.length) {
      throw new BadRequestException(
        `Komponen assembled product tidak ditemukan: ${assembledProductId}`,
      );
    }

    // ================================================================
    // PROSES SETIAP COMPONENT
    // ================================================================

    for (const component of components) {
      if (!component.product_id) {
        throw new BadRequestException(
          `Komponen "${component.name}" tidak memiliki product_id.`,
        );
      }

      const componentQuantity =
        Number(component.quantity || 0);

      const coefficient =
        Number(
          component.coefficient || 1,
        );

      const requiredQty =
        quantity *
        componentQuantity *
        coefficient;

      if (
        !Number.isFinite(requiredQty) ||
        requiredQty <= 0
      ) {
        throw new BadRequestException(
          `Quantity komponen "${component.name}" tidak valid.`,
        );
      }

      await this.deductStock(
        manager,
        {
          productId:
            component.product_id,
          variantId:
            component.variant_id ||
            null,
          warehouseId,
          requiredQty,
          tenantId,
          unitUuid,
          componentName:
            component.name,
        },
      );
    }
  }

  // ================================================================
  // DEDUCT STOCK
  // ================================================================

  private async deductStock(
    manager: EntityManager,
    params: {
      productId: string;
      variantId: string | null;
      warehouseId: string;
      requiredQty: number;
      tenantId: string | null;
      unitUuid: string | null;
      componentName: string;
    },
  ): Promise<void> {
    const {
      productId,
      variantId,
      warehouseId,
      requiredQty,
      tenantId,
      unitUuid,
      componentName,
    } = params;

    const isTenantScope =
      !!tenantId && !unitUuid;

    const scopeWhere = isTenantScope
      ? `
          tenant_id = $4
          AND unit_uuid IS NULL
        `
      : `
          unit_uuid = $4
          AND tenant_id IS NULL
        `;

    const scopeValue =
      isTenantScope
        ? tenantId
        : unitUuid;

    // ================================================================
    // LOCK STOCK ROW
    // ================================================================

    const stocks =
      await manager.query(
        `
        SELECT
          id,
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
        AND ${scopeWhere}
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
        `Stock tidak ditemukan untuk komponen "${componentName}".`,
      );
    }

    const stock =
      stocks[0];

    const qtyOnHand =
      Number(
        stock.qty_on_hand || 0,
      );

    const qtyAvailable =
      Number(
        stock.qty_available || 0,
      );

    if (
      qtyAvailable < requiredQty
    ) {
      throw new BadRequestException(
        `Stock tidak cukup untuk komponen "${componentName}". Tersedia: ${qtyAvailable}, dibutuhkan: ${requiredQty}.`,
      );
    }

    const newQtyOnHand =
      qtyOnHand -
      requiredQty;

    const newQtyAvailable =
      qtyAvailable -
      requiredQty;

    // ================================================================
    // UPDATE STOCK
    // ================================================================

    await manager.query(
      `
      UPDATE inventory.inventory_stocks
      SET
        qty_on_hand = $1,
        qty_available = $2,
        updated_at = NOW(),
        last_movement_at = NOW()
      WHERE id = $3
      `,
      [
        newQtyOnHand,
        newQtyAvailable,
        stock.id,
      ],
    );
  }
}