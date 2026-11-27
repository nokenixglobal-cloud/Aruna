//=======================================================================================
// apps/api/src/productions/product-categories-configuration/product-categories-configuration.service.ts
//=======================================================================================

import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { DataSource } from "typeorm";

@Injectable()
export class ProductCategoriesConfigurationService {
  constructor(
    private readonly ds: DataSource,
  ) {}

  // ============================================================
  // FIND ALL
  // ============================================================

  async findAll(
    tenantId?: string,
    companyId?: string,
    unitUuid?: string,
  ) {
    const conditions: string[] = [
      "pcc.deleted_at IS NULL",
    ];

    const params: any[] = [];

    // TENANT
    if (tenantId) {
      params.push(tenantId);

      conditions.push(
        `pcc.tenant_id = $${params.length}`,
      );
    }

    // COMPANY
    if (companyId) {
      params.push(companyId);

      conditions.push(
        `pcc.company_id = $${params.length}`,
      );
    }

    // UNIT
    if (unitUuid) {
      params.push(unitUuid);

      conditions.push(
        `pcc.unit_uuid = $${params.length}`,
      );
    }

    return this.ds.query(
      `
      SELECT
        pcc.*
      FROM inventory.product_categories_configuration pcc
      WHERE ${conditions.join(" AND ")}
      ORDER BY
        pcc.sort_order ASC,
        pcc.name ASC
      `,
      params,
    );
  }

  // ============================================================
  // FIND FOR TENANT
  // ============================================================

  async findForTenant(
    tenantId: string,
  ) {
    if (!tenantId) {
      return [];
    }

    return this.ds.query(
      `
      SELECT
        pcc.*
      FROM inventory.product_categories_configuration pcc
      WHERE pcc.tenant_id = $1
        AND pcc.company_id IS NULL
        AND pcc.unit_uuid IS NULL
        AND pcc.deleted_at IS NULL
        AND pcc.is_active = true
      ORDER BY
        pcc.sort_order ASC,
        pcc.name ASC
      `,
      [tenantId],
    );
  }

  // ============================================================
  // FIND FOR UNIT
  // ============================================================

  async findForUnit(
    unitUuid: string,
  ) {
    if (!unitUuid) {
      return [];
    }

    return this.ds.query(
      `
      SELECT
        pcc.*
      FROM inventory.product_categories_configuration pcc
      WHERE pcc.unit_uuid = $1
        AND pcc.tenant_id IS NULL
        AND pcc.company_id IS NOT NULL
        AND pcc.deleted_at IS NULL
        AND pcc.is_active = true
      ORDER BY
        pcc.sort_order ASC,
        pcc.name ASC
      `,
      [unitUuid],
    );
  }

  // ============================================================
  // FIND BY ID
  // ============================================================

  async findById(id: string) {
    const result =
      await this.ds.query(
        `
        SELECT
          pcc.*
        FROM inventory.product_categories_configuration pcc
        WHERE pcc.id = $1
          AND pcc.deleted_at IS NULL
        LIMIT 1
        `,
        [id],
      );

    if (!result.length) {
      throw new NotFoundException(
        "Product category configuration tidak ditemukan",
      );
    }

    return result[0];
  }

  // ============================================================
  // CREATE
  // ============================================================

  async create(dto: any) {
    const {
      tenant_id,
      company_id,
      unit_uuid,
      master_product_category_id,
      is_custom = false,
      code,
      name,
      description,
      icon,
      is_active = true,
      sort_order = 0,
    } = dto;

    // ==========================================================
    // VALIDASI OWNER
    // ==========================================================

    const isTenant =
      !!tenant_id &&
      !company_id &&
      !unit_uuid;

    const isUnit =
      !tenant_id &&
      !!company_id &&
      !!unit_uuid;

    if (!isTenant && !isUnit) {
      throw new BadRequestException(
        "Owner harus berupa TENANT atau UNIT",
      );
    }

    // ==========================================================
    // VALIDASI DATA
    // ==========================================================

    if (!name?.trim()) {
      throw new BadRequestException(
        "Nama kategori wajib diisi",
      );
    }

    if (!code?.trim()) {
      throw new BadRequestException(
        "Kode kategori wajib diisi",
      );
    }

    // ==========================================================
    // VALIDASI CUSTOM / MASTER
    // ==========================================================

    const custom = is_custom === true;

    if (custom) {
      if (master_product_category_id) {
        throw new BadRequestException(
          "Custom category tidak boleh memiliki master_product_category_id",
        );
      }
    } else {
      if (!master_product_category_id) {
        throw new BadRequestException(
          "master_product_category_id wajib diisi untuk category master",
        );
      }

      const master =
        await this.ds.query(
          `
          SELECT
            id,
            is_active
          FROM master.product_categories
          WHERE id = $1
            AND deleted_at IS NULL
          LIMIT 1
          `,
          [master_product_category_id],
        );

      if (!master.length) {
        throw new BadRequestException(
          "Master category tidak ditemukan",
        );
      }

      if (!master[0].is_active) {
        throw new BadRequestException(
          "Master category tidak aktif",
        );
      }
    }

    // ==========================================================
    // VALIDASI UNIT
    // ==========================================================

    if (isUnit) {
      const unit =
        await this.ds.query(
          `
          SELECT
            unit_uuid,
            company_id,
            is_active
          FROM companies.company_units
          WHERE unit_uuid = $1
          LIMIT 1
          `,
          [unit_uuid],
        );

      if (!unit.length) {
        throw new BadRequestException(
          "Unit usaha tidak ditemukan",
        );
      }

      if (unit[0].company_id !== company_id) {
        throw new BadRequestException(
          "Unit usaha tidak dimiliki oleh company tersebut",
        );
      }

      if (!unit[0].is_active) {
        throw new BadRequestException(
          "Unit usaha tidak aktif",
        );
      }
    }

    // ==========================================================
    // DUPLICATE
    // ==========================================================

    const duplicate =
      await this.ds.query(
        `
        SELECT id
        FROM inventory.product_categories_configuration
        WHERE tenant_id IS NOT DISTINCT FROM $1
          AND company_id IS NOT DISTINCT FROM $2
          AND unit_uuid IS NOT DISTINCT FROM $3
          AND LOWER(name) = LOWER($4)
          AND deleted_at IS NULL
        LIMIT 1
        `,
        [
          tenant_id ?? null,
          company_id ?? null,
          unit_uuid ?? null,
          name.trim(),
        ],
      );

    if (duplicate.length) {
      throw new BadRequestException(
        "Category configuration sudah ada",
      );
    }

    // ==========================================================
    // INSERT
    // ==========================================================

    const result =
      await this.ds.query(
        `
        INSERT INTO inventory.product_categories_configuration
        (
          tenant_id,
          company_id,
          unit_uuid,
          master_product_category_id,
          is_custom,
          code,
          name,
          description,
          icon,
          is_active,
          sort_order
        )
        VALUES
        (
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
          $11
        )
        RETURNING *
        `,
        [
          tenant_id ?? null,
          company_id ?? null,
          unit_uuid ?? null,
          master_product_category_id ?? null,
          custom,
          code.trim(),
          name.trim(),
          description?.trim() || null,
          icon?.trim() || null,
          is_active,
          sort_order,
        ],
      );

    return result[0];
  }

  // ============================================================
  // UPDATE
  // ============================================================

  async update(
    id: string,
    dto: any,
  ) {
    const existing =
      await this.findById(id);

    const masterId =
      dto.master_product_category_id !== undefined
        ? dto.master_product_category_id
        : existing.master_product_category_id;

    const custom =
      dto.is_custom !== undefined
        ? dto.is_custom === true
        : existing.is_custom;

    const code =
      dto.code !== undefined
        ? dto.code?.trim()
        : existing.code;

    const name =
      dto.name !== undefined
        ? dto.name?.trim()
        : existing.name;

    const description =
      dto.description !== undefined
        ? dto.description?.trim() || null
        : existing.description;

    const icon =
      dto.icon !== undefined
        ? dto.icon?.trim() || null
        : existing.icon;

    const isActive =
      dto.is_active !== undefined
        ? dto.is_active
        : existing.is_active;

    const sortOrder =
      dto.sort_order !== undefined
        ? dto.sort_order
        : existing.sort_order;

    if (!name) {
      throw new BadRequestException(
        "Nama kategori wajib diisi",
      );
    }

    if (!code) {
      throw new BadRequestException(
        "Kode kategori wajib diisi",
      );
    }

    // ==========================================================
    // VALIDASI MASTER / CUSTOM
    // ==========================================================

    if (custom) {
      if (masterId) {
        throw new BadRequestException(
          "Custom category tidak boleh memiliki master_product_category_id",
        );
      }
    } else {
      if (!masterId) {
        throw new BadRequestException(
          "master_product_category_id wajib diisi",
        );
      }

      const master =
        await this.ds.query(
          `
          SELECT
            id,
            is_active
          FROM master.product_categories
          WHERE id = $1
            AND deleted_at IS NULL
          LIMIT 1
          `,
          [masterId],
        );

      if (!master.length) {
        throw new BadRequestException(
          "Master category tidak ditemukan",
        );
      }

      if (!master[0].is_active) {
        throw new BadRequestException(
          "Master category tidak aktif",
        );
      }
    }

    // ==========================================================
    // DUPLICATE
    // ==========================================================

    const duplicate =
      await this.ds.query(
        `
        SELECT id
        FROM inventory.product_categories_configuration
        WHERE tenant_id IS NOT DISTINCT FROM $1
          AND company_id IS NOT DISTINCT FROM $2
          AND unit_uuid IS NOT DISTINCT FROM $3
          AND LOWER(name) = LOWER($4)
          AND id <> $5
          AND deleted_at IS NULL
        LIMIT 1
        `,
        [
          existing.tenant_id,
          existing.company_id,
          existing.unit_uuid,
          name,
          id,
        ],
      );

    if (duplicate.length) {
      throw new BadRequestException(
        "Category configuration dengan nama tersebut sudah ada",
      );
    }

    // ==========================================================
    // UPDATE
    // ==========================================================

    const result =
      await this.ds.query(
        `
        UPDATE inventory.product_categories_configuration
        SET
          master_product_category_id = $2,
          is_custom = $3,
          code = $4,
          name = $5,
          description = $6,
          icon = $7,
          is_active = $8,
          sort_order = $9,
          updated_at = now()
        WHERE id = $1
          AND deleted_at IS NULL
        RETURNING *
        `,
        [
          id,
          masterId ?? null,
          custom,
          code,
          name,
          description,
          icon,
          isActive,
          sortOrder,
        ],
      );

    if (!result.length) {
      throw new NotFoundException(
        "Product category configuration tidak ditemukan",
      );
    }

    return result[0];
  }

  // ============================================================
  // TOGGLE
  // ============================================================

  async toggle(id: string) {
    const result =
      await this.ds.query(
        `
        UPDATE inventory.product_categories_configuration
        SET
          is_active = NOT is_active,
          updated_at = now()
        WHERE id = $1
          AND deleted_at IS NULL
        RETURNING *
        `,
        [id],
      );

    if (!result.length) {
      throw new NotFoundException(
        "Product category configuration tidak ditemukan",
      );
    }

    return result[0];
  }

  // ============================================================
  // DELETE
  // ============================================================

  async remove(id: string) {
    const existing =
      await this.findById(id);

    await this.ds.query(
      `
      UPDATE inventory.product_categories_configuration
      SET
        deleted_at = now(),
        is_active = false,
        updated_at = now()
      WHERE id = $1
        AND deleted_at IS NULL
      `,
      [existing.id],
    );

    return {
      success: true,
    };
  }
}