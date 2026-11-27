//=======================================================================================
// apps/api/src/productions/product-types-configuration/product-types-configuration.service.ts
//=======================================================================================

import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { DataSource } from "typeorm";

@Injectable()
export class ProductTypesConfigurationService {
  constructor(private readonly ds: DataSource) {}

  async findAll(
    tenantId?: string,
    companyId?: string,
    unitUuid?: string,
    productCategoryConfigurationId?: string,
  ) {
    const conditions: string[] = ["ptc.deleted_at IS NULL"];
    const params: any[] = [];

    if (tenantId) {
      params.push(tenantId);
      conditions.push(`ptc.tenant_id = $${params.length}`);
    }

    if (companyId) {
      params.push(companyId);
      conditions.push(`ptc.company_id = $${params.length}`);
    }

    if (unitUuid) {
      params.push(unitUuid);
      conditions.push(`ptc.unit_uuid = $${params.length}`);
    }

    if (productCategoryConfigurationId) {
      params.push(productCategoryConfigurationId);
      conditions.push(
        `ptc.product_category_configuration_id = $${params.length}`,
      );
    }

    return this.ds.query(
      `
      SELECT ptc.*
      FROM inventory.product_types_configuration ptc
      WHERE ${conditions.join(" AND ")}
      ORDER BY ptc.sort_order ASC, ptc.name ASC
      `,
      params,
    );
  }

  async findForTenant(tenantId: string) {
    if (!tenantId) return [];

    return this.ds.query(
      `
      SELECT ptc.*
      FROM inventory.product_types_configuration ptc
      WHERE ptc.tenant_id = $1
        AND ptc.company_id IS NULL
        AND ptc.unit_uuid IS NULL
        AND ptc.deleted_at IS NULL
        AND ptc.is_active = true
      ORDER BY ptc.sort_order ASC, ptc.name ASC
      `,
      [tenantId],
    );
  }

  async findForUnit(unitUuid: string) {
    if (!unitUuid) return [];

    return this.ds.query(
      `
      SELECT ptc.*
      FROM inventory.product_types_configuration ptc
      WHERE ptc.unit_uuid = $1
        AND ptc.tenant_id IS NULL
        AND ptc.company_id IS NOT NULL
        AND ptc.deleted_at IS NULL
        AND ptc.is_active = true
      ORDER BY ptc.sort_order ASC, ptc.name ASC
      `,
      [unitUuid],
    );
  }

  async findByCategory(categoryConfigurationId: string) {
    if (!categoryConfigurationId) return [];

    return this.ds.query(
      `
      SELECT ptc.*
      FROM inventory.product_types_configuration ptc
      WHERE ptc.product_category_configuration_id = $1
        AND ptc.deleted_at IS NULL
        AND ptc.is_active = true
      ORDER BY ptc.sort_order ASC, ptc.name ASC
      `,
      [categoryConfigurationId],
    );
  }

  async findById(id: string) {
    const result = await this.ds.query(
      `
      SELECT ptc.*
      FROM inventory.product_types_configuration ptc
      WHERE ptc.id = $1
        AND ptc.deleted_at IS NULL
      LIMIT 1
      `,
      [id],
    );

    if (!result.length) {
      throw new NotFoundException(
        "Product type configuration tidak ditemukan",
      );
    }

    return result[0];
  }

  async create(dto: any) {
    const {
      tenant_id,
      company_id,
      unit_uuid,
      product_category_configuration_id,
      master_product_type_id,
      is_custom = false,
      code,
      name,
      description,
      icon,
      is_active = true,
      sort_order = 0,
    } = dto;

    /*
     * OWNER:
     *
     * TENANT
     * tenant_id = value
     * company_id = null
     * unit_uuid = null
     *
     * UNIT
     * tenant_id = null
     * company_id = value
     * unit_uuid = value
     */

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

    if (!product_category_configuration_id) {
      throw new BadRequestException(
        "product_category_configuration_id wajib diisi",
      );
    }

    if (!name?.trim()) {
      throw new BadRequestException(
        "Nama product type wajib diisi",
      );
    }

    if (!code?.trim()) {
      throw new BadRequestException(
        "Kode product type wajib diisi",
      );
    }

    /*
     * Validate category configuration ownership.
     *
     * Product type harus berada pada category configuration
     * dengan owner yang sama.
     */

    const categoryResult = await this.ds.query(
      `
      SELECT
        id,
        tenant_id,
        company_id,
        unit_uuid,
        is_active
      FROM inventory.product_categories_configuration
      WHERE id = $1
        AND deleted_at IS NULL
      LIMIT 1
      `,
      [product_category_configuration_id],
    );

    if (!categoryResult.length) {
      throw new BadRequestException(
        "Product category configuration tidak ditemukan",
      );
    }

    const category = categoryResult[0];

    if (!category.is_active) {
      throw new BadRequestException(
        "Product category configuration tidak aktif",
      );
    }

    if (isTenant) {
      if (
        category.tenant_id !== tenant_id ||
        category.company_id !== null ||
        category.unit_uuid !== null
      ) {
        throw new BadRequestException(
          "Product category configuration bukan milik tenant tersebut",
        );
      }
    }

    if (isUnit) {
      if (
        category.tenant_id !== null ||
        category.company_id !== company_id ||
        category.unit_uuid !== unit_uuid
      ) {
        throw new BadRequestException(
          "Product category configuration bukan milik unit tersebut",
        );
      }
    }

    /*
     * Validate UNIT.
     */
    if (isUnit) {
      const unitResult = await this.ds.query(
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

      if (!unitResult.length) {
        throw new BadRequestException(
          "Unit usaha tidak ditemukan",
        );
      }

      if (unitResult[0].company_id !== company_id) {
        throw new BadRequestException(
          "Unit usaha tidak dimiliki oleh company tersebut",
        );
      }

      if (!unitResult[0].is_active) {
        throw new BadRequestException(
          "Unit usaha tidak aktif",
        );
      }
    }

    /*
     * MASTER / CUSTOM
     */
    const custom = is_custom === true;

    if (custom) {
      if (master_product_type_id) {
        throw new BadRequestException(
          "Custom product type tidak boleh memiliki master_product_type_id",
        );
      }
    } else {
      if (!master_product_type_id) {
        throw new BadRequestException(
          "master_product_type_id wajib diisi untuk product type master",
        );
      }

      const masterResult = await this.ds.query(
        `
        SELECT
          id,
          product_category_id,
          is_active
        FROM master.product_types
        WHERE id = $1
          AND deleted_at IS NULL
        LIMIT 1
        `,
        [master_product_type_id],
      );

      if (!masterResult.length) {
        throw new BadRequestException(
          "Master product type tidak ditemukan",
        );
      }

      if (!masterResult[0].is_active) {
        throw new BadRequestException(
          "Master product type tidak aktif",
        );
      }

      /*
       * Master product type harus berasal dari
       * master category yang sesuai dengan category configuration.
       */
      const masterCategoryResult = await this.ds.query(
        `
        SELECT master_product_category_id
        FROM inventory.product_categories_configuration
        WHERE id = $1
          AND deleted_at IS NULL
        LIMIT 1
        `,
        [product_category_configuration_id],
      );

      if (
        !masterCategoryResult.length ||
        masterCategoryResult[0].master_product_category_id !==
          masterResult[0].product_category_id
      ) {
        throw new BadRequestException(
          "Master product type tidak sesuai dengan product category configuration",
        );
      }
    }

    /*
     * Duplicate name dalam owner + category configuration.
     */
    const duplicate = await this.ds.query(
      `
      SELECT id
      FROM inventory.product_types_configuration
      WHERE tenant_id IS NOT DISTINCT FROM $1
        AND company_id IS NOT DISTINCT FROM $2
        AND unit_uuid IS NOT DISTINCT FROM $3
        AND product_category_configuration_id = $4
        AND LOWER(name) = LOWER($5)
        AND deleted_at IS NULL
      LIMIT 1
      `,
      [
        tenant_id ?? null,
        company_id ?? null,
        unit_uuid ?? null,
        product_category_configuration_id,
        name.trim(),
      ],
    );

    if (duplicate.length) {
      throw new BadRequestException(
        "Product type configuration sudah ada",
      );
    }

    const result = await this.ds.query(
      `
      INSERT INTO inventory.product_types_configuration
      (
        tenant_id,
        company_id,
        unit_uuid,
        product_category_configuration_id,
        master_product_type_id,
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
        $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12
      )
      RETURNING *
      `,
      [
        tenant_id ?? null,
        company_id ?? null,
        unit_uuid ?? null,
        product_category_configuration_id,
        master_product_type_id ?? null,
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

  async update(id: string, dto: any) {
    const existing = await this.findById(id);

    const categoryId =
      dto.product_category_configuration_id !== undefined
        ? dto.product_category_configuration_id
        : existing.product_category_configuration_id;

    const masterId =
      dto.master_product_type_id !== undefined
        ? dto.master_product_type_id
        : existing.master_product_type_id;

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

    if (!categoryId) {
      throw new BadRequestException(
        "product_category_configuration_id wajib diisi",
      );
    }

    if (!name) {
      throw new BadRequestException(
        "Nama product type wajib diisi",
      );
    }

    if (!code) {
      throw new BadRequestException(
        "Kode product type wajib diisi",
      );
    }

    /*
     * Validate category configuration.
     */
    const categoryResult = await this.ds.query(
      `
      SELECT
        id,
        tenant_id,
        company_id,
        unit_uuid,
        is_active
      FROM inventory.product_categories_configuration
      WHERE id = $1
        AND deleted_at IS NULL
      LIMIT 1
      `,
      [categoryId],
    );

    if (!categoryResult.length) {
      throw new BadRequestException(
        "Product category configuration tidak ditemukan",
      );
    }

    const category = categoryResult[0];

    if (!category.is_active) {
      throw new BadRequestException(
        "Product category configuration tidak aktif",
      );
    }

    /*
     * Category owner harus sama dengan existing product type owner.
     */
    if (
      category.tenant_id !== existing.tenant_id ||
      category.company_id !== existing.company_id ||
      category.unit_uuid !== existing.unit_uuid
    ) {
      throw new BadRequestException(
        "Product category configuration tidak sesuai dengan owner product type",
      );
    }

    /*
     * MASTER / CUSTOM
     */
    if (custom) {
      if (masterId) {
        throw new BadRequestException(
          "Custom product type tidak boleh memiliki master_product_type_id",
        );
      }
    } else {
      if (!masterId) {
        throw new BadRequestException(
          "master_product_type_id wajib diisi",
        );
      }

      const masterResult = await this.ds.query(
        `
        SELECT
          id,
          product_category_id,
          is_active
        FROM master.product_types
        WHERE id = $1
          AND deleted_at IS NULL
        LIMIT 1
        `,
        [masterId],
      );

      if (!masterResult.length) {
        throw new BadRequestException(
          "Master product type tidak ditemukan",
        );
      }

      if (!masterResult[0].is_active) {
        throw new BadRequestException(
          "Master product type tidak aktif",
        );
      }

      if (
        masterResult[0].product_category_id !==
        category.master_product_category_id
      ) {
        throw new BadRequestException(
          "Master product type tidak sesuai dengan product category configuration",
        );
      }
    }

    /*
     * Duplicate name dalam owner + category configuration.
     */
    const duplicate = await this.ds.query(
      `
      SELECT id
      FROM inventory.product_types_configuration
      WHERE tenant_id IS NOT DISTINCT FROM $1
        AND company_id IS NOT DISTINCT FROM $2
        AND unit_uuid IS NOT DISTINCT FROM $3
        AND product_category_configuration_id = $4
        AND LOWER(name) = LOWER($5)
        AND id <> $6
        AND deleted_at IS NULL
      LIMIT 1
      `,
      [
        existing.tenant_id,
        existing.company_id,
        existing.unit_uuid,
        categoryId,
        name,
        id,
      ],
    );

    if (duplicate.length) {
      throw new BadRequestException(
        "Product type configuration dengan nama tersebut sudah ada",
      );
    }

    const result = await this.ds.query(
      `
      UPDATE inventory.product_types_configuration
      SET
        product_category_configuration_id = $2,
        master_product_type_id = $3,
        is_custom = $4,
        code = $5,
        name = $6,
        description = $7,
        icon = $8,
        is_active = $9,
        sort_order = $10,
        updated_at = now()
      WHERE id = $1
        AND deleted_at IS NULL
      RETURNING *
      `,
      [
        id,
        categoryId,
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
        "Product type configuration tidak ditemukan",
      );
    }

    return result[0];
  }

  async toggle(id: string) {
    const result = await this.ds.query(
      `
      UPDATE inventory.product_types_configuration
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
        "Product type configuration tidak ditemukan",
      );
    }

    return result[0];
  }

  async remove(id: string) {
    const existing = await this.findById(id);

    await this.ds.query(
      `
      UPDATE inventory.product_types_configuration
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