//=================================================================================
// apps/api/src/master/master-product-categories/product-categories.service.ts
//=================================================================================

import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";

import { DataSource } from "typeorm";

@Injectable()
export class ProductCategoriesService {
  constructor(
    private readonly ds: DataSource,
  ) {}

  // ============================================================
  // FIND ALL MASTER
  // ============================================================

  async findAll() {
    return this.ds.query(`
      SELECT
        pc.*
      FROM master.product_categories pc
      WHERE pc.is_active = true
        AND pc.deleted_at IS NULL
      ORDER BY
        pc.sort_order ASC,
        pc.name ASC
    `);
  }

  // ============================================================
  // CREATE MASTER
  // ============================================================

  async create(dto: any) {
    const {
      code,
      name,
      description,
      icon,
      sort_order,
    } = dto;

    if (!name?.trim()) {
      throw new BadRequestException(
        "Nama kategori wajib diisi",
      );
    }

    const normalizedName = name.trim();
    const normalizedCode = code?.trim() || null;

    // ----------------------------------------------------------
    // CEK DUPLIKASI NAME
    // ----------------------------------------------------------

    const existingName =
      await this.ds.query(
        `
        SELECT id
        FROM master.product_categories
        WHERE LOWER(name) = LOWER($1)
          AND deleted_at IS NULL
        LIMIT 1
        `,
        [normalizedName],
      );

    if (existingName.length) {
      throw new BadRequestException(
        "Kategori sudah ada di master",
      );
    }

    // ----------------------------------------------------------
    // CEK DUPLIKASI CODE
    // ----------------------------------------------------------

    if (normalizedCode) {
      const existingCode =
        await this.ds.query(
          `
          SELECT id
          FROM master.product_categories
          WHERE LOWER(code) = LOWER($1)
            AND deleted_at IS NULL
          LIMIT 1
          `,
          [normalizedCode],
        );

      if (existingCode.length) {
        throw new BadRequestException(
          "Kode kategori sudah ada di master",
        );
      }
    }

    const result =
      await this.ds.query(
        `
        INSERT INTO master.product_categories
        (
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
          true,
          COALESCE($5, 0)
        )
        RETURNING *
        `,
        [
          normalizedCode,
          normalizedName,
          description?.trim() || null,
          icon?.trim() || null,
          sort_order ?? 0,
        ],
      );

    return result[0];
  }

  // ============================================================
  // UPDATE MASTER
  // ============================================================

  async update(
    id: string,
    dto: any,
  ) {
    const existing =
      await this.ds.query(
        `
        SELECT
          id,
          code,
          name,
          description,
          icon,
          sort_order
        FROM master.product_categories
        WHERE id = $1
          AND deleted_at IS NULL
        LIMIT 1
        `,
        [id],
      );

    if (!existing.length) {
      throw new NotFoundException(
        "Kategori master tidak ditemukan",
      );
    }

    const row = existing[0];

    const name =
      dto.name !== undefined
        ? dto.name.trim()
        : row.name;

    const code =
      dto.code !== undefined
        ? dto.code?.trim() || null
        : row.code;

    const description =
      dto.description !== undefined
        ? dto.description?.trim() || null
        : row.description;

    const icon =
      dto.icon !== undefined
        ? dto.icon?.trim() || null
        : row.icon;

    const sortOrder =
      dto.sort_order !== undefined
        ? dto.sort_order
        : row.sort_order;

    if (!name) {
      throw new BadRequestException(
        "Nama kategori wajib diisi",
      );
    }

    // ----------------------------------------------------------
    // CEK DUPLIKASI NAME
    // ----------------------------------------------------------

    const duplicateName =
      await this.ds.query(
        `
        SELECT id
        FROM master.product_categories
        WHERE LOWER(name) = LOWER($1)
          AND id <> $2
          AND deleted_at IS NULL
        LIMIT 1
        `,
        [name, id],
      );

    if (duplicateName.length) {
      throw new BadRequestException(
        "Kategori dengan nama tersebut sudah ada",
      );
    }

    // ----------------------------------------------------------
    // CEK DUPLIKASI CODE
    // ----------------------------------------------------------

    if (code) {
      const duplicateCode =
        await this.ds.query(
          `
          SELECT id
          FROM master.product_categories
          WHERE LOWER(code) = LOWER($1)
            AND id <> $2
            AND deleted_at IS NULL
          LIMIT 1
          `,
          [code, id],
        );

      if (duplicateCode.length) {
        throw new BadRequestException(
          "Kode kategori tersebut sudah ada",
        );
      }
    }

    const result =
      await this.ds.query(
        `
        UPDATE master.product_categories
        SET
          code = $2,
          name = $3,
          description = $4,
          icon = $5,
          sort_order = $6,
          updated_at = now()
        WHERE id = $1
          AND deleted_at IS NULL
        RETURNING *
        `,
        [
          id,
          code,
          name,
          description,
          icon,
          sortOrder,
        ],
      );

    return result[0];
  }

  // ============================================================
  // TOGGLE MASTER
  // ============================================================

  async toggle(id: string) {
    const result =
      await this.ds.query(
        `
        UPDATE master.product_categories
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
        "Kategori master tidak ditemukan",
      );
    }

    return result[0];
  }

  // ============================================================
  // DELETE MASTER
  // ============================================================

  async remove(id: string) {
    const existing =
      await this.ds.query(
        `
        SELECT id
        FROM master.product_categories
        WHERE id = $1
          AND deleted_at IS NULL
        LIMIT 1
        `,
        [id],
      );

    if (!existing.length) {
      throw new NotFoundException(
        "Kategori master tidak ditemukan",
      );
    }

    // ----------------------------------------------------------
    // CEK APAKAH MASIH DIGUNAKAN MASTER PRODUCT TYPE
    // ----------------------------------------------------------

    const used =
      await this.ds.query(
        `
        SELECT id
        FROM master.product_types
        WHERE product_category_id = $1
          AND deleted_at IS NULL
        LIMIT 1
        `,
        [id],
      );

    if (used.length) {
      throw new BadRequestException(
        "Kategori tidak dapat dihapus karena masih memiliki product type",
      );
    }

    await this.ds.query(
      `
      UPDATE master.product_categories
      SET
        deleted_at = now(),
        is_active = false,
        updated_at = now()
      WHERE id = $1
      `,
      [id],
    );

    return {
      success: true,
    };
  }
}

