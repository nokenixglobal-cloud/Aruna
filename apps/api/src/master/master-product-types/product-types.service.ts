//=======================================================================
// apps/api/src/master/master-product-types/product-types.service.ts
//=======================================================================

import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { DataSource } from "typeorm";

@Injectable()
export class ProductTypesService {
  constructor(
    private readonly ds: DataSource,
  ) {}

  // ============================================================
  // FIND ALL MASTER
  // ============================================================

  async findAll() {
    return this.ds.query(`
      SELECT
        pt.*
      FROM master.product_types pt
      WHERE pt.is_active = true
        AND pt.deleted_at IS NULL
      ORDER BY
        pt.sort_order ASC,
        pt.name ASC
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
      product_category_id,
      sort_order,
    } = dto;

    if (!name?.trim()) {
      throw new BadRequestException(
        "Nama jenis produk wajib diisi",
      );
    }

    if (!code?.trim()) {
      throw new BadRequestException(
        "Kode jenis produk wajib diisi",
      );
    }

    if (!product_category_id) {
      throw new BadRequestException(
        "Kategori produk wajib diisi",
      );
    }

    // ----------------------------------------------------------
    // VALIDASI MASTER CATEGORY
    // ----------------------------------------------------------

    const category =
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
        [product_category_id],
      );

    if (!category.length) {
      throw new BadRequestException(
        "Kategori master tidak ditemukan",
      );
    }

    if (!category[0].is_active) {
      throw new BadRequestException(
        "Kategori master tidak aktif",
      );
    }

    // ----------------------------------------------------------
    // CEK DUPLIKASI CODE
    // ----------------------------------------------------------

    const existingCode =
      await this.ds.query(
        `
        SELECT id
        FROM master.product_types
        WHERE LOWER(code) = LOWER($1)
          AND deleted_at IS NULL
        LIMIT 1
        `,
        [code.trim()],
      );

    if (existingCode.length) {
      throw new BadRequestException(
        "Kode jenis produk sudah ada di master",
      );
    }

    // ----------------------------------------------------------
    // CEK DUPLIKASI NAME DALAM CATEGORY
    // ----------------------------------------------------------

    const existingName =
      await this.ds.query(
        `
        SELECT id
        FROM master.product_types
        WHERE product_category_id = $1
          AND LOWER(name) = LOWER($2)
          AND deleted_at IS NULL
        LIMIT 1
        `,
        [
          product_category_id,
          name.trim(),
        ],
      );

    if (existingName.length) {
      throw new BadRequestException(
        "Jenis produk sudah ada pada kategori tersebut",
      );
    }

    // ----------------------------------------------------------
    // INSERT
    // ----------------------------------------------------------

    const result =
      await this.ds.query(
        `
        INSERT INTO master.product_types
        (
          product_category_id,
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
          true,
          COALESCE($6, 0)
        )
        RETURNING *
        `,
        [
          product_category_id,
          code.trim(),
          name.trim(),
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
          product_category_id,
          code,
          name,
          description,
          icon,
          sort_order
        FROM master.product_types
        WHERE id = $1
          AND deleted_at IS NULL
        LIMIT 1
        `,
        [id],
      );

    if (!existing.length) {
      throw new NotFoundException(
        "Jenis produk master tidak ditemukan",
      );
    }

    const current =
      existing[0];

    const productCategoryId =
      dto.product_category_id !== undefined
        ? dto.product_category_id
        : current.product_category_id;

    const code =
      dto.code !== undefined
        ? dto.code?.trim()
        : current.code;

    const name =
      dto.name !== undefined
        ? dto.name?.trim()
        : current.name;

    const description =
      dto.description !== undefined
        ? dto.description?.trim() || null
        : current.description;

    const icon =
      dto.icon !== undefined
        ? dto.icon?.trim() || null
        : current.icon;

    const sortOrder =
      dto.sort_order !== undefined
        ? dto.sort_order
        : current.sort_order;

    if (!name) {
      throw new BadRequestException(
        "Nama jenis produk wajib diisi",
      );
    }

    if (!code) {
      throw new BadRequestException(
        "Kode jenis produk wajib diisi",
      );
    }

    if (!productCategoryId) {
      throw new BadRequestException(
        "Kategori produk wajib diisi",
      );
    }

    // ----------------------------------------------------------
    // VALIDASI CATEGORY
    // ----------------------------------------------------------

    const category =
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
        [productCategoryId],
      );

    if (!category.length) {
      throw new BadRequestException(
        "Kategori master tidak ditemukan",
      );
    }

    if (!category[0].is_active) {
      throw new BadRequestException(
        "Kategori master tidak aktif",
      );
    }

    // ----------------------------------------------------------
    // CEK DUPLIKASI CODE
    // ----------------------------------------------------------

    const duplicateCode =
      await this.ds.query(
        `
        SELECT id
        FROM master.product_types
        WHERE LOWER(code) = LOWER($1)
          AND id <> $2
          AND deleted_at IS NULL
        LIMIT 1
        `,
        [
          code,
          id,
        ],
      );

    if (duplicateCode.length) {
      throw new BadRequestException(
        "Kode jenis produk tersebut sudah ada",
      );
    }

    // ----------------------------------------------------------
    // CEK DUPLIKASI NAME DALAM CATEGORY
    // ----------------------------------------------------------

    const duplicateName =
      await this.ds.query(
        `
        SELECT id
        FROM master.product_types
        WHERE product_category_id = $1
          AND LOWER(name) = LOWER($2)
          AND id <> $3
          AND deleted_at IS NULL
        LIMIT 1
        `,
        [
          productCategoryId,
          name,
          id,
        ],
      );

    if (duplicateName.length) {
      throw new BadRequestException(
        "Jenis produk dengan nama tersebut sudah ada pada kategori",
      );
    }

    // ----------------------------------------------------------
    // UPDATE
    // ----------------------------------------------------------

    const result =
      await this.ds.query(
        `
        UPDATE master.product_types
        SET
          product_category_id = $2,
          code = $3,
          name = $4,
          description = $5,
          icon = $6,
          sort_order = $7,
          updated_at = now()
        WHERE id = $1
          AND deleted_at IS NULL
        RETURNING *
        `,
        [
          id,
          productCategoryId,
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
        UPDATE master.product_types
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
        "Jenis produk master tidak ditemukan",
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
        FROM master.product_types
        WHERE id = $1
          AND deleted_at IS NULL
        LIMIT 1
        `,
        [id],
      );

    if (!existing.length) {
      throw new NotFoundException(
        "Jenis produk master tidak ditemukan",
      );
    }

    // ----------------------------------------------------------
    // SOFT DELETE
    // ----------------------------------------------------------

    await this.ds.query(
      `
      UPDATE master.product_types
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

  // ============================================================
  // SUPPORT
  // ============================================================

  async findById(id: string) {
    const result =
      await this.ds.query(
        `
        SELECT
          id,
          is_active,
          product_category_id
        FROM master.product_types
        WHERE id = $1
          AND deleted_at IS NULL
        LIMIT 1
        `,
        [id],
      );

    return result[0] ?? null;
  }
}

