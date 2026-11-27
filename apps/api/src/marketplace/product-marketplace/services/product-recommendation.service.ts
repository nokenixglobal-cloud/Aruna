//===========================================================================================
// apps/api/src/marketplace/product-recommendation/services/product-recommendation.service.ts
//===========================================================================================

import { Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';

import { ProductRecommendationItemsRepository } from '../repositories/product-recommendation-items.repository';
import { ProductRecommendationSettingsRepository } from '../repositories/product-recommendation-settings.repository';
import { ProductViewRepository } from '../repositories/product-view.repository';

import { CreateProductRecommendationDto } from '../dto/create-product-recommendation.dto';
import { UpdateProductRecommendationDto } from '../dto/update-product-recommendation.dto';

import { CreateProductViewDto } from '../dto/create-product-view.dto';

type ProductSource = 'PRODUCT' | 'ASSEMBLED';

@Injectable()
export class ProductRecommendationService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly settingsRepo: ProductRecommendationSettingsRepository,
    private readonly itemsRepo: ProductRecommendationItemsRepository,
    private readonly productViewRepo: ProductViewRepository,
  ) {}

  // ======================================================
  // SETTINGS
  // ======================================================

  async findAll() {
    return this.settingsRepo.find({
      order: {
        sort_order: 'ASC',
        created_at: 'DESC',
      },
    });
  }

  async findActive() {
    return this.settingsRepo.findActive();
  }

  async findByCode(code: string) {
    const setting = await this.settingsRepo.findByCode(code);

    if (!setting) {
      throw new NotFoundException(
        'Recommendation setting tidak ditemukan',
      );
    }

    const items =
      await this.itemsRepo.findActiveBySettingId(setting.id);

    return {
      ...setting,
      items,
    };
  }

  async create(dto: CreateProductRecommendationDto) {
    const setting = this.settingsRepo.create({
      ...dto,
      item_limit: dto.item_limit ?? 8,
      sort_order: dto.sort_order ?? 0,
      is_active: dto.is_active ?? true,
      config: dto.config ?? {},
    });

    return this.settingsRepo.save(setting);
  }

  async update(
    id: string,
    dto: UpdateProductRecommendationDto,
  ) {
    const setting = await this.settingsRepo.findOne({
      where: { id },
    });

    if (!setting) {
      throw new NotFoundException(
        'Recommendation setting tidak ditemukan',
      );
    }

    Object.assign(setting, dto);

    return this.settingsRepo.save(setting);
  }

  async remove(id: string) {
    const setting = await this.settingsRepo.findOne({
      where: { id },
    });

    if (!setting) {
      throw new NotFoundException(
        'Recommendation setting tidak ditemukan',
      );
    }

    await this.settingsRepo.remove(setting);

    return {
      message: 'Recommendation setting berhasil dihapus',
    };
  }

  // ======================================================
  // RECORD PRODUCT VIEW
  // ======================================================

  async recordProductView(dto: CreateProductViewDto, actor?: any) {
    const productSource: ProductSource =
      dto.product_source ?? 'PRODUCT';

    const product = productSource === 'ASSEMBLED'
      ? await this.dataSource.query(
        `
        SELECT id, tenant_id, unit_uuid
        FROM inventory.products_assembled
        WHERE id = $1
          AND deleted_at IS NULL
        LIMIT 1
        `,
        [dto.product_id],
      )
      : await this.dataSource.query(
        `
        SELECT id, tenant_id, unit_uuid
        FROM inventory.products
        WHERE id = $1
          AND deleted_at IS NULL
        LIMIT 1
        `,
        [dto.product_id],
      );

    if (!product.length) {
      throw new NotFoundException(
        productSource === 'ASSEMBLED'
          ? 'Assembled product tidak ditemukan'
          : 'Product tidak ditemukan',
      );
    }

    const owner = product[0];
    if (actor?.id && await this.isOwnerView(actor.id, owner)) {
      return { recorded: false, reason: 'OWNER_VIEW' };
    }

    return this.productViewRepo.createView({
      product_id: dto.product_id,
      product_source: productSource,
      // Never trust user_id supplied by an unauthenticated client.
      user_id: actor?.id ?? null,
      session_id: dto.session_id ?? null,
    });
  }

  private async isOwnerView(userId: string, owner: { tenant_id?: string | null; unit_uuid?: string | null }) {
    const rows = await this.dataSource.query(
      `
      SELECT EXISTS (
        SELECT 1
        FROM core.users u
        WHERE u.id = $1::uuid
          AND (
            ($2::uuid IS NOT NULL AND u.tenant_id = $2::uuid)
            OR ($3::uuid IS NOT NULL AND (
              EXISTS (
                SELECT 1 FROM companies.company_manpower mp
                WHERE mp.user_id = u.id
                  AND mp.unit_usaha_id = $3::uuid
                  AND mp.company_id = u.company_id
                  AND mp.penempatan_type = 'unit'
              )
              OR EXISTS (
                SELECT 1 FROM companies.company_units cu
                WHERE cu.unit_uuid = $3::uuid
                  AND cu.company_id = u.company_id
                  AND EXISTS (
                    SELECT 1 FROM core.user_roles ur
                    JOIN core.roles r ON r.id = ur.role_id
                    WHERE ur.user_id = u.id
                      AND LOWER(r.name) = 'owner'
                  )
              )
            ))
          )
      ) AS is_owner
      `,
      [userId, owner.tenant_id ?? null, owner.unit_uuid ?? null],
    );
    return rows?.[0]?.is_owner === true;
  }

  async getProductActivity(
    productId: string,
    productSource: ProductSource = 'PRODUCT',
  ) {
    const itemColumn = productSource === 'ASSEMBLED' ? 'assembled_id' : 'product_id';
    const sales = await this.dataSource.query(
      `
      SELECT COALESCE(SUM(oi.quantity), 0)::numeric AS sold_count
      FROM inventory.order_items oi
      INNER JOIN inventory.orders o ON o.id = oi.order_id
      WHERE oi.${itemColumn} = $1
        AND UPPER(COALESCE(o.payment_status, 'UNPAID')) IN ('PAID', 'DP')
        AND UPPER(COALESCE(o.status, '')) NOT IN ('CANCELLED', 'CANCELED', 'VOID')
      `,
      [productId],
    );

    const views = await this.dataSource.query(
      `
      SELECT
        COUNT(*)::integer AS total_views,
        COUNT(DISTINCT COALESCE(
          NULLIF(pv.session_id, ''),
          CASE WHEN pv.user_id IS NOT NULL THEN 'user:' || pv.user_id::text END,
          'view:' || pv.id::text
        )) FILTER (
          WHERE pv.viewed_at >= NOW() - INTERVAL '30 minutes'
        )::integer AS recent_views
      FROM marketplace.product_views pv
      WHERE pv.product_id = $1
        AND pv.product_source = $2
      `,
      [productId, productSource],
    );

    return {
      product_id: productId,
      product_source: productSource,
      sold_count: Number(sales?.[0]?.sold_count ?? 0),
      total_views: Number(views?.[0]?.total_views ?? 0),
      recent_views: Number(views?.[0]?.recent_views ?? 0),
      views_window_minutes: 30,
    };
  }

  // ======================================================
  // RECOMMENDATIONS
  // ======================================================

  async getRecommendations(
    code: string,
    productId?: string,
    productSource: ProductSource = 'PRODUCT',
  ) {
    const setting = await this.settingsRepo.findByCode(code);

    if (!setting || !setting.is_active) {
      throw new NotFoundException(
        'Recommendation setting tidak ditemukan atau tidak aktif',
      );
    }

    const limit = Math.min(
      Math.max(Number(setting.item_limit) || 8, 1),
      100,
    );

    let recommendations: any[];
    switch (setting.recommendation_type) {
      case 'SIMILAR':
        recommendations = await this.getSimilarProducts(productId, productSource, limit);
        break;
      case 'BEST_SELLING':
        recommendations = await this.getBestSellingProducts(limit);
        break;
      case 'POPULAR':
        recommendations = await this.getPopularProducts(limit);
        break;
      case 'NEWEST':
        recommendations = await this.getNewestProducts(limit);
        break;
      case 'PROMO':
        recommendations = await this.getPromoProducts(limit);
        break;
      case 'ADMIN_PICK':
        recommendations = await this.getAdminPickProducts(setting.id, limit);
        break;
      default:
        recommendations = [];
    }

    return this.enrichRecommendationPrices(recommendations);
  }

  async getDiscovery(type: string, requestedLimit?: string) {
    const limit = Math.min(Math.max(Number(requestedLimit) || 20, 1), 100);
    let products: any[];

    switch (type.toUpperCase()) {
      // Provide a larger candidate pool; the browser rotates its order per session.
      case 'POPULAR':
        products = await this.getPopularProducts(Math.max(limit, 40));
        break;
      case 'BEST_SELLING':
        products = await this.getBestSellingProducts(limit);
        break;
      case 'NEWEST':
        products = await this.getNewestProducts(limit);
        break;
      default:
        throw new NotFoundException('Jenis discovery produk tidak dikenal');
    }

    return this.enrichRecommendationPrices(products);
  }

  private async enrichRecommendationPrices(items: any[]): Promise<any[]> {
    if (!Array.isArray(items) || items.length === 0) return [];

    const productIds = [...new Set(items
      .filter((item) => item.product_source !== 'ASSEMBLED')
      .map((item) => String(item.id))
      .filter(Boolean))];
    const assembledIds = [...new Set(items
      .filter((item) => item.product_source === 'ASSEMBLED')
      .map((item) => String(item.id))
      .filter(Boolean))];

    const [productPrices, assembledPrices] = await Promise.all([
      productIds.length
        ? this.dataSource.query(
            `
            SELECT p.id,
              COALESCE(unit_price.price, variant_price.price, NULLIF(p.price, 0)) AS price
            FROM inventory.products p
            LEFT JOIN LATERAL (
              SELECT pup.price
              FROM inventory.product_unit_prices pup
              WHERE pup.product_id = p.id
                AND pup.variant_id IS NULL
                AND pup.is_active = true
                AND pup.price > 0
              ORDER BY pup.is_default DESC, pup.created_at ASC
              LIMIT 1
            ) unit_price ON true
            LEFT JOIN LATERAL (
              SELECT MIN(pv.price) AS price
              FROM inventory.product_variants pv
              WHERE pv.product_id = p.id
                AND pv.is_active = true
                AND pv.price > 0
            ) variant_price ON true
            WHERE p.id = ANY($1::uuid[])
            `,
            [productIds],
          )
        : [],
      assembledIds.length
        ? this.dataSource.query(
            `
            SELECT p.id, NULLIF(snapshot.estimated_price, 0) AS price
            FROM inventory.products_assembled p
            LEFT JOIN LATERAL (
              SELECT estimated_price
              FROM inventory.product_assembled_cost_snapshots
              WHERE assembled_product_id = p.id
              ORDER BY created_at DESC
              LIMIT 1
            ) snapshot ON true
            WHERE p.id = ANY($1::uuid[])
            `,
            [assembledIds],
          )
        : [],
    ]);

    const priceById = new Map<string, number>();
    for (const row of productPrices) {
      const price = Number(row.price);
      if (Number.isFinite(price) && price > 0) priceById.set(String(row.id), price);
    }
    for (const row of assembledPrices) {
      const price = Number(row.price);
      if (Number.isFinite(price) && price > 0) priceById.set(String(row.id), price);
    }

    const [productMeta, assembledMeta] = await Promise.all([
      productIds.length
        ? this.dataSource.query(
            `
            SELECT p.id,
              COALESCE(cu.unit_name, t.nama) AS store_name,
              bc.name AS brand_name,
              COALESCE(unit_config.symbol, unit_config.name) AS unit
            FROM inventory.products p
            LEFT JOIN companies.company_units cu ON cu.unit_uuid = p.unit_uuid
            LEFT JOIN core.tenants t ON t.id = p.tenant_id
            LEFT JOIN inventory.brand_configuration bc ON bc.id = p.brand_id
            LEFT JOIN inventory.product_units_configuration unit_config ON unit_config.id = p.base_unit_id
            WHERE p.id = ANY($1::uuid[])
            `,
            [productIds],
          )
        : [],
      assembledIds.length
        ? this.dataSource.query(
            `
            SELECT p.id,
              COALESCE(cu.unit_name, t.nama) AS store_name,
              bc.name AS brand_name,
              COALESCE(unit_config.symbol, unit_config.name) AS unit
            FROM inventory.products_assembled p
            LEFT JOIN companies.company_units cu ON cu.unit_uuid = p.unit_uuid
            LEFT JOIN core.tenants t ON t.id = p.tenant_id
            LEFT JOIN inventory.brand_configuration bc ON bc.id = p.brand_id
            LEFT JOIN inventory.product_units_configuration unit_config ON unit_config.id = p.product_unit_id
            WHERE p.id = ANY($1::uuid[])
            `,
            [assembledIds],
          )
        : [],
    ]);

    const metaById = new Map<string, any>(
      [...productMeta, ...assembledMeta].map((row: any) => [String(row.id), row]),
    );

    // Recommendation shelves also act as public marketplace catalogs, so
    // hide normal products with no sellable stock. Assembled products are
    // intentionally unaffected because they are made to order.
    const stockAvailability = productIds.length
      ? await this.dataSource.query(
          `
          SELECT p.id,
            CASE
              WHEN p.is_unlimited_stock = true THEN true
              WHEN p.price_mode = 'VARIANT' THEN EXISTS (
                SELECT 1
                FROM inventory.product_variants pv
                WHERE pv.product_id = p.id
                  AND pv.is_active = true
                  AND COALESCE((
                    SELECT SUM(s.qty_on_hand)
                    FROM inventory.inventory_stocks s
                    WHERE s.variant_id = pv.id
                      AND s.tenant_id IS NOT DISTINCT FROM p.tenant_id
                      AND s.unit_uuid IS NOT DISTINCT FROM p.unit_uuid
                  ), pv.stock, 0) > 0
              )
              ELSE COALESCE((
                SELECT SUM(s.qty_on_hand)
                FROM inventory.inventory_stocks s
                WHERE s.product_id = p.id
                  AND s.variant_id IS NULL
                  AND s.tenant_id IS NOT DISTINCT FROM p.tenant_id
                  AND s.unit_uuid IS NOT DISTINCT FROM p.unit_uuid
              ), p.stock, 0) > 0
            END AS available
          FROM inventory.products p
          WHERE p.id = ANY($1::uuid[])
          `,
          [productIds],
        )
      : [];
    const availableProductIds = new Set(
      stockAvailability
        .filter((row: any) => row.available === true || row.available === 'true')
        .map((row: any) => String(row.id)),
    );

    return items.filter((item) =>
      item.product_source === 'ASSEMBLED' || availableProductIds.has(String(item.id)),
    ).map((item) => {
      const currentPrice = Number(item.price ?? item.final_price ?? item.min_price);
      const price = Number.isFinite(currentPrice) && currentPrice > 0
        ? currentPrice
        : priceById.get(String(item.id)) ?? null;
      const meta = metaById.get(String(item.id));
      return {
        ...item,
        price,
        final_price: item.final_price ?? price,
        store_name: item.store_name ?? meta?.store_name ?? null,
        brand_name: item.brand_name ?? meta?.brand_name ?? null,
        unit: item.unit ?? meta?.unit ?? null,
      };
    });
  }

// ======================================================
// SIMILAR
// ======================================================
private async getSimilarProducts(
  productId: string | undefined,
  productSource: ProductSource,
  limit: number,
) {
  if (!productId) {
    return this.getNewestProducts(limit);
  }

  return this.dataSource.query(
    `
    WITH target AS (

      -- ==========================================
      -- TARGET NORMAL PRODUCT
      -- ==========================================
      SELECT
        p.id,
        p.product_category_id,
        p.product_type_id,
        p.brand_id
      FROM inventory.products p
      WHERE p.id = $1
        AND $2 = 'PRODUCT'

      UNION ALL

      -- ==========================================
      -- TARGET ASSEMBLED PRODUCT
      -- ==========================================
      SELECT
        p.id,
        p.product_category_id,
        p.product_type_id,
        NULL::uuid AS brand_id
      FROM inventory.products_assembled p
      WHERE p.id = $1
        AND $2 = 'ASSEMBLED'
    ),

    candidates AS (

      -- ==========================================
      -- NORMAL PRODUCTS
      -- ==========================================
      SELECT
        p.id,
        p.name,
        p.slug,
        p.image_url,
        p.price,
        p.final_price,
        p.created_at,
        p.updated_at,
        p.product_type_id,
        p.product_category_id AS category_id,
        p.brand_id,
        'PRODUCT' AS product_source,

        (
          CASE
            WHEN p.product_category_id =
                 target.product_category_id
            THEN 40 ELSE 0
          END

          +

          CASE
            WHEN p.product_type_id =
                 target.product_type_id
            THEN 20 ELSE 0
          END

          +

          CASE
            WHEN p.brand_id IS NOT NULL
             AND p.brand_id = target.brand_id
            THEN 25 ELSE 0
          END

          +

          LEAST(
            COALESCE(view_stats.view_count, 0),
            10
          )
        ) AS similarity_score,

        COALESCE(
          view_stats.view_count,
          0
        )::integer AS view_count

      FROM inventory.products p

      CROSS JOIN target

      LEFT JOIN LATERAL (
        SELECT
          COUNT(*)::integer AS view_count
        FROM marketplace.product_views pv
        WHERE pv.product_id = p.id
          AND pv.product_source = 'PRODUCT'
      ) view_stats ON true

      WHERE p.id <> $1
        AND p.is_active = true
        AND p.is_published = true
        AND p.deleted_at IS NULL

      UNION ALL

      -- ==========================================
      -- ASSEMBLED PRODUCTS
      -- ==========================================
      SELECT
        p.id,
        p.name,
        p.slug,
        p.image_url,
        NULL::numeric AS price,
        NULL::numeric AS final_price,
        p.created_at,
        p.updated_at,
        p.product_type_id,
        p.product_category_id AS category_id,
        NULL::uuid AS brand_id,
        'ASSEMBLED' AS product_source,

        (
          CASE
            WHEN p.product_category_id =
                 target.product_category_id
            THEN 40 ELSE 0
          END

          +

          CASE
            WHEN p.product_type_id =
                 target.product_type_id
            THEN 20 ELSE 0
          END

          +

          LEAST(
            COALESCE(view_stats.view_count, 0),
            10
          )
        ) AS similarity_score,

        COALESCE(
          view_stats.view_count,
          0
        )::integer AS view_count

      FROM inventory.products_assembled p

      CROSS JOIN target

      LEFT JOIN LATERAL (
        SELECT
          COUNT(*)::integer AS view_count
        FROM marketplace.product_views pv
        WHERE pv.product_id = p.id
          AND pv.product_source = 'ASSEMBLED'
      ) view_stats ON true

      WHERE p.id <> $1
        AND p.is_active = true
        AND p.is_published = true
        AND p.deleted_at IS NULL
    )

    SELECT *
    FROM candidates

    ORDER BY
      similarity_score DESC,
      view_count DESC,
      created_at DESC

    LIMIT $3
    `,
    [productId, productSource, limit],
  );
}


	// ======================================================
	// SIMILAR NORMAL PRODUCTS
	// ======================================================

	private async getSimilarNormalProducts(
		productId: string,
		limit: number,
	) {
		return this.dataSource.query(
			`
			SELECT
				p.*,
				'PRODUCT' AS product_source,

				price_info.price,
				price_info.cost_price,
				price_info.barcode AS price_barcode,

				COALESCE(
					variants.variants,
					'[]'::jsonb
				) AS variants

			FROM inventory.products p

			INNER JOIN inventory.products target
				ON target.id = $1

			LEFT JOIN LATERAL (
				SELECT
					pup.price,
					pup.cost_price,
					pup.barcode
				FROM inventory.product_unit_prices pup
				WHERE pup.product_id = p.id
					AND pup.is_active = true
				ORDER BY
					pup.is_default DESC,
					pup.created_at ASC
				LIMIT 1
			) price_info ON true

			LEFT JOIN LATERAL (
				SELECT
					jsonb_agg(
						jsonb_build_object(
							'id', pv.id,
							'sku', pv.sku,
							'name', pv.name,
							'price', variant_price.price,
							'stock', pv.stock,
							'attributes', pv.attributes
						)
						ORDER BY pv.created_at ASC
					) AS variants

				FROM inventory.product_variants pv

				LEFT JOIN LATERAL (
					SELECT pup.price
					FROM inventory.product_unit_prices pup
					WHERE pup.product_id = pv.product_id
						AND pup.variant_id = pv.id
						AND pup.is_active = true
					ORDER BY
						pup.is_default DESC,
						pup.created_at ASC
					LIMIT 1
				) variant_price ON true

				WHERE pv.product_id = p.id
					AND pv.is_active = true
			) variants ON true

			WHERE p.id <> target.id
				AND p.is_active = true
				AND p.is_published = true
				AND p.deleted_at IS NULL

			ORDER BY
				(
					CASE
						WHEN p.product_category_id =
								target.product_category_id
						THEN 40 ELSE 0
					END

					+

					CASE
						WHEN p.brand_id = target.brand_id
						THEN 25 ELSE 0
					END

					+

					CASE
						WHEN p.product_type_id =
								target.product_type_id
						THEN 20 ELSE 0
					END

					+

					CASE
						WHEN p.attributes IS NOT NULL
						AND target.attributes IS NOT NULL
						AND p.attributes @> target.attributes
						THEN 10 ELSE 0
					END
				) DESC,

				p.created_at DESC

			LIMIT $2
			`,
			[productId, limit],
		);
	}
  private async getSimilarAssembledProducts(
    productId: string,
    limit: number,
  ) {
    return this.dataSource.query(
      `
      SELECT
        p.*,
        'ASSEMBLED' AS product_source

      FROM inventory.products_assembled p

      INNER JOIN inventory.products_assembled target
        ON target.id = $1

      WHERE p.id <> target.id
        AND p.is_active = true
        AND p.is_published = true
        AND p.deleted_at IS NULL

      ORDER BY
        (
          CASE
            WHEN p.product_category_id =
                 target.product_category_id
            THEN 50 ELSE 0
          END

          +

          CASE
            WHEN p.product_type_id =
                 target.product_type_id
            THEN 30 ELSE 0
          END

          +

          CASE
            WHEN p.production_type =
                 target.production_type
            THEN 10 ELSE 0
          END
        ) DESC,

        p.created_at DESC

      LIMIT $2
      `,
      [productId, limit],
    );
  }

  // ======================================================
  // BEST SELLING
  // ======================================================

  private async getBestSellingProducts(
    limit: number,
  ) {
    return this.dataSource.query(
      `
      SELECT
        p.*,
        'PRODUCT' AS product_source,
        COALESCE(
          SUM(
            CASE
              WHEN o.id IS NOT NULL
              THEN oi.quantity
              ELSE 0
            END
          ),
          0
        )::integer AS sold_quantity

      FROM inventory.products p

      LEFT JOIN sales.order_items oi
        ON oi.product_id = p.id
        AND oi.is_deleted = false
        AND COALESCE(oi.status, 'active') = 'active'

      LEFT JOIN sales.orders o
        ON o.id = oi.order_id
        AND o.is_deleted = false
        AND COALESCE(
          o.status,
          'pending'
        ) NOT IN (
          'cancelled',
          'canceled',
          'void'
        )
        AND COALESCE(
          o.payment_status,
          'unpaid'
        ) IN (
          'paid',
          'partially_paid'
        )

      WHERE p.is_active = true
        AND p.is_published = true
        AND p.deleted_at IS NULL

      GROUP BY p.id

      HAVING COALESCE(
        SUM(CASE WHEN o.id IS NOT NULL THEN oi.quantity ELSE 0 END),
        0
      ) > 0

      ORDER BY
        sold_quantity DESC,
        p.created_at DESC

      LIMIT $1
      `,
      [limit],
    );
  }

  // ======================================================
  // POPULAR
  // ======================================================

  private async getPopularProducts(
    limit: number,
  ) {
    return this.dataSource.query(
      `
      SELECT
        p.*,
        'PRODUCT' AS product_source,
        COUNT(pv.id)::integer AS view_count

      FROM inventory.products p

      LEFT JOIN marketplace.product_views pv
        ON pv.product_id = p.id
        AND pv.product_source = 'PRODUCT'

      WHERE p.is_active = true
        AND p.is_published = true
        AND p.deleted_at IS NULL

      GROUP BY p.id

      ORDER BY
        view_count DESC,
        p.created_at DESC

      LIMIT $1
      `,
      [limit],
    );
  }

  // ======================================================
  // NEWEST
  // ======================================================
	private async getNewestProducts(
		limit: number,
	) {
		return this.dataSource.query(
			`
			SELECT *
			FROM (
				SELECT
					p.id,
					p.name,
					p.slug,
					p.image_url,
					p.created_at,
					p.updated_at,
					p.product_type_id,
					p.product_category_id AS category_id,
					p.brand_id,
					p.tenant_id,
					p.unit_uuid,
					p.base_unit_id,
					'PRODUCT' AS product_source

				FROM inventory.products p

				WHERE p.is_active = true
					AND p.is_published = true
					AND p.deleted_at IS NULL

				UNION ALL

				SELECT
					p.id,
					p.name,
					p.slug,
					p.image_url,
					p.created_at,
					p.updated_at,
					p.product_type_id,
					p.product_category_id AS category_id,
					p.brand_id,
					p.tenant_id,
					p.unit_uuid,
					p.product_unit_id AS base_unit_id,
					'ASSEMBLED' AS product_source

				FROM inventory.products_assembled p

				WHERE p.is_active = true
					AND p.is_published = true
					AND p.deleted_at IS NULL
			) products

			ORDER BY created_at DESC

			LIMIT $1
			`,
			[limit],
		);
	}
  // ======================================================
  // PROMO
  // ======================================================

  private async getPromoProducts(
    limit: number,
  ) {
    return this.dataSource.query(
      `
      SELECT
        p.*,
        'PRODUCT' AS product_source,
        promo.price,
        promo.original_price,
        promo.discount_amount

      FROM inventory.products p

      INNER JOIN LATERAL (
        SELECT
          pup.price,
          pup.cost_price AS original_price,
          pup.cost_price - pup.price
            AS discount_amount

        FROM inventory.product_unit_prices pup

        WHERE pup.product_id = p.id
          AND pup.is_active = true
          AND pup.price IS NOT NULL
          AND pup.cost_price IS NOT NULL
          AND pup.price < pup.cost_price

        ORDER BY
          pup.cost_price - pup.price DESC,
          pup.is_default DESC

        LIMIT 1
      ) promo ON true

      WHERE p.is_active = true
        AND p.is_published = true
        AND p.deleted_at IS NULL

      ORDER BY
        promo.discount_amount DESC,
        p.created_at DESC

      LIMIT $1
      `,
      [limit],
    );
  }

  // ======================================================
  // ADMIN PICK
  // ======================================================

  private async getAdminPickProducts(
    settingId: string,
    limit: number,
  ) {
    return this.dataSource.query(
      `
      SELECT *
      FROM (
        SELECT
          p.*,
          'PRODUCT' AS product_source,
          ri.sort_order AS recommendation_sort_order

        FROM marketplace.product_recommendation_items ri

        INNER JOIN inventory.products p
          ON p.id = ri.product_id

        WHERE ri.recommendation_setting_id = $1
          AND ri.product_source = 'PRODUCT'
          AND ri.is_active = true
          AND p.is_active = true
          AND p.is_published = true
          AND p.deleted_at IS NULL

        UNION ALL

        SELECT
          p.*,
          'ASSEMBLED' AS product_source,
          ri.sort_order AS recommendation_sort_order

        FROM marketplace.product_recommendation_items ri

        INNER JOIN inventory.products_assembled p
          ON p.id = ri.product_id

        WHERE ri.recommendation_setting_id = $1
          AND ri.product_source = 'ASSEMBLED'
          AND ri.is_active = true
          AND p.is_active = true
          AND p.is_published = true
          AND p.deleted_at IS NULL
      ) recommendations

      ORDER BY recommendation_sort_order ASC

      LIMIT $2
      `,
      [settingId, limit],
    );
  }
}
