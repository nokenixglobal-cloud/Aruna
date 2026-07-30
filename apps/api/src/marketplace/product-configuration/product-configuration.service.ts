//================================================================================
// apps\api\src\marketplace\product-configuration\product-configuration.service.ts
//================================================================================

import { Injectable, BadRequestException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, DataSource } from "typeorm";
import { ProductConfiguration } from "./entities/product-configuration.entity";
import { SaveProductConfigurationDto } from "./dto/save-product-configuration.dto";

@Injectable()
export class ProductConfigurationService {
  constructor(
    @InjectRepository(ProductConfiguration)
    private readonly repo: Repository<ProductConfiguration>,
    private readonly ds: DataSource, // 🔥 TAMBAHKAN INI
  ) {}

  // ================= SAVE =================
  async saveConfiguration(
    dto: SaveProductConfigurationDto,
    tenantId?: string
  ) {
    let {
      unit_uuid,
      product_type_ids,
      category_ids = [],
    } = dto;

    // ================= NORMALISASI TENANT =================
    const tenant_id =
      tenantId && tenantId !== "undefined"
        ? tenantId
        : dto.tenant_id && dto.tenant_id !== "undefined"
        ? dto.tenant_id
        : null;

    // ==================================================
    // VALIDASI SCOPE (UNIT → TENANT)
    // ==================================================
    let scopeField: "tenant_id" | "unit_uuid";
    let scopeValue: string;

    if (unit_uuid) {
      scopeField = "unit_uuid";
      scopeValue = unit_uuid;
    } else if (tenant_id) {
      scopeField = "tenant_id";
      scopeValue = tenant_id;
    } else {
      throw new BadRequestException(
        "unit_uuid atau tenant_id wajib diisi"
      );
    }

    // ================= VALIDASI =================
    if (!product_type_ids || product_type_ids.length === 0) {
      throw new BadRequestException("product_type_ids wajib diisi");
    }

    // ==================================================
    // SOFT DELETE CONFIG LAMA
    // ==================================================
    await this.repo.delete({
      [scopeField]: scopeValue,
    });

    // ==================================================
    // BUILD ROWS BARU
    // ==================================================
    const rows: Partial<ProductConfiguration>[] = [];
    for (const typeId of product_type_ids) {
      const type = await this.ds.query(
        `
        SELECT product_category_id
        FROM inventory.product_types
        WHERE id = $1
        LIMIT 1
        `,
        [typeId]
      );

      const categoryId = type[0]?.product_category_id || null;
      rows.push({
        ...(tenant_id && { tenant_id }),
        ...(unit_uuid && { unit_uuid }),
        product_type_id: typeId,
        product_category_id: categoryId,
        is_active: true,
      });
    }
    // ==================================================
    // SAVE
    // ==================================================
    return this.repo.save(rows);
  }

  // ================= GET BY TENANT =================
  async getConfigurationByTenant(tenant_id: string) {
    return this.repo.query(
      `
      SELECT
        pc.id,
        pc.product_category_id,
        pcg.name AS product_category_name,
        pcg.code AS product_category_code,
        pcg.description AS product_category_description,

        pc.product_type_id,
        pt.name AS product_type_name,
        pt.code AS product_type_code,
        pt.description AS product_type_description

      FROM production.product_configuration pc
      JOIN inventory.product_types pt
        ON pt.id = pc.product_type_id
      LEFT JOIN inventory.product_categories pcg
        ON pcg.id = pc.product_category_id

      WHERE pc.tenant_id = $1
        AND pc.deleted_at IS NULL
        AND pc.is_active = true

      ORDER BY pcg.name NULLS LAST, pt.name
      `,
      [tenant_id]
    );
  }
  // ================= GET BY UNIT =================
  async getConfigurationByUnit(unit_uuid: string) {
    return this.repo.query(
      `
      SELECT
        pc.id,
        pc.product_category_id,
        pcg.name AS product_category_name,
        pc.product_type_id,
        pt.name AS product_type_name
      FROM production.product_configuration pc
      JOIN inventory.product_types pt
        ON pt.id = pc.product_type_id
      LEFT JOIN inventory.product_categories pcg
        ON pcg.id = pc.product_category_id
      WHERE pc.unit_uuid = $1
        AND pc.deleted_at IS NULL
        AND pc.is_active = true
      ORDER BY pcg.name NULLS LAST, pt.name
      `,
      [unit_uuid]
    );
  }
}