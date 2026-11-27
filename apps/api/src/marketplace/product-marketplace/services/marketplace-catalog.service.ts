import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class MarketplaceCatalogService {
  constructor(private readonly dataSource: DataSource) {}

  findPublicCategories() {
    return this.dataSource.query(
      `
      SELECT
        pcc.id,
        pcc.name,
        pcc.icon,
        pcc.sort_order
      FROM inventory.product_categories_configuration pcc
      WHERE pcc.is_active = true
        AND pcc.deleted_at IS NULL
        AND EXISTS (
          SELECT 1
          FROM inventory.products p
          WHERE p.product_category_id = pcc.id
            AND p.is_active = true
            AND p.is_published = true
            AND p.deleted_at IS NULL
        )
      ORDER BY pcc.sort_order ASC, pcc.name ASC
      `,
    );
  }

  findPublicProductTypes(categoryId?: string) {
    const parameters: string[] = [];
    const categoryCondition = categoryId
      ? 'AND ptc.product_category_configuration_id = $1::uuid'
      : '';
    if (categoryId) parameters.push(categoryId);

    return this.dataSource.query(
      `
      SELECT
        ptc.id,
        ptc.name,
        ptc.icon,
        ptc.product_category_configuration_id AS product_category_id
      FROM inventory.product_types_configuration ptc
      INNER JOIN inventory.product_categories_configuration pcc
        ON pcc.id = ptc.product_category_configuration_id
        AND pcc.is_active = true
        AND pcc.deleted_at IS NULL
      WHERE ptc.is_active = true
        AND ptc.deleted_at IS NULL
        ${categoryCondition}
        AND EXISTS (
          SELECT 1
          FROM inventory.products p
          WHERE p.product_type_id = ptc.id
            AND p.product_category_id = ptc.product_category_configuration_id
            AND p.is_active = true
            AND p.is_published = true
            AND p.deleted_at IS NULL
        )
      ORDER BY ptc.sort_order ASC, ptc.name ASC
      `,
      parameters,
    );
  }
}
