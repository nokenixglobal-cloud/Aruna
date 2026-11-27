//====================================================================
// apps\api\src\productions\products\services\products.service.ts
//====================================================================

import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { IsNull } from 'typeorm';
/* ======================= REPOSITORIES ======================= */
import { ProductsRepository } from '../repositories/products.repository';

/* ======================= DTOs ======================= */
import { CreateProductDto } from '../dto/products/create-product.dto';
import { UpdateProductDto } from '../dto/products/update-product.dto';
import { ProductQueryDto } from '../dto/products/query-product.dto';

/* ======================= ENTITIES ======================= */
import { ProductCategoryConfigurationEntity } from '../../product-categories-configuration/entities/product-category-configuration.entity';
import { ProductTypeConfigurationEntity } from '../../product-types-configuration/entities/product-type-configuration.entity';
import { ProductUnitEntity } from '../../../master/master-product-units/entities/product-unit.entity';
import { WarehouseEntity } from '../../../modules/inventory/warehouses/entities/warehouses.entity';
import { SupplierEntity } from '../../../company/company-supplier/entities/supplier.entity';
import { StockAlert } from '../../../modules/inventory/stock-alerts/entities/stock-alert.entity';
import { StockMovement } from '../../../modules/inventory/stock-movements/entities/stock-movement.entity';
import { MovementDirection } from '../../../modules/inventory/inventory/enums/movement-direction.enum';
import { MovementReason } from '../../../modules/inventory/inventory/enums/movement-reason.enum';

import { BrandConfigurationService } from '../../../productions/brand-configuration/brand-configuration.service';

@Injectable()
export class ProductsService {
  private readonly publicShippingRateCache = new Map<
    string,
    { expiresAt: number; rates: any[] }
  >();
  private readonly publicShippingRequestTimes = new Map<string, number[]>();
  private publicShippingCourierCatalogCache: { expiresAt: number; courierCodes: string[] } | null = null;
  private readonly publicShippingGlobalRequestTimes: number[] = [];

  constructor(
    private readonly productsRepo: ProductsRepository,
    private readonly brandConfigurationService: BrandConfigurationService,
  ) {}

  private validateFlashSale(data: {
    price?: number | string | null;
    discount_price?: number | string | null;
    discount_type?: string | null;
    discount_start_at?: Date | string | null;
    discount_end_at?: Date | string | null;
    use_variant?: boolean;
  }): void {
    if ((data.discount_type ?? 'none') !== 'amount') return;
    const regularPrice = Number(data.price ?? 0);
    const salePrice = Number(data.discount_price ?? 0);
    const startsAt = new Date(String(data.discount_start_at ?? '')).getTime();
    const endsAt = new Date(String(data.discount_end_at ?? '')).getTime();
    if (data.use_variant) {
      throw new BadRequestException('Atur promo pada masing-masing variant.');
    }
    if (!regularPrice || !salePrice || salePrice >= regularPrice) {
      throw new BadRequestException('Harga promo harus lebih rendah dari harga normal.');
    }
    if (!Number.isFinite(startsAt) || !Number.isFinite(endsAt) || endsAt <= startsAt) {
      throw new BadRequestException('Tanggal promo tidak valid. Waktu akhir harus setelah waktu mulai.');
    }
  }

  /* =====================================================
   * PUBLIC PRODUCTS LIST
   * ===================================================== */
  async findPublic(owner?: { ownerType: "tenant" | "unit"; ownerId: string }) {
    let data = await this.productsRepo.find({
      where: (() => {
        const where: any = { is_active: true, is_published: true };
        if (owner?.ownerType === "unit") {
          where.unit_uuid = owner.ownerId;
        } else if (owner?.ownerType === "tenant") {
          where.tenant_id = owner.ownerId;
          where.unit_uuid = IsNull();
        }
        return where;
      })(),
      relations: ['variants', 'base_unit'],
      order: {
        created_at: 'DESC',
      },
    });

    const stockRows = data.length
      ? await this.productsRepo.manager.query(
          `
          SELECT s.product_id, s.variant_id,
            COUNT(*)::int AS row_count,
            COALESCE(SUM(s.qty_on_hand), 0) AS qty
          FROM inventory.inventory_stocks s
          INNER JOIN inventory.products p
            ON p.id = s.product_id
            AND p.tenant_id IS NOT DISTINCT FROM s.tenant_id
            AND p.unit_uuid IS NOT DISTINCT FROM s.unit_uuid
          WHERE s.product_id = ANY($1::uuid[])
          GROUP BY s.product_id, s.variant_id
          `,
          [data.map((product: any) => product.id)],
        )
      : [];
    const stockByProductKey = new Map<string, { rowCount: number; qty: number }>(
      stockRows.map((row: any): [string, { rowCount: number; qty: number }] => [
        `${row.product_id}:${row.variant_id ?? "base"}`,
        { rowCount: Number(row.row_count ?? 0), qty: Number(row.qty ?? 0) },
      ]),
    );


    if (data.length) {
      const brandRows = await this.productsRepo.manager.query(
        `
        SELECT
          p.id AS product_id,
          bc.name AS brand_name
        FROM inventory.products p
        LEFT JOIN inventory.brand_configuration bc
          ON bc.id = p.brand_id
          AND bc.is_active = true
          AND (
            (
              p.tenant_id IS NOT NULL
              AND p.unit_uuid IS NULL
              AND bc.tenant_id = p.tenant_id
              AND bc.unit_uuid IS NULL
            )
            OR
            (
              p.unit_uuid IS NOT NULL
              AND p.tenant_id IS NULL
              AND bc.unit_uuid = p.unit_uuid
              AND bc.tenant_id IS NULL
            )
          )
        WHERE p.id = ANY($1::uuid[])
        `,
        [data.map((product: any) => product.id)],
      );

      const brandByProduct = new Map<string, string | null>(
        brandRows.map((row: any) => [
          row.product_id,
          row.brand_name ?? null,
        ]),
      );

      for (const product of data as any[]) {
        product.brand_name = brandByProduct.get(product.id) ?? null;
      }
    }

    if (data.length) {
      const owners = await this.productsRepo.manager.query(
        `
        SELECT
          p.id,
          cu.unit_name AS company_unit_name,
          t.nama AS tenant_name,
          COALESCE(cu.provinsi_id, t.provinsi_id) AS seller_province_id,
          COALESCE(cu.kabupaten_id, t.kabupaten_id) AS seller_city_id
        FROM inventory.products p
        LEFT JOIN companies.company_units cu
          ON cu.unit_uuid = p.unit_uuid
        LEFT JOIN core.tenants t
          ON t.id = p.tenant_id
        WHERE p.id = ANY($1::uuid[])
        `,
        [data.map((product: any) => product.id)],
      );
      const ownerByProduct = new Map<string, any>(
        owners.map((owner: any): [string, any] => [owner.id, owner]),
      );

      for (const product of data as any[]) {
        const owner = ownerByProduct.get(product.id) as any;
        product.company_unit_name = owner?.company_unit_name ?? null;
        product.tenant_name = owner?.tenant_name ?? null;
        product.seller_province_id = owner?.seller_province_id ?? null;
        product.seller_city_id = owner?.seller_city_id ?? null;
        product.store_name = product.unit_uuid
          ? product.company_unit_name
          : product.tenant_name;
      }
    }

    for (const p of data as any[]) {
      /* ==========================================
       * PRODUCT UNITS
       * ========================================== */
      const unitsRaw = await this.productsRepo.manager.query(
        `
        SELECT
          pup.unit_id,
          u.name,
          u.symbol,
          pup.price,
          pup.cost_price,
          pup.barcode,
          pup.is_default,
          pup.variant_id,
          COALESCE(puc.multiplier, 1) AS conversion
        FROM inventory.product_unit_prices pup
        LEFT JOIN inventory.product_units_configuration u
          ON u.id = pup.unit_id
        LEFT JOIN inventory.product_unit_conversions puc
          ON puc.product_id = pup.product_id
          AND puc.to_unit_id = pup.unit_id
          AND puc.is_active = true
        WHERE pup.product_id = $1
        ORDER BY pup.is_default DESC
        `,
        [p.id],
      );

      /* ==========================================
       * PRODUCT SIMPLE UNITS
       * ========================================== */
      p.units = unitsRaw
        .filter((u: any) => !u.variant_id)
        .map((u: any) => ({
          unit_id: u.unit_id,
          name: u.name,
          symbol: u.symbol,
          conversion: Number(u.conversion || 1),
          price: Number(u.price || 0),
          cost_price: Number(u.cost_price || 0),
          barcode: u.barcode ?? null,
          is_base: u.is_default === true,
        }));

      /* ==========================================
       * FALLBACK BASE UNIT
       * ========================================== */
      if (!p.units.length && p.base_unit) {
        p.units = [
          {
            unit_id: p.base_unit.id,
            name: p.base_unit.name,
            symbol: p.base_unit.symbol,
            conversion: 1,
            price: Number(p.price || 0),
            cost_price: Number(p.cost_price || 0),
            barcode: null,
            is_base: true,
          },
        ];
      }

      /* ==========================================
       * VARIANTS + UNITS PER VARIANT
       *
       * READ ONLY.
       * CRUD variant sudah di ProductVariantsService.
       * ========================================== */
      for (const v of p.variants || []) {
        const variantUnits = unitsRaw
          .filter((u: any) => u.variant_id === v.id)
          .map((u: any) => ({
            unit_id: u.unit_id,
            name: u.name,
            symbol: u.symbol,
            conversion: Number(u.conversion || 1),
            price: Number(u.price || 0),
            cost_price: Number(u.cost_price || 0),
            barcode: u.barcode ?? null,
            is_base: u.is_default === true,
          }));

        (v as any).units = variantUnits;

        v.price = Number(v.price || 0);
        const variantStock = stockByProductKey.get(`${p.id}:${v.id}`);
        v.stock = variantStock?.rowCount
          ? variantStock.qty
          : Number(v.stock || 0);
      }

      /* ==========================================
       * PRICE RANGE
       * ========================================== */
      if (p.price_mode === 'VARIANT') {
        const prices = (p.variants || []).map((x: any) =>
          Number(x.price || 0),
        );

        p.min_price = prices.length
          ? Math.min(...prices)
          : 0;

        p.max_price = prices.length
          ? Math.max(...prices)
          : 0;

        p.price = 0;
      } else {
        p.price = Number(p.price || 0);
        p.min_price = p.price;
        p.max_price = p.price;
      }

      /* ==========================================
       * FINAL PRODUCT FIELD
       * ========================================== */
      p.unit =
        p.base_unit?.symbol ||
        p.base_unit?.name ||
        'null';

      p.short_description =
        p.short_description ||
        p.description?.substring(0, 140) ||
        null;

      const baseStock = stockByProductKey.get(`${p.id}:base`);
      if (p.price_mode === 'VARIANT') {
        p.stock = (p.variants || []).reduce(
          (sum: number, variant: any) => sum + (variant.is_active === false ? 0 : Number(variant.stock || 0)),
          0,
        );
      } else {
        p.stock = baseStock?.rowCount
          ? baseStock.qty
          : Number(p.stock || 0);
      }
    }

    data = data.filter((product: any) => {
      if (product.is_unlimited_stock) return true;
      return Number(product.stock ?? 0) > 0;
    });

    return {
      data,
      meta: {
        total: data.length,
      },
    };
  }

  async findPublicStore(ownerType: string, ownerId: string) {
    if (ownerType !== 'tenant' && ownerType !== 'unit') {
      throw new BadRequestException('Tipe toko tidak valid.');
    }
    if (!/^[0-9a-f-]{36}$/i.test(ownerId)) {
      throw new BadRequestException('ID toko tidak valid.');
    }

    const storeRows = ownerType === 'unit'
      ? await this.productsRepo.manager.query(
          `
          SELECT cu.unit_uuid AS id, 'unit' AS owner_type,
            cu.unit_name AS name, cu.slug, cu.tagline, cu.description,
            cu.unit_logo AS logo_url, cu.banner,
            cu.unit_address AS address,
            cu.provinsi_id, p.name AS provinsi_name,
            cu.kabupaten_id, k.name AS kabupaten_name,
            c.id AS company_id,
            c.company_name AS parent_company_name,
            c.company_logo AS parent_company_logo,
            CASE WHEN c.id IS NOT NULL THEN
              jsonb_build_object(
                'id', c.id,
                'name', c.company_name,
                'logo_url', c.company_logo
              )
            END AS company
          FROM companies.company_units cu
          LEFT JOIN companies.company c ON c.id = cu.company_id
          LEFT JOIN wilayah.provinsi p ON p.id::text = cu.provinsi_id
          LEFT JOIN wilayah.kabupaten k ON k.id::text = cu.kabupaten_id
          WHERE cu.unit_uuid = $1::uuid AND cu.is_active = true
          LIMIT 1
          `,
          [ownerId],
        )
      : await this.productsRepo.manager.query(
          `
          SELECT t.id, 'tenant' AS owner_type,
            t.nama AS name,
            t.slug,
            t.logo_url AS seller_logo_url,
            COALESCE(NULLIF(BTRIM(t.alamat_detail), ''), NULLIF(BTRIM(t.alamat), '')) AS seller_address, t.tagline, t.description,
            t.logo_url, t.banner,
            t.alamat AS address,
            t.provinsi_id, p.name AS provinsi_name,
            t.kabupaten_id, k.name AS kabupaten_name
          FROM core.tenants t
          LEFT JOIN wilayah.provinsi p ON p.id::text = t.provinsi_id
          LEFT JOIN wilayah.kabupaten k ON k.id::text = t.kabupaten_id
          WHERE t.id = $1::uuid AND t.is_active = true
          LIMIT 1
          `,
          [ownerId],
        );

    const store = storeRows[0];
    if (!store) throw new NotFoundException('Toko tidak ditemukan.');

    const listing = await this.findPublic({ ownerType, ownerId });
    return { store, products: listing.data, meta: listing.meta };
  }
  /* =====================================================
   * PUBLIC PRODUCT DETAIL
   * ===================================================== */
  async findPublicOne(identifier: string) {
    const isUuid =
      /^[0-9a-f-]{36}$/i.test(identifier);

    const where: any[] = [
      {
        slug: identifier,
        is_active: true,
        is_published: true,
      },
    ];

    if (isUuid) {
      where.push({
        id: identifier,
        is_active: true,
        is_published: true,
      });
    }

    const data = await this.productsRepo.findOne({
      where,
      relations: ['variants', 'base_unit'],
    });

    if (!data) {
      throw new NotFoundException(
        'Product not found',
      );
    }

    // Detail publik harus memakai saldo stok gudang yang sama dengan
    // katalog, bukan kolom legacy `stock` pada products/variants.
    const variantIds = (data.variants ?? []).map((variant) => variant.id);
    if (variantIds.length) {
      const variantStocks = await this.productsRepo.manager.query(
        `
        SELECT variant_id, COUNT(*)::int AS row_count,
          COALESCE(SUM(qty_on_hand), 0) AS qty
        FROM inventory.inventory_stocks
        WHERE variant_id = ANY($1)
          AND tenant_id IS NOT DISTINCT FROM $2
          AND unit_uuid IS NOT DISTINCT FROM $3
        GROUP BY variant_id
        `,
        [variantIds, data.tenant_id, data.unit_uuid],
      );
      const stockByVariant = new Map<string, { rowCount: number; qty: number }>(
        variantStocks.map((row: any): [string, { rowCount: number; qty: number }] => [
          row.variant_id,
          { rowCount: Number(row.row_count ?? 0), qty: Number(row.qty ?? 0) },
        ]),
      );
      for (const variant of data.variants) {
        const stock = stockByVariant.get(variant.id);
        variant.stock = stock?.rowCount ? stock.qty : Number(variant.stock ?? 0);
      }
    }

    const productStocks = await this.productsRepo.manager.query(
      `
      SELECT COUNT(*)::int AS row_count,
        COALESCE(SUM(qty_on_hand), 0) AS qty
      FROM inventory.inventory_stocks
      WHERE product_id = $1
        AND variant_id IS NULL
        AND tenant_id IS NOT DISTINCT FROM $2
        AND unit_uuid IS NOT DISTINCT FROM $3
      `,
      [data.id, data.tenant_id, data.unit_uuid],
    );
    data.stock = Number(productStocks?.[0]?.row_count ?? 0) > 0
      ? Number(productStocks?.[0]?.qty ?? 0)
      : Number(data.stock ?? 0);

    const activeVariants = (data.variants ?? []).filter(
      (variant: any) => variant.is_active !== false,
    );
    const hasPublicStock = data.is_unlimited_stock || (data.price_mode === 'VARIANT'
      ? activeVariants.some((variant: any) => Number(variant.stock ?? 0) > 0)
      : Number(data.stock ?? 0) > 0);
    if (!hasPublicStock) {
      throw new NotFoundException('Produk tidak tersedia di marketplace.');
    }

    const unitRows = await this.productsRepo.manager.query(
      `
      SELECT
        pup.unit_id,
        u.name,
        u.symbol,
        COALESCE(puc.multiplier, 1) AS conversion,
        pup.is_default,
        pup.variant_id
      FROM inventory.product_unit_prices pup
      LEFT JOIN inventory.product_units_configuration u
        ON u.id = pup.unit_id
      LEFT JOIN inventory.product_unit_conversions puc
        ON puc.product_id = pup.product_id
        AND puc.to_unit_id = pup.unit_id
        AND puc.is_active = true
      WHERE pup.product_id = $1
      ORDER BY pup.is_default DESC
      `,
      [data.id],
    );

    const toPublicUnit = (unit: any) => ({
      unit_id: unit.unit_id,
      name: unit.name,
      symbol: unit.symbol,
      conversion: Number(unit.conversion || 1),
      is_base: unit.is_default === true,
    });
    const productUnits = unitRows
      .filter((unit: any) => !unit.variant_id)
      .map(toPublicUnit);
    for (const variant of data.variants ?? []) {
      variant.units = unitRows
        .filter((unit: any) => unit.variant_id === variant.id)
        .map(toPublicUnit);
    }
    if (!productUnits.length && data.base_unit) {
      productUnits.push({
        unit_id: data.base_unit.id,
        name: data.base_unit.name,
        symbol: data.base_unit.symbol,
        conversion: 1,
        is_base: true,
      });
    }
    const defaultProductUnit = productUnits.find((unit: any) => unit.is_base) ?? productUnits[0];

    const owner = data.unit_uuid
      ? await this.productsRepo.manager.query(
          `
          SELECT
            cu.unit_name AS name,
            c.company_name AS parent_company_name,
            c.company_logo AS parent_company_logo,
            cu.slug,
            cu.tagline AS seller_tagline,
            cu.unit_logo AS seller_logo_url,
            cu.unit_address AS seller_address,
            wprov.name AS seller_province_name,
            wkab.name AS seller_city_name,
            cu.shipping_postal_code AS seller_postal_code
          FROM companies.company_units cu
          LEFT JOIN companies.company c ON c.id = cu.company_id
          LEFT JOIN wilayah.provinsi wprov
            ON wprov.id::text = cu.provinsi_id
          LEFT JOIN wilayah.kabupaten wkab
            ON wkab.id::text = cu.kabupaten_id
          WHERE cu.unit_uuid = $1
          LIMIT 1
          `,
          [data.unit_uuid],
        )
      : await this.productsRepo.manager.query(
          `
          SELECT
            t.nama AS name,
            t.slug,
            t.tagline AS seller_tagline,
            t.logo_url AS seller_logo_url,
            COALESCE(NULLIF(BTRIM(t.alamat_detail), ''), NULLIF(BTRIM(t.alamat), '')) AS seller_address,
            wprov.name AS seller_province_name,
            wkab.name AS seller_city_name,
            t.shipping_postal_code AS seller_postal_code
          FROM core.tenants t
          LEFT JOIN wilayah.provinsi wprov
            ON wprov.id = t.provinsi_id
          LEFT JOIN wilayah.kabupaten wkab
            ON wkab.id = t.kabupaten_id
          WHERE t.id = $1
          LIMIT 1
          `,
          [data.tenant_id],
        );

    const storeName = owner?.[0]?.name || null;
    const storeSlug = owner?.[0]?.slug || null;


    // ==========================================
    // BRAND — DETAIL PRODUK PUBLIK
    // ==========================================
    const brandRows = data.brand_id
      ? await this.productsRepo.manager.query(
          `
          SELECT
            bc.id,
            bc.name
          FROM inventory.brand_configuration bc
          WHERE bc.id = $1
            AND bc.is_active = true
            AND (
              (
                $2::uuid IS NOT NULL
                AND bc.tenant_id = $2::uuid
                AND bc.unit_uuid IS NULL
              )
              OR
              (
                $3::uuid IS NOT NULL
                AND bc.unit_uuid = $3::uuid
                AND bc.tenant_id IS NULL
              )
            )
          LIMIT 1
          `,
          [
            data.brand_id,
            data.tenant_id ?? null,
            data.unit_uuid ?? null,
          ],
        )
      : [];

    const brand = brandRows[0] ?? null;


    return {
      product: {
        ...data,
      brand,
      brand_name: brand?.name ?? null,
        image_url:
          data.image_url || null,

        price:
          Number(data.price || 0),

        short_description:
          data.short_description ||
          data.description?.substring(0, 140) ||
          null,

        unit:
          defaultProductUnit?.symbol || defaultProductUnit?.name || null,

        units: productUnits,

        unit_name:
          data.unit_uuid ? storeName : null,

        unit_slug:
          data.unit_uuid ? storeSlug : null,

        company_unit_name:
          data.unit_uuid ? storeName : null,

        tenant_name:
          data.tenant_id ? storeName : null,

        store_name: storeName,

        store_slug: storeSlug,

        parent_company_name: data.unit_uuid ? owner?.[0]?.parent_company_name ?? null : null,
        parent_company_logo: data.unit_uuid ? owner?.[0]?.parent_company_logo ?? null : null,
        seller_tagline: owner?.[0]?.seller_tagline ?? null,
        tagline: owner?.[0]?.seller_tagline ?? null,
        seller_logo_url: owner?.[0]?.seller_logo_url ?? null,
        seller_address: owner?.[0]?.seller_address ?? null,

        seller_province_name:
          owner?.[0]?.seller_province_name || null,

        seller_city_name:
          owner?.[0]?.seller_city_name || null,

        seller_postal_code:
          owner?.[0]?.seller_postal_code || null,
      },

      tenant: {
        name: storeName,
        slug: storeSlug,
        tagline: owner?.[0]?.seller_tagline ?? null,
      },
    };
  }

  async getPublicShippingRates(
    productId: string,
    postalCodeInput: unknown,
    clientKey: string,
    variantId?: string,
    quantityInput?: unknown,
  ) {
    const postalCode = String(postalCodeInput ?? '').trim();
    if (!/^\d{5}$/.test(postalCode)) {
      throw new BadRequestException('Kode pos tujuan harus 5 digit.');
    }
    const quantity = Number(quantityInput ?? 1);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10000) {
      throw new BadRequestException('Jumlah produk untuk estimasi tidak valid.');
    }

    const apiKey = process.env.BITESHIP_API_KEY;
    if (!apiKey) {
      return { configured: false, rates: [], message: 'Tarif pengiriman live belum dikonfigurasi.' };
    }

    const rows = await this.productsRepo.manager.query(
      `SELECT id, name, price, weight, dimension, tenant_id, unit_uuid
       FROM inventory.products
       WHERE id = $1::uuid AND is_active = true AND is_published = true
       LIMIT 1`,
      [productId],
    );
    const product = rows?.[0];
    if (!product) throw new NotFoundException('Produk tidak ditemukan.');

    let itemValue = Number(product.price ?? 0);
    if (variantId) {
      const variantRows = await this.productsRepo.manager.query(
        `SELECT id, price FROM inventory.product_variants
         WHERE id = $1::uuid AND product_id = $2::uuid LIMIT 1`,
        [variantId, productId],
      );
      if (!variantRows?.[0]) throw new NotFoundException('Varian produk tidak ditemukan.');
      itemValue = Number(variantRows[0].price ?? itemValue);
    }

    const originRows = product.unit_uuid
      ? await this.productsRepo.manager.query(
          `SELECT COALESCE(NULLIF(BTRIM(cu.shipping_postal_code), ''), NULLIF(BTRIM(c.postal_code), '')) AS postal_code
           FROM companies.company_units cu
           LEFT JOIN companies.company c ON c.id = cu.company_id
           WHERE cu.unit_uuid = $1::uuid
           LIMIT 1`,
          [product.unit_uuid],
        )
      : await this.productsRepo.manager.query(
          `SELECT shipping_postal_code AS postal_code
           FROM core.tenants WHERE id = $1::uuid LIMIT 1`,
          [product.tenant_id],
        );
    const originPostalCode = String(originRows?.[0]?.postal_code ?? '').trim();
    if (!/^\d{5}$/.test(originPostalCode)) {
      return { configured: true, rates: [], message: 'Toko belum melengkapi kode pos pickup 5 digit.' };
    }

    // Berat produk disimpan dalam kilogram. Pembulatan tarif dilakukan ke
    // kilogram penuh berikutnya sebelum dikirim ke Biteship dalam gram.
    const weightKg = Number(product.weight ?? 0);
    if (!Number.isFinite(weightKg) || weightKg <= 0) {
      return { configured: true, rates: [], message: 'Berat produk belum diisi oleh penjual.' };
    }
    const actualWeightKg = weightKg * quantity;
    const billableWeightKg = Math.ceil(actualWeightKg);
    const weight = billableWeightKg * 1000;

    const cacheKey = `${productId}:${variantId ?? 'default'}:${originPostalCode}:${postalCode}:${quantity}:${weight}:${itemValue}`;
    const cached = this.publicShippingRateCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return {
        configured: true,
        quantity,
        actual_weight_kg: actualWeightKg,
        billable_weight_kg: billableWeightKg,
        rates: cached.rates,
        cached: true,
        message: cached.rates.length ? null : 'Belum ada layanan kurir untuk rute ini.',
      };
    }

    // Limit provider calls because public rate checks may be billable.
    const now = Date.now();
    const windowStart = now - 60 * 60 * 1000;
    const clientTimes = (this.publicShippingRequestTimes.get(clientKey) ?? [])
      .filter((time) => time > windowStart);
    const globalTimes = this.publicShippingGlobalRequestTimes
      .filter((time) => time > windowStart);
    if (clientTimes.length >= 10 || globalTimes.length >= 100) {
      throw new BadRequestException('Batas cek ongkir sementara tercapai. Coba lagi nanti.');
    }
    clientTimes.push(now);
    globalTimes.push(now);
    this.publicShippingRequestTimes.set(clientKey, clientTimes);
    this.publicShippingGlobalRequestTimes.splice(
      0,
      this.publicShippingGlobalRequestTimes.length,
      ...globalTimes,
    );

    let dimension: any = product.dimension ?? {};
    if (typeof dimension === 'string') {
      try { dimension = JSON.parse(dimension); } catch { dimension = {}; }
    }
    const authorization = apiKey.trim().replace(/^Bearer\s+/i, '');
    let courierCodes = this.publicShippingCourierCatalogCache && this.publicShippingCourierCatalogCache.expiresAt > Date.now()
      ? this.publicShippingCourierCatalogCache.courierCodes
      : [];
    if (!courierCodes.length) {
      const courierResponse = await fetch('https://api.biteship.com/v1/couriers', {
        headers: { Authorization: authorization, 'Content-Type': 'application/json' },
      });
      const courierResult: any = await courierResponse.json().catch(() => null);
      if (!courierResponse.ok) {
        throw new BadRequestException(courierResult?.message || 'Daftar kurir gagal dimuat dari provider.');
      }
      const couriers = Array.isArray(courierResult?.couriers) ? courierResult.couriers : [];
      courierCodes = [...new Set<string>(couriers.map((courier: any) => String(courier.courier_code ?? '').trim()).filter((code: string) => code.length > 0))];
      this.publicShippingCourierCatalogCache = { expiresAt: Date.now() + 60 * 60 * 1000, courierCodes };
    }
    if (!courierCodes.length) {
      return { configured: true, rates: [], message: 'Belum ada layanan kurir yang aktif di akun Biteship.' };
    }
    const response = await fetch('https://api.biteship.com/v1/rates/couriers', {
      method: 'POST',
      headers: {
        Authorization: authorization,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        origin_postal_code: Number(originPostalCode),
        destination_postal_code: Number(postalCode),
        couriers: courierCodes.join(','),
        items: [{
          name: String(product.name ?? 'Produk'),
          value: Math.max(1, Math.round(itemValue * quantity)),
          weight,
          length: Number(dimension.length ?? dimension.panjang ?? 0),
          width: Number(dimension.width ?? dimension.lebar ?? 0),
          height: Number(dimension.height ?? dimension.tinggi ?? 0),
          quantity: 1,
        }],
      }),
    });
    const result: any = await response.json().catch(() => null);
    if (!response.ok) {
      const providerMessage =
        (typeof result?.message === 'string' && result.message) ||
        (typeof result?.error === 'string' && result.error) ||
        (typeof result?.error?.message === 'string' && result.error.message) ||
        (Array.isArray(result?.errors)
          ? result.errors
              .map((error: any) =>
                typeof error === 'string' ? error : error?.message,
              )
              .filter(Boolean)
              .join('; ')
          : '');
      const providerCode = result?.code ? ` (kode ${result.code})` : '';
      throw new BadRequestException(
        providerMessage
          ? `${providerMessage}${providerCode}`
          : `Tarif kurir gagal dimuat dari provider (HTTP ${response.status}${providerCode}).`,
      );
    }

    const rates = Array.isArray(result?.pricing)
      ? result.pricing
      : Array.isArray(result?.data) ? result.data : [];
    this.publicShippingRateCache.set(cacheKey, {
      expiresAt: Date.now() + 10 * 60 * 1000,
      rates,
    });
    return {
      configured: true,
      quantity,
      actual_weight_kg: actualWeightKg,
      billable_weight_kg: billableWeightKg,
      rates,
      message: rates.length ? null : 'Tidak ada layanan kurir yang tersedia untuk rute ini.',
    };
  }

  /* =====================================================
   * PRODUCTS LIST
   * ===================================================== */
  async findAll(
    query: ProductQueryDto,
    user: any,
  ) {
    if (
      !query.tenant_id &&
      !query.unit_uuid
    ) {
      return {
        data: [],
        meta: {
          page: query.page,
          limit: query.limit,
          total: 0,
        },
      };
    }

    const productWhere: any[] = [];

    if (query.tenant_id) {
      if (
        !user?.tenant_id ||
        query.tenant_id !== user.tenant_id
      ) {
        throw new BadRequestException(
          'Tenant tidak valid',
        );
      }

      productWhere.push({
        tenant_id: query.tenant_id,
        unit_uuid: null,
      });
    } else if (query.unit_uuid) {
      productWhere.push({
        tenant_id: null,
        unit_uuid: query.unit_uuid,
      });
    }

    let data =
      await this.productsRepo.find({
        where: productWhere,

        relations: [
          'variants',
          'base_unit',
        ],

        order: {
          created_at: 'DESC',
        },
      });

      /* ==========================================
      * PRODUCT SEARCH
      *
      * Search:
      * - product name
      * - product barcode
      * - variant name
      * - variant barcode
      * - variant unit barcode
      * - simple product unit barcode
      *
      * SKU TIDAK digunakan.
      * ========================================== */

      const search =
        query.search?.trim();

      if (search) {
        const keyword =
          search.toLowerCase();

        /* ==========================================
        * CARI BARCODE UNIT
        *
        * Ambil product_id dan variant_id
        * supaya barcode unit variant juga
        * bisa dikenali.
        * ========================================== */

        const unitBarcodeRows =
          await this.productsRepo.manager.query(
            `
            SELECT DISTINCT
              pup.product_id,
              pup.variant_id
            FROM inventory.product_unit_prices pup
            WHERE pup.barcode IS NOT NULL
              AND LOWER(pup.barcode)
                LIKE LOWER($1)
            `,
            [
              `%${search}%`,
            ],
          );

        const productUnitBarcodeIds =
          new Set<string>();

        const variantUnitBarcodeIds =
          new Set<string>();

        for (
          const row of unitBarcodeRows
        ) {
          if (row.variant_id) {
            variantUnitBarcodeIds.add(
              String(row.variant_id),
            );
          } else {
            productUnitBarcodeIds.add(
              String(row.product_id),
            );
          }
        }

        /* ==========================================
        * FILTER PRODUCT
        * ========================================== */

        data =
          data.filter(
            (product: any) => {
              /* ================= PRODUCT ================= */

              const productName =
                String(
                  product.name ?? '',
                ).toLowerCase();

              const productBarcode =
                String(
                  product.barcode ?? '',
                ).toLowerCase();

              if (
                productName.includes(
                  keyword,
                ) ||
                productBarcode.includes(
                  keyword,
                ) ||
                productUnitBarcodeIds.has(
                  String(product.id),
                )
              ) {
                return true;
              }

              /* ================= VARIANT ================= */

              const variantMatch =
                (product.variants || []).some(
                  (variant: any) => {
                    const variantName =
                      String(
                        variant.name ?? '',
                      ).toLowerCase();

                    const variantBarcode =
                      String(
                        variant.barcode ?? '',
                      ).toLowerCase();

                    return (
                      variantName.includes(
                        keyword,
                      ) ||
                      variantBarcode.includes(
                        keyword,
                      ) ||
                      variantUnitBarcodeIds.has(
                        String(variant.id),
                      )
                    );
                  },
                );

              return variantMatch;
            },
          );
      }
    /* ==========================================
     * VARIANT STOCK
     * ========================================== */
    const variantIds =
      data.flatMap(p =>
        (p.variants || []).map(
          v => v.id,
        ),
      );

    const stockMap: Record<
      string,
      number
    > = {};

    const stockDetailMap: Record<
      string,
      any[]
    > = {};

    if (variantIds.length > 0) {
      const stockParams: any[] = [
        variantIds,
      ];

      let stockScopeSql = '';

      if (query.unit_uuid) {
        stockParams.push(
          query.unit_uuid,
        );

        stockScopeSql = `
          AND s.unit_uuid = $2
          AND s.tenant_id IS NULL
        `;
      } else if (query.tenant_id) {
        stockParams.push(
          query.tenant_id,
        );

        stockScopeSql = `
          AND s.tenant_id = $2
          AND s.unit_uuid IS NULL
        `;
      }

      const stocks =
        await this.productsRepo.manager.query(
          `
          SELECT
            s.variant_id,
            s.warehouse_id,
            w.name AS warehouse_name,
            COALESCE(
              s.qty_on_hand,
              0
            ) AS qty
          FROM inventory.inventory_stocks s
          LEFT JOIN inventory.inventory_warehouses w
            ON w.id = s.warehouse_id
          WHERE s.variant_id = ANY($1)
            ${stockScopeSql}
          `,
          stockParams,
        );

      for (const s of stocks) {
        stockMap[s.variant_id] =
          (stockMap[s.variant_id] || 0) +
          Number(s.qty);

        if (
          !stockDetailMap[
            s.variant_id
          ]
        ) {
          stockDetailMap[
            s.variant_id
          ] = [];
        }

        stockDetailMap[
          s.variant_id
        ].push({
          warehouse_id:
            s.warehouse_id,

          warehouse_name:
            s.warehouse_name,

          qty:
            Number(s.qty),
        });
      }
    }

    /* ==========================================
     * SIMPLE PRODUCT STOCK
     * ========================================== */
    const productIds =
      data.map(p => p.id);

    const productStockMap: Record<
      string,
      number
    > = {};

    const productStockDetailMap: Record<
      string,
      any[]
    > = {};

    if (productIds.length > 0) {
      const productStockParams: any[] = [
        productIds,
      ];

      let productStockScopeSql = '';

      if (query.unit_uuid) {
        productStockParams.push(
          query.unit_uuid,
        );

        productStockScopeSql = `
          AND s.unit_uuid = $2
          AND s.tenant_id IS NULL
        `;
      } else if (query.tenant_id) {
        productStockParams.push(
          query.tenant_id,
        );

        productStockScopeSql = `
          AND s.tenant_id = $2
          AND s.unit_uuid IS NULL
        `;
      }

      const stocks =
        await this.productsRepo.manager.query(
          `
          SELECT
            s.product_id,
            s.warehouse_id,
            w.name AS warehouse_name,
            COALESCE(
              s.qty_on_hand,
              0
            ) AS qty
          FROM inventory.inventory_stocks s
          LEFT JOIN inventory.inventory_warehouses w
            ON w.id = s.warehouse_id
          WHERE s.product_id = ANY($1)
            AND s.variant_id IS NULL
            ${productStockScopeSql}
          `,
          productStockParams,
        );

      for (const s of stocks) {
        productStockMap[
          s.product_id
        ] =
          (productStockMap[
            s.product_id
          ] || 0) +
          Number(s.qty);

        if (
          !productStockDetailMap[
            s.product_id
          ]
        ) {
          productStockDetailMap[
            s.product_id
          ] = [];
        }

        productStockDetailMap[
          s.product_id
        ].push({
          warehouse_id:
            s.warehouse_id,

          warehouse_name:
            s.warehouse_name,

          qty:
            Number(s.qty),
        });
      }
    }

    /* ==========================================
     * INJECT VARIANT DATA
     *
     * READ ONLY.
     * ========================================== */
    for (const p of data) {
      for (const v of p.variants || []) {
        const unitsRaw =
          await this.productsRepo.manager.query(
            `
            SELECT
              pup.unit_id,
              u.name,
              u.symbol,
              pup.price,
              pup.cost_price,
              pup.barcode,
              pup.is_default,
              COALESCE(
                puc.multiplier,
                1
              ) AS conversion
            FROM inventory.product_unit_prices pup
            LEFT JOIN inventory.product_units_configuration u
              ON u.id = pup.unit_id
            LEFT JOIN inventory.product_unit_conversions puc
              ON puc.product_id = pup.product_id
              AND puc.to_unit_id = pup.unit_id
              AND puc.is_active = true
            WHERE pup.variant_id = $1
            ORDER BY
              pup.is_default DESC
            `,
            [v.id],
          );

        v.units =
          unitsRaw.map(
            (u: any) => ({
              unit_id:
                u.unit_id,

              name:
                u.name,

              symbol:
                u.symbol,

              conversion:
                Number(
                  u.conversion || 1,
                ),

              price:
                Number(
                  u.price || 0,
                ),

              cost_price:
                Number(
                  u.cost_price || 0,
                ),

              barcode:
                u.barcode ?? null,

              is_base:
                u.is_default === true,
            }),
          );

        const baseUnitPrice =
          unitsRaw.find(
            (u: any) =>
              u.is_default === true
          );

        v.price = Number(
          baseUnitPrice?.price ??
          v.price ??
          0
        );

        v.cost_price = Number(
          baseUnitPrice?.cost_price ??
          0
        );

        v.stock =
          stockMap[v.id] || 0;

        v.stocks =
          stockDetailMap[v.id] || [];
      }

      /* ==========================================
       * SIMPLE PRODUCT STOCK
       * ========================================== */
      p.stock =
        productStockMap[p.id] || 0;

      (p as any).stocks =
        productStockDetailMap[
          p.id
        ] || [];

      /* ==========================================
       * SIMPLE PRODUCT UNITS
       * ========================================== */
      const unitsRaw =
        await this.productsRepo.manager.query(
          `
          SELECT
            pup.unit_id,
            u.name,
            u.symbol,
            pup.price,
            pup.cost_price,
            pup.barcode,
            pup.is_default,
            COALESCE(
              puc.multiplier,
              1
            ) AS conversion
          FROM inventory.product_unit_prices pup
          LEFT JOIN inventory.product_units_configuration u
            ON u.id = pup.unit_id
          LEFT JOIN inventory.product_unit_conversions puc
            ON puc.product_id = pup.product_id
            AND puc.to_unit_id = pup.unit_id
            AND puc.is_active = true
          WHERE pup.product_id = $1
            AND pup.variant_id IS NULL
          ORDER BY
            pup.is_default DESC
          `,
          [p.id],
        );

      (p as any).units =
        unitsRaw.map(
          (u: any) => ({
            unit_id:
              u.unit_id,

            name:
              u.name,

            symbol:
              u.symbol,

            conversion:
              Number(
                u.conversion || 1,
              ),

            price:
              Number(
                u.price || 0,
              ),

            cost_price:
              Number(
                u.cost_price || 0,
              ),

            barcode:
              u.barcode ?? null,

            is_base:
              u.is_default === true,
          }),
        );

      /* ==========================================
       * FALLBACK BASE UNIT
       * ========================================== */
      if (
        !(p as any).units.length &&
        p.base_unit
      ) {
        (p as any).units = [
          {
            unit_id:
              p.base_unit.id,

            name:
              p.base_unit.name,

            symbol:
              p.base_unit.symbol,

            conversion: 1,

            price:
              Number(
                p.price || 0,
              ),

            cost_price:
              Number(
                p.cost_price || 0,
              ),

            barcode: null,

            is_base: true,
          },
        ];
      }
    }

    /* ==========================================
     * PRODUCT BRAND NAMES
     * Resolve the brand within each product's
     * own tenant or company-unit scope.
     * ========================================== */
    if (data.length) {
      const brandRows = await this.productsRepo.manager.query(
        `
        SELECT p.id AS product_id, bc.name AS brand_name
        FROM inventory.products p
        LEFT JOIN inventory.brand_configuration bc
          ON bc.id = p.brand_id
          AND bc.is_active = true
          AND (
            (p.tenant_id IS NOT NULL AND p.unit_uuid IS NULL
              AND bc.tenant_id = p.tenant_id AND bc.unit_uuid IS NULL)
            OR
            (p.unit_uuid IS NOT NULL AND p.tenant_id IS NULL
              AND bc.unit_uuid = p.unit_uuid AND bc.tenant_id IS NULL)
          )
        WHERE p.id = ANY($1::uuid[])
        `,
        [data.map((product: any) => product.id)],
      );
      const brandByProduct = new Map<string, string | null>(
        brandRows.map((row: any): [string, string | null] => [String(row.product_id), row.brand_name ?? null]),
      );
      for (const product of data as any[]) {
        product.brand_name = brandByProduct.get(String(product.id)) ?? null;
      }
    }

    /* ==========================================
     * FINAL MAPPING
     * ========================================== */
    const mapped =
      data.map((p: any) => ({
        ...p,

        unit:
          p.base_unit?.symbol ||
          p.base_unit?.name ||
          'null',
      }));

    return {
      data: mapped,

      meta: {
        page: query.page,
        limit: query.limit,
        total: data.length,
      },
    };
  }

  /* =====================================================
   * VALIDATE PRODUCT CONFIGURATION
   * ===================================================== */
  private async validateProductConfigurations(
    dto: CreateProductDto,
    user: any,
  ) {
    const categoryRepo =
      this.productsRepo.manager.getRepository(
        ProductCategoryConfigurationEntity,
      );

    const typeRepo =
      this.productsRepo.manager.getRepository(
        ProductTypeConfigurationEntity,
      );

    const isUnitScope =
      !!dto.unit_uuid;

    const isTenantScope =
      !dto.unit_uuid &&
      !!user?.tenant_id;

    if (
      !isUnitScope &&
      !isTenantScope
    ) {
      throw new BadRequestException(
        'Scope product tidak valid',
      );
    }

    /* ================= UNIT SCOPE ================= */

    if (isUnitScope) {
      const unit =
        await this.productsRepo.manager.query(
          `
          SELECT
            unit_uuid,
            company_id
          FROM companies.company_units
          WHERE cu.unit_uuid = $1
          LIMIT 1
          `,
          [dto.unit_uuid],
        );

      if (!unit?.length) {
        throw new BadRequestException(
          'Unit tidak valid',
        );
      }

      const companyId =
        unit[0].company_id;

      const category =
        await categoryRepo
          .createQueryBuilder(
            'category',
          )
          .where(
            'category.id = :id',
            {
              id:
                dto.product_category_id,
            },
          )
          .andWhere(
            'category.tenant_id IS NULL',
          )
          .andWhere(
            'category.company_id = :companyId',
            {
              companyId,
            },
          )
          .andWhere(
            'category.unit_uuid = :unitUuid',
            {
              unitUuid:
                dto.unit_uuid,
            },
          )
          .andWhere(
            'category.is_active = true',
          )
          .getOne();

      if (!category) {
        throw new BadRequestException(
          'Product category configuration tidak sesuai dengan unit',
        );
      }

      const type =
        await typeRepo
          .createQueryBuilder('type')
          .where(
            'type.id = :id',
            {
              id:
                dto.product_type_id,
            },
          )
          .andWhere(
            'type.tenant_id IS NULL',
          )
          .andWhere(
            'type.company_id = :companyId',
            {
              companyId,
            },
          )
          .andWhere(
            'type.unit_uuid = :unitUuid',
            {
              unitUuid:
                dto.unit_uuid,
            },
          )
          .andWhere(
            'type.is_active = true',
          )
          .getOne();

      if (!type) {
        throw new BadRequestException(
          'Product type configuration tidak sesuai dengan category/unit',
        );
      }

      return {
        tenant_id: null,
        company_id: companyId,
        unit_uuid:
          dto.unit_uuid,
        category,
        type,
      };
    }

    /* ================= TENANT SCOPE ================= */

    const category =
      await categoryRepo
        .createQueryBuilder(
          'category',
        )
        .where(
          'category.id = :id',
          {
            id:
              dto.product_category_id,
          },
        )
        .andWhere(
          'category.tenant_id = :tenantId',
          {
            tenantId:
              user.tenant_id,
          },
        )
        .andWhere(
          'category.company_id IS NULL',
        )
        .andWhere(
          'category.unit_uuid IS NULL',
        )
        .andWhere(
          'category.is_active = true',
        )
        .getOne();

    if (!category) {
      throw new BadRequestException(
        'Product category configuration tidak sesuai dengan tenant',
      );
    }

    const type =
      await typeRepo
        .createQueryBuilder('type')
        .where(
          'type.id = :id',
          {
            id:
              dto.product_type_id,
          },
        )
        .andWhere(
          'type.tenant_id = :tenantId',
          {
            tenantId:
              user.tenant_id,
          },
        )
        .andWhere(
          'type.company_id IS NULL',
        )
        .andWhere(
          'type.unit_uuid IS NULL',
        )
        .andWhere(
          'type.is_active = true',
        )
        .getOne();

    if (!type) {
      throw new BadRequestException(
        'Product type configuration tidak sesuai dengan tenant/category',
      );
    }

    return {
      tenant_id:
        user.tenant_id,

      company_id: null,

      unit_uuid: null,

      category,

      type,
    };
  }

  /* =====================================================
   * AUTO SLUG
   * ===================================================== */
  private generateSlug(
    value: string,
  ): string {
    return value
      .toString()
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(
        /[\u0300-\u036f]/g,
        '',
      )
      .replace(
        /[^a-z0-9]+/g,
        '-',
      )
      .replace(
        /^-+|-+$/g,
        '');
  }

  /* =====================================================
   * AUTO UNIQUE SLUG PER SCOPE
   * ===================================================== */
  private async generateUniqueSlug(
    name: string,
    scope: {
      tenant_id: string | null;
      unit_uuid: string | null;
    },
  ): Promise<string> {
    const baseSlug =
      this.generateSlug(name) ||
      'product';

    let slug = baseSlug;
    let counter = 2;

    while (true) {
      const where: any = {
        slug,
      };

      if (scope.unit_uuid) {
        where.unit_uuid =
          scope.unit_uuid;

        where.tenant_id = null;
      } else {
        where.tenant_id =
          scope.tenant_id;

        where.unit_uuid = null;
      }

      const exists =
        await this.productsRepo.findOne({
          where,
        });

      if (!exists) {
        return slug;
      }

      slug =
        `${baseSlug}-${counter}`;

      counter++;
    }
  }

  /* =====================================================
   * AUTO SORT ORDER PER SCOPE
   * ===================================================== */
  private async getNextSortOrder(
    scope: {
      tenant_id: string | null;
      unit_uuid: string | null;
    },
  ): Promise<number> {
    const result =
      await this.productsRepo.manager.query(
        `
        SELECT
          COALESCE(
            MAX(sort_order),
            -1
          ) + 1 AS next_sort_order
        FROM inventory.products
        WHERE deleted_at IS NULL
          AND (
            (
              tenant_id IS NOT DISTINCT FROM $1
              AND unit_uuid IS NULL
            )
            OR
            (
              unit_uuid IS NOT DISTINCT FROM $2
              AND tenant_id IS NULL
            )
          )
        `,
        [
          scope.tenant_id,
          scope.unit_uuid,
        ],
      );

    return Number(
      result?.[0]
        ?.next_sort_order ?? 0,
    );
  }

  /* =====================================================
   * CREATE PRODUCT
   * ===================================================== */
  async create(
    dto: CreateProductDto,
    user: any,
  ) {
    this.validateFlashSale(dto);
    if (!dto.product_type_id) {
      throw new BadRequestException(
        'Product type wajib diisi',
      );
    }

    if (!dto.product_category_id) {
      throw new BadRequestException(
        'Product category wajib diisi',
      );
    }

    const scope =
      await this.validateProductConfigurations(
        dto,
        user,
      );

    const normalizedScope = {
      tenant_id:
        scope.tenant_id,

      unit_uuid:
        scope.unit_uuid ?? null,
    };

    const slug =
      await this.generateUniqueSlug(
        dto.name,
        normalizedScope,
      );

    const sortOrder =
      await this.getNextSortOrder(
        normalizedScope,
      );

    /* ================= SUPPLIER ================= */

    if (dto.supplier_uuid) {
      if (
        typeof dto.supplier_uuid !==
        'string'
      ) {
        throw new BadRequestException(
          'Supplier tidak valid',
        );
      }
    }

    /* ================= SKU ================= */

    if (dto.sku) {
      const skuWhere: any = {
        sku: dto.sku,
      };

      if (scope.unit_uuid) {
        skuWhere.unit_uuid =
          scope.unit_uuid;

        skuWhere.tenant_id = null;
      } else {
        skuWhere.tenant_id =
          scope.tenant_id;

        skuWhere.unit_uuid = null;
      }

      const skuExists =
        await this.productsRepo.findOne({
          where: skuWhere,
        });

      if (skuExists) {
        throw new BadRequestException(
          `SKU "${dto.sku}" sudah digunakan`,
        );
      }
    }

    /* ================= BARCODE ================= */

    if (dto.barcode) {
      const barcode =
        dto.barcode.trim();

      const barcodeWhere: any = {
        barcode,
      };

      if (scope.unit_uuid) {
        barcodeWhere.unit_uuid =
          scope.unit_uuid;

        barcodeWhere.tenant_id = null;
      } else {
        barcodeWhere.tenant_id =
          scope.tenant_id;

        barcodeWhere.unit_uuid = null;
      }

      const barcodeExists =
        await this.productsRepo.findOne({
          where: barcodeWhere,
        });

      if (barcodeExists) {
        throw new BadRequestException(
          `Barcode "${barcode}" sudah digunakan`,
        );
      }
    }    
    /* ================= CREATE ================= */

    const product =
      this.productsRepo.create({
        ...dto,

        slug,
        sort_order: sortOrder,
        barcode: dto.barcode?.trim() || null,
        tenant_id: normalizedScope.tenant_id,
        unit_uuid: normalizedScope.unit_uuid,
        product_category_id: scope.category.id,
        product_type_id: scope.type.id,
        showcase_id: dto.showcase_id ?? null,
        base_unit_id: dto.base_unit_id ?? null,
        min_stock: dto.min_stock ?? 0,
      });

    const saved =
      await this.productsRepo.save(
        product,
      );

    /* =====================================================
     * SIMPLE PRODUCT UNIT PRICES
     *
     * Ini tetap di ProductsService karena
     * ini adalah konfigurasi UNIT PRODUCT,
     * bukan VARIANT.
     * ===================================================== */

    await this.productsRepo.manager.query(
      `
      DELETE FROM inventory.product_unit_prices
      WHERE product_id = $1
        AND variant_id IS NULL
      `,
      [saved.id],
    );

    if (dto.units?.length) {
      const baseUnit =
        dto.units.find(
          u => u.is_base,
        ) || dto.units[0];

      for (const u of dto.units) {
        await this.productsRepo.manager.query(
          `
          INSERT INTO inventory.product_unit_prices (
            product_id,
            variant_id,
            unit_id,
            price,
            cost_price,
            barcode,
            is_default,
            tenant_id,
            unit_uuid
          )
          VALUES (
            $1,$2,$3,$4,$5,$6,$7,$8,$9
          )
          `,
          [
            saved.id,
            null,
            u.unit_id,
            u.price || 0,
            u.cost_price || 0,
            u.barcode || null,
            u.is_base === true,
            saved.tenant_id ?? null,
            saved.unit_uuid ?? null,
          ],
        );

        /* ================= CONVERSION ================= */

        if (
          !u.is_base &&
          u.conversion !== undefined &&
          u.conversion !== null &&
          baseUnit
        ) {
          await this.productsRepo.manager.query(
            `
            INSERT INTO inventory.product_unit_conversions (
              product_id,
              from_unit_id,
              to_unit_id,
              multiplier,
              tenant_id,
              unit_uuid
            )
            VALUES (
              $1,$2,$3,$4,$5,$6
            )
            ON CONFLICT (
              product_id,
              from_unit_id,
              to_unit_id
            )
            DO UPDATE SET
              multiplier =
                EXCLUDED.multiplier,

              tenant_id =
                EXCLUDED.tenant_id,

              unit_uuid =
                EXCLUDED.unit_uuid,

              is_active = true,

              updated_at = NOW()
            `,
            [
              saved.id,
              baseUnit.unit_id,
              u.unit_id,
              u.conversion,
              saved.tenant_id ??
                null,
              saved.unit_uuid ??
                null,
            ],
          );
        }
      }
    }

    /* =====================================================
    * OPENING STOCK SIMPLE PRODUCT
    * ===================================================== */
    if (
      dto.opening_stock !== undefined &&
      dto.opening_stock !== null &&
      Number(dto.opening_stock) > 0 &&
      dto.warehouse_id &&
      (
        saved.tenant_id ||
        saved.unit_uuid
      )
    ) {
      const openingStock =
        Number(dto.opening_stock);

      await this.productsRepo.manager.transaction(
        async (manager) => {
          /* ================= INVENTORY STOCK ================= */

          await manager.query(
            `
            INSERT INTO inventory.inventory_stocks (
              product_id,
              variant_id,
              warehouse_id,
              tenant_id,
              unit_uuid,
              qty_on_hand,
              qty_reserved,
              qty_available,
              last_movement_at
            )
            VALUES (
              $1,
              NULL,
              $2,
              $3,
              $4,
              $5,
              0,
              $5,
              NOW()
            )
            `,
            [
              saved.id,
              dto.warehouse_id,
              saved.tenant_id ?? null,
              saved.unit_uuid ?? null,
              openingStock,
            ],
          );

          /* ================= STOCK MOVEMENT ================= */

          const movementRepo =
            manager.getRepository(
              StockMovement,
            );

          const movement =
            movementRepo.create({
              product_id: saved.id,
              variant_id: null,
              warehouse_id:
                dto.warehouse_id,

              tenant_id:
                saved.tenant_id ?? null,

              unit_uuid:
                saved.unit_uuid ?? null,

              movement_type: 'IN',
              quantity: openingStock,

              movement_direction:
                MovementDirection.IN,

              movement_reason:
                MovementReason.OPENING_STOCK,

              qty_before: 0,
              qty_after: openingStock,

              source:
                'PRODUCT_CREATE',

              reference_id: saved.id,
              reference_type: 'PRODUCT',

              movement_date:
                new Date(),
            });

          await movementRepo.save(
            movement,
          );

          /* ================= STOCK ALERT ================= */

          const alertRepo =
            manager.getRepository(
              StockAlert,
            );

          const existingAlert =
            await alertRepo
              .createQueryBuilder('alert')
              .where(
                'alert.product_id = :productId',
                {
                  productId: saved.id,
                },
              )
              .andWhere(
                'alert.variant_id IS NULL',
              )
              .andWhere(
                'alert.warehouse_id = :warehouseId',
                {
                  warehouseId:
                    dto.warehouse_id,
                },
              )
              .andWhere(
                saved.tenant_id
                  ? 'alert.tenant_id = :tenantId AND alert.unit_uuid IS NULL'
                  : 'alert.unit_uuid = :unitUuid AND alert.tenant_id IS NULL',
                saved.tenant_id
                  ? {
                      tenantId:
                        saved.tenant_id,
                    }
                  : {
                      unitUuid:
                        saved.unit_uuid,
                    },
              )
              .getOne();

          const minQty =
            Number(saved.min_stock ?? 0);

          if (existingAlert) {
            existingAlert.min_qty =
              minQty;

            await alertRepo.save(
              existingAlert,
            );
          } else {
            const alert =
              alertRepo.create({
                tenant_id:
                  saved.tenant_id ?? undefined,

                unit_uuid:
                  saved.unit_uuid ?? undefined,

                product_id:
                  saved.id,

                variant_id: null,

                warehouse_id:
                  dto.warehouse_id!,

                min_qty:
                  minQty,
              });

            await alertRepo.save(
              alert,
            );
          }
        },
      );
    }
    return {
      data: saved,
    };
  }

  /* =====================================================
   * UPDATE PRODUCT
   * ===================================================== */
  async update(
    id: string,
    dto: UpdateProductDto,
    user: any,
    tenant_id?: string,
    unit_uuid?: string,
  ) {
    const where: any[] = [];

    if (tenant_id) {
      where.push({
        id,
        tenant_id,
        unit_uuid: null,
      });
    } else if (unit_uuid) {
      where.push({
        id,
        tenant_id: null,
        unit_uuid,
      });
    }

    if (!where.length) {
      throw new BadRequestException(
        'Scope product tidak valid',
      );
    }

    const product =
      await this.productsRepo.findOne({
        where,
      });

    if (!product) {
      throw new NotFoundException(
        'Product not found',
      );
    }
    this.validateFlashSale({
      price: dto.price !== undefined ? dto.price : product.price,
      discount_price: dto.discount_price !== undefined ? dto.discount_price : product.discount_price,
      discount_type: dto.discount_type !== undefined ? dto.discount_type : product.discount_type,
      discount_start_at: dto.discount_start_at !== undefined ? dto.discount_start_at : product.discount_start_at,
      discount_end_at: dto.discount_end_at !== undefined ? dto.discount_end_at : product.discount_end_at,
      use_variant: dto.use_variant !== undefined ? dto.use_variant : product.price_mode === 'VARIANT',
    });
    if (
      dto.sku !== undefined &&
      dto.sku !== product.sku
    ) {
      const skuWhere: any = {
        sku: dto.sku,
      };

      if (tenant_id) {
        skuWhere.tenant_id = tenant_id;
        skuWhere.unit_uuid = null;
      } else if (unit_uuid) {
        skuWhere.unit_uuid = unit_uuid;
        skuWhere.tenant_id = null;
      }

      const skuExists =
        await this.productsRepo.findOne({
          where: skuWhere,
        });

      if (
        skuExists &&
        skuExists.id !== product.id
      ) {
        throw new BadRequestException(
          `SKU "${dto.sku}" sudah digunakan`,
        );
      }
    }
      // =====================================================
      // STOCK DI MODUL PRODUCTS TIDAK BOLEH DIUBAH
      // Stock hanya boleh ditetapkan saat CREATE.
      // =====================================================

      if (
        dto.opening_stock !== undefined &&
        Number(dto.opening_stock) !==
          Number(product.stock ?? 0)
      ) {
        throw new BadRequestException(
          'Stock awal tidak dapat diubah dari modul Products. Gunakan modul Inventory untuk perubahan stock.',
        );
      }

      const minStockChanged =
        dto.min_stock !== undefined &&
        Number(dto.min_stock) !==
          Number(product.min_stock ?? 0);

      // Jangan ikut menyimpan stock/opening_stock saat update.
      const {
        stock,
        opening_stock,
        ...updateData
      } = dto;

      Object.assign(
        product,
        updateData,
      );
      const updated =
        await this.productsRepo.save(
          product,
        );

      /* =====================================================
      * SYNC STOCK ALERT
      * ===================================================== */
      if (minStockChanged) {
        const alertRepo =
          this.productsRepo.manager.getRepository(
            StockAlert,
          );

        await alertRepo
          .createQueryBuilder()
          .update(StockAlert)
          .set({
            min_qty:
              Number(updated.min_stock ?? 0),
          })
          .where(
            'product_id = :productId',
            {
              productId: updated.id,
            },
          )
          .andWhere(
            updated.tenant_id
              ? 'tenant_id = :tenantId AND unit_uuid IS NULL'
              : 'unit_uuid = :unitUuid AND tenant_id IS NULL',
            updated.tenant_id
              ? {
                  tenantId:
                    updated.tenant_id,
                }
              : {
                  unitUuid:
                    updated.unit_uuid,
                },
          )
          .execute();
      }

      return {
        data: updated,
      };
  }

  /* =====================================================
   * PUBLISH
   * ===================================================== */
  async publish(
    id: string,
    user: any,
    tenant_id?: string,
    unit_uuid?: string,
  ) {
    const where: any[] = [];

    if (tenant_id) {
      where.push({
        id,
        tenant_id,
        unit_uuid: null,
      });
    } else if (unit_uuid) {
      where.push({
        id,
        tenant_id: null,
        unit_uuid,
      });
    }

    const product =
      await this.productsRepo.findOne({
        where,
      });

    if (!product) {
      throw new NotFoundException(
        'Product not found',
      );
    }

    product.is_published = true;

    const updated =
      await this.productsRepo.save(
        product,
      );

    return {
      data: updated,
    };
  }

  /* =====================================================
   * UNPUBLISH
   * ===================================================== */
  async unpublish(
    id: string,
    user: any,
    tenant_id?: string,
    unit_uuid?: string,
  ) {
    const where: any[] = [];

    if (tenant_id) {
      where.push({
        id,
        tenant_id,
        unit_uuid: null,
      });
    } else if (unit_uuid) {
      where.push({
        id,
        tenant_id: null,
        unit_uuid,
      });
    }

    const product =
      await this.productsRepo.findOne({
        where,
      });

    if (!product) {
      throw new NotFoundException(
        'Product not found',
      );
    }

    product.is_published = false;

    const updated =
      await this.productsRepo.save(
        product,
      );

    return {
      data: updated,
    };
  }

  /* =====================================================
   * DETAIL PRODUCT
   * ===================================================== */
  async findOne(
    id: string,
    user: any,
    tenant_id?: string,
    unit_uuid?: string,
  ) {
    const where: any[] = [];

    if (user?.tenant_id) {
      where.push({
        id,
        tenant_id:
          user.tenant_id,
        unit_uuid: null,
      });
    }

    if (unit_uuid) {
      where.push({
        id,
        unit_uuid,
        tenant_id: null,
      });
    }

    if (!where.length) {
      where.push({ id });
    }

    const product =
      await this.productsRepo.findOne({
        where,
        relations: [
          'variants',
          'base_unit',
          'showcase',
        ],
      });

    if (!product) {
      throw new NotFoundException(
        'Product not found',
      );
    }

    /* =====================================================
     * VARIANT STOCK
     * ===================================================== */

    const variantIds =
      (product.variants || []).map(
        v => v.id,
      );

    const stockMap: Record<
      string,
      number
    > = {};

    const stockDetailMap: Record<
      string,
      any[]
    > = {};

    if (variantIds.length > 0) {
      const stocks =
        await this.productsRepo.manager.query(
          `
          SELECT
            s.variant_id,
            s.warehouse_id,
            w.name AS warehouse_name,
            COALESCE(
              s.qty_on_hand,
              0
            ) AS qty
          FROM inventory.inventory_stocks s
          LEFT JOIN inventory.inventory_warehouses w
            ON w.id = s.warehouse_id
          WHERE s.variant_id = ANY($1)
            AND (
              (
                $2::uuid IS NOT NULL
                AND s.tenant_id = $2::uuid
                AND s.unit_uuid IS NULL
              )
              OR
              (
                $3::uuid IS NOT NULL
                AND s.unit_uuid = $3::uuid
                AND s.tenant_id IS NULL
              )
            )
          `,
          [variantIds, product.tenant_id ?? null, product.unit_uuid ?? null,],
        );

      for (const s of stocks) {
        stockMap[s.variant_id] =
          (stockMap[s.variant_id] || 0) +
          Number(s.qty);

        if (
          !stockDetailMap[
            s.variant_id
          ]
        ) {
          stockDetailMap[
            s.variant_id
          ] = [];
        }

        stockDetailMap[
          s.variant_id
        ].push({
          warehouse_id:
            s.warehouse_id,

          warehouse_name:
            s.warehouse_name,

          qty:
            Number(s.qty),
        });
      }
    }

    /* =====================================================
     * PRODUCT STOCK
     * ===================================================== */

    let productStock = 0;
    const productStocks: any[] = [];
    const productStocksRaw =
      await this.productsRepo.manager.query(
        `
        SELECT
          s.id,
          s.product_id,
          s.tenant_id,
          s.unit_uuid,
          s.warehouse_id,
          s.qty_on_hand,
          s.qty_reserved,
          s.qty_available,
          w.name AS warehouse_name
        FROM inventory.inventory_stocks s
        LEFT JOIN inventory.inventory_warehouses w
          ON w.id = s.warehouse_id
        WHERE s.product_id = $1
          AND s.variant_id IS NULL
          AND (
            (
              $2::uuid IS NOT NULL
              AND s.tenant_id = $2::uuid
              AND s.unit_uuid IS NULL
            )
            OR
            (
              $3::uuid IS NOT NULL
              AND s.unit_uuid = $3::uuid
              AND s.tenant_id IS NULL
            )
          )
        ORDER BY s.created_at ASC
        `,
        [
          product.id,
          product.tenant_id ?? null,
          product.unit_uuid ?? null,
        ],
      );

    for (
      const s of productStocksRaw
    ) {
      productStock += Number(s.qty_on_hand ?? 0,);
      productStocks.push({id: s.id,
        tenant_id: s.tenant_id,
        unit_uuid: s.unit_uuid,
        warehouse_id: s.warehouse_id,
        warehouse_name: s.warehouse_name, qty_on_hand: Number(s.qty_on_hand ?? 0,),
        qty_reserved: Number(s.qty_reserved ?? 0,),
        qty_available: Number(s.qty_available ?? 0,),
      });
    }

    /* =====================================================
     * VARIANT RESPONSE
     *
     * READ ONLY.
     * ===================================================== */

    for (
      const v of product.variants || []
    ) {
      const variantUnits =
        await this.productsRepo.manager.query(
          `
          SELECT
            pup.unit_id,
            u.name,
            u.symbol,
            pup.price,
            pup.cost_price,
            pup.barcode,
            pup.is_default,
            COALESCE(
              puc.multiplier,
              1
            ) AS conversion
          FROM inventory.product_unit_prices pup
          LEFT JOIN inventory.product_units_configuration u
            ON u.id = pup.unit_id
          LEFT JOIN inventory.product_unit_conversions puc
            ON puc.product_id = pup.product_id
            AND puc.to_unit_id = pup.unit_id
            AND puc.is_active = true
          WHERE pup.variant_id = $1
          ORDER BY
            pup.is_default DESC
          `,
          [v.id],
        );

v.units =
  variantUnits.map(
    (u: any) => ({
      unit_id:
        u.unit_id,

      name:
        u.name,

      symbol:
        u.symbol,

      conversion:
        Number(
          u.conversion || 1,
        ),

      price:
        Number(
          u.price || 0,
        ),

      cost_price:
        Number(
          u.cost_price || 0,
        ),

      barcode:
        u.barcode ?? null,

      is_base:
        u.is_default === true,
    }),
  );

(v as any).useConversion =
  variantUnits.some(
    (u: any) =>
      u.is_default !== true
  );

      const baseUnitPrice =
        variantUnits.find(
          (u: any) =>
            u.is_default === true
        );

      v.price = Number(
        baseUnitPrice?.price ??
        v.price ??
        0
      );

      v.cost_price = Number(
        baseUnitPrice?.cost_price ??
        0
      );

      v.stock =
        stockMap[v.id] || 0;

      v.stocks =
        stockDetailMap[v.id] || [];
    }

    /* =====================================================
     * SIMPLE PRODUCT UNITS
     * ===================================================== */

      const unitsRaw =
        await this.productsRepo.manager.query(
          `
          SELECT
            pup.unit_id,
            u.name,
            u.symbol,
            pup.price,
            pup.cost_price,
            pup.barcode,
            pup.is_default,
            COALESCE(
              puc.multiplier,
              1
            ) AS conversion
          FROM inventory.product_unit_prices pup
          LEFT JOIN inventory.product_units_configuration u
            ON u.id = pup.unit_id
          LEFT JOIN inventory.product_unit_conversions puc
            ON puc.product_id = pup.product_id
            AND puc.to_unit_id = pup.unit_id
            AND puc.from_unit_id = $2
            AND puc.is_active = true
          WHERE pup.product_id = $1
            AND pup.variant_id IS NULL
            AND pup.is_active = true
          ORDER BY
            pup.is_default DESC
          `,
          [
            product.id,
            product.base_unit_id,
          ],
        );
      const baseUnitPrice =
        unitsRaw.find(
          (u: any) =>
            u.is_default === true,
        );
    let units =
      unitsRaw.map(
        (u: any) => ({
          unit_id:
            u.unit_id,

          name:
            u.name,

          symbol:
            u.symbol,

          conversion:
            Number(
              u.conversion || 1,
            ),

          price:
            Number(
              u.price || 0,
            ),

          cost_price:
            Number(
              u.cost_price || 0,
            ),

          barcode:
            u.barcode ?? null,

          is_base:
            u.is_default === true,
        }),
      );

    /* =====================================================
     * FALLBACK BASE UNIT
     * ===================================================== */

    if (
      !units.length &&
      product.base_unit
    ) {
      units = [
        {
          unit_id:
            product.base_unit.id,

          name:
            product.base_unit.name,

          symbol:
            product.base_unit.symbol,

          conversion: 1,

          price:
            Number(
              product.price || 0,
            ),

          cost_price:
            Number(
              product.cost_price || 0,
            ),

          barcode: null,

          is_base: true,
        },
      ];
    }

    /* =====================================================
     * SUPPLIER
     * ===================================================== */

    const supplier =
      product.supplier_uuid
        ? await this.productsRepo.manager.query(
            `
            SELECT
              supplier_uuid,
              name
            FROM companies.suppliers
            WHERE supplier_uuid = $1
            LIMIT 1
            `,
            [
              product.supplier_uuid,
            ],
          )
        : [];


    /* =====================================================
     * BRAND — PUBLIC PRODUCT DETAIL
     * Sesuaikan brand dengan scope pemilik produk.
     * ===================================================== */

    const brandRows = product.brand_id
      ? await this.productsRepo.manager.query(
          `
          SELECT
            bc.id,
            bc.name
          FROM inventory.brand_configuration bc
          WHERE bc.id = $1
            AND bc.is_active = true
            AND (
              (
                $2::uuid IS NOT NULL
                AND bc.tenant_id = $2::uuid
                AND bc.unit_uuid IS NULL
              )
              OR
              (
                $3::uuid IS NOT NULL
                AND bc.unit_uuid = $3::uuid
                AND bc.tenant_id IS NULL
              )
            )
          LIMIT 1
          `,
          [
            product.brand_id,
            product.tenant_id ?? null,
            product.unit_uuid ?? null,
          ],
        )
      : [];

    const brand = brandRows[0] ?? null;


    /* =====================================================
     * FINAL RESPONSE
     * ===================================================== */

      return {
        data: {
          ...product,
          supplier_name: supplier?.[0]?.name ?? null,
          brand: brand?.[0] ?? null,
          brand_name: brand?.[0]?.name ?? null,
          warehouse: productStocks?.[0] ? {
                  id: productStocks[0] .warehouse_id,
                  name: productStocks[0] .warehouse_name,} : null,
          warehouse_id: productStocks?.[0] ?.warehouse_id ?? null,
          warehouse_name: productStocks?.[0] ?.warehouse_name ?? null,
          showcase: product.showcase ?? null,
          showcase_id: product.showcase?.id ?? product.showcase_id ?? null,
          showcase_name: product.showcase?.name ?? null,            
          stock: productStock,
          stocks: productStocks,
          inventory_stocks: productStocks,
          cost_price:
            Number(
              baseUnitPrice?.cost_price ??
              product.cost_price ??
              0,
            ),

          price:
            Number(
              baseUnitPrice?.price ??
              product.price ??
              0,
            ),

          base_unit_id:
            baseUnitPrice?.unit_id ??
            product.base_unit_id ??
            null,

          base_unit:
            baseUnitPrice
              ? {
                  id:
                    baseUnitPrice.unit_id,

                  unit_id:
                    baseUnitPrice.unit_id,

                  name:
                    baseUnitPrice.name,

                  symbol:
                    baseUnitPrice.symbol,
                }
              : product.base_unit ??
                null,

          unit:
            baseUnitPrice?.symbol ||
            baseUnitPrice?.name ||
            product.base_unit?.symbol ||
            product.base_unit?.name ||
            'null',

          units,
        },
      };
  }

async findOrCreateType(
  name: string,
  categoryConfigurationId: string,
  user: any,
  unit_uuid?: string,
  tenant_id?: string,
) {
  if (!name) {
    return null;
  }

  const repo =
    this.productsRepo.manager.getRepository(
      ProductTypeConfigurationEntity,
    );

  const cleanName = name.toString().trim();

  if (!cleanName) {
    return null;
  }

  const code =
    cleanName
      .toUpperCase()
      .replace(/\s+/g, '_');

  /* =====================================================
   * UNIT SCOPE
   * ===================================================== */

  if (unit_uuid) {
    const companyId =
      user?.company_id ?? null;

    if (!companyId) {
      throw new BadRequestException(
        'Company ID untuk unit tidak ditemukan',
      );
    }

    const existing =
      await repo.findOne({
        where: {
          unit_uuid,
          tenant_id: IsNull(),
          company_id: companyId,
          code,
        },
      });

    if (existing) {
      return existing;
    }

    try {
      const type =
        repo.create({
          tenant_id: null,
          company_id: companyId,
          unit_uuid,

          product_category_configuration_id:
            categoryConfigurationId,

          master_product_type_id: null,
          is_custom: true,
          code,
          name: cleanName,
          description: null,
          icon: null,
          is_active: true,
          sort_order: 0,
        });

      return await repo.save(type);
    } catch (error: any) {
      if (error?.code !== '23505') {
        throw error;
      }

      const existingAfterConflict =
        await repo.findOne({
          where: {
            unit_uuid,
            tenant_id: IsNull(),
            company_id: companyId,
            code,
          },
        });

      if (existingAfterConflict) {
        return existingAfterConflict;
      }

      throw error;
    }
  }

  /* =====================================================
   * TENANT SCOPE
   *
   * UNIQUE DATABASE:
   * (tenant_id, LOWER(code))
   *
   * Type dicari berdasarkan tenant + code.
   * Tetapi setelah ditemukan WAJIB dicek
   * categoryConfigurationId.
   * ===================================================== */

  if (tenant_id) {
    const existing =
      await repo
        .createQueryBuilder('type')
        .where(
          'type.tenant_id = :tenant_id',
          { tenant_id },
        )
        .andWhere(
          'LOWER(type.code) = LOWER(:code)',
          { code },
        )
        .andWhere(
          'type.company_id IS NULL',
        )
        .andWhere(
          'type.unit_uuid IS NULL',
        )
        .andWhere(
          'type.deleted_at IS NULL',
        )
        .getOne();

    /* =====================================================
     * TYPE SUDAH ADA
     * ===================================================== */

    if (existing) {
      return existing;
    }

    /* =====================================================
     * TYPE BELUM ADA
     * ===================================================== */

    try {
      const type =
        repo.create({
          tenant_id,
          company_id: null,
          unit_uuid: null,

          product_category_configuration_id:
            categoryConfigurationId,

          master_product_type_id: null,
          is_custom: true,
          code,
          name: cleanName,
          description: null,
          icon: null,
          is_active: true,
          sort_order: 0,
        });

      return await repo.save(type);
    } catch (error: any) {
      if (error?.code !== '23505') {
        throw error;
      }

      const existingAfterConflict =
        await repo
          .createQueryBuilder('type')
          .where(
            'type.tenant_id = :tenant_id',
            { tenant_id },
          )
          .andWhere(
            'LOWER(type.code) = LOWER(:code)',
            { code },
          )
          .andWhere(
            'type.company_id IS NULL',
          )
          .andWhere(
            'type.unit_uuid IS NULL',
          )
          .andWhere(
            'type.deleted_at IS NULL',
          )
          .getOne();

      if (existingAfterConflict) {
        return existingAfterConflict;
      }

      throw error;
    }
  }

  return null;
}

  /* =====================================================
   * FIND OR CREATE MASTER PRODUCT UNIT
   * ===================================================== */
  async findOrCreateUnit(
    name: string,
    user: any,
    unit_uuid?: string,
  ) {
    if (!name) {
      return null;
    }

    const repo =
      this.productsRepo.manager.getRepository(
        ProductUnitEntity,
      );

    const cleanName =
      name.toString().trim();

    if (!cleanName) {
      return null;
    }

    let unit =
      await repo.findOne({
        where: {
          name: cleanName,
        },
      });

    if (!unit) {
      unit =
        repo.create({
          name: cleanName,
          is_active: true,
        });

      unit =
        await repo.save(unit);
    }

    return unit;
  }

  /* =====================================================
   * FIND OR CREATE PRODUCT CATEGORY CONFIGURATION
   * ===================================================== */
  async findOrCreateCategory(
    name: string,
    user: any,
    unit_uuid?: string,
    tenant_id?: string,
  ) {
    if (!name) {
      return null;
    }

    const repo =
      this.productsRepo.manager.getRepository(
        ProductCategoryConfigurationEntity,
      );

    const cleanName =
      name.toString().trim();

    if (!cleanName) {
      return null;
    }

    const code =
      cleanName
        .toUpperCase()
        .replace(/\s+/g, '_');

    /* ================= UNIT SCOPE ================= */

    if (unit_uuid) {
      const existing =
        await repo.findOne({
          where: {
            unit_uuid,
            tenant_id: IsNull(),
            name: cleanName,
          },
        });

      if (existing) {
        return existing;
      }

      const category =
        repo.create({
          tenant_id: null,

          company_id:
            user?.company_id ??
            null,

          unit_uuid,

          master_product_category_id: null,

          is_custom: true,

          code,

          name: cleanName,

          is_active: true,

          sort_order: 0,
        });

      return repo.save(category);
    }

    /* ================= TENANT SCOPE ================= */

    if (tenant_id) {
      const existing =
        await repo.findOne({
          where: {
            tenant_id,
            company_id: IsNull(),
            unit_uuid: IsNull(),
            name: cleanName,
          },
        });

      if (existing) {
        return existing;
      }

      const category =
        repo.create({
          tenant_id,

          company_id: null,

          unit_uuid: null,

          master_product_category_id: null,

          is_custom: true,

          code,

          name: cleanName,

          is_active: true,

          sort_order: 0,
        });

      return repo.save(category);
    }

    return null;
  }

async findOrCreateSupplier(
  name: string,
  user: any,
) {
  if (!name) {
    return null;
  }

  const repo =
    this.productsRepo.manager.getRepository(
      SupplierEntity,
    );

  const cleanName =
    name.toString().trim();

  if (!cleanName) {
    return null;
  }

  //==========================================================================
  // UNIT / COMPANY SCOPE
  //
  // supplier:
  // company_id = company pemilik unit
  // tenant_id  = NULL
  //==========================================================================

  const unitUuid =
    user?.unit_uuid ??
    user?.unit_id ??
    null;

  if (unitUuid) {
    const unitRows =
      await this.productsRepo.manager.query(
        `
        SELECT
          cu.company_id
        FROM companies.company_units cu
        WHERE cu.unit_uuid = $1
        LIMIT 1
        `,
        [unitUuid],
      );

    const companyId =
      unitRows?.[0]?.company_id ??
      user?.company_id ??
      null;

    if (!companyId) {
      throw new BadRequestException(
        'Company unit tidak valid',
      );
    }

    let supplier =
      await repo.findOne({
        where: {
          name: cleanName,
          company_id: companyId,
          tenant_id: IsNull(),
        },
      });

    if (supplier) {
      return supplier;
    }

    supplier =
      repo.create({
        name: cleanName,
        company_id: companyId,
        tenant_id: null,
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      });

    return repo.save(supplier);
  }

  //==========================================================================
  // TENANT SCOPE
  //
  // supplier:
  // tenant_id  = tenant pemilik
  // company_id = NULL
  //==========================================================================

  const tenantId =
    user?.tenant_id ?? null;

  if (tenantId) {
    let supplier =
      await repo.findOne({
        where: {
          name: cleanName,
          tenant_id: tenantId,
          company_id: IsNull(),
        },
      });

    if (supplier) {
      return supplier;
    }

    supplier =
      repo.create({
        name: cleanName,
        tenant_id: tenantId,
        company_id: null,
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      });

    return repo.save(supplier);
  }

  throw new BadRequestException(
    'Scope supplier tidak valid',
  );
}
  /* =====================================================
   * FIND OR CREATE BRAND
   * ===================================================== */
  async findOrCreateBrand(
    name: string,
    user: any,
    unit_uuid?: string,
  ) {
    if (!name) {
      return null;
    }

    const cleanName =
      name.toString().trim();

    if (!cleanName) {
      return null;
    }

    /* ================= COMPANY UNIT ================= */

    if (unit_uuid) {
      const existing =
        await this.brandConfigurationService.findByUnit(
          unit_uuid,
        );

      const normalized =
        cleanName.toLowerCase();

      const found =
        existing.find(
          brand =>
            brand.name
              ?.trim()
              .toLowerCase() ===
            normalized,
        );

      if (found) {
        return found;
      }

      return this.brandConfigurationService.createCustomForUnit(
        unit_uuid,
        {
          name: cleanName,
        },
      );
    }

    /* ================= TENANT ================= */

    if (user?.tenant_id) {
      const existing =
        await this.brandConfigurationService.findByTenant(
          user.tenant_id,
        );

      const normalized =
        cleanName.toLowerCase();

      const found =
        existing.find(
          brand =>
            brand.name
              ?.trim()
              .toLowerCase() ===
            normalized,
        );

      if (found) {
        return found;
      }

      return this.brandConfigurationService.createCustomForTenant(
        user.tenant_id,
        {
          name: cleanName,
        },
      );
    }

    return null;
  }

  /* =====================================================
  * FIND OR CREATE WAREHOUSE
  * ===================================================== */
  async findOrCreateWarehouse(
    code: string,
    user: any,
    unit_uuid?: string,
    tenant_id?: string,
  ) {
    if (!code) {
      return null;
    }

    const repo =
      this.productsRepo.manager.getRepository(
        WarehouseEntity,
      );

    const cleanCode =
      code.toString().trim();

    if (!cleanCode) {
      return null;
    }

    /* ================= TENANT SCOPE ================= */

    if (tenant_id) {
      let warehouse =
        await repo.findOne({
          where: {
            code: cleanCode,
            tenant_id,
            unit_uuid: IsNull(),
          },
        });

      if (!warehouse) {
        warehouse =
          repo.create({
            code: cleanCode,

            name: cleanCode,

            tenant_id,

            unit_uuid: null,

            is_active: true,
          });

        warehouse =
          await repo.save(warehouse);
      }

      return warehouse;
    }

    /* ================= UNIT SCOPE ================= */

    if (unit_uuid) {
      let warehouse =
        await repo.findOne({
          where: {
            code: cleanCode,
            unit_uuid,
            tenant_id: IsNull(),
          },
        });

      if (!warehouse) {
        warehouse =
          repo.create({
            code: cleanCode,

            name: cleanCode,

            unit_uuid,

            tenant_id: null,

            is_active: true,
          });

        warehouse =
          await repo.save(warehouse);
      }

      return warehouse;
    }

    return null;
  }

  /* =====================================================
   * TOGGLE ACTIVE PRODUCT
   * ===================================================== */
  async toggleActive(
    id: string,
    user: any,
    tenant_id?: string,
    unit_uuid?: string,
  ) {
    const where: any[] = [];

    /* ================= TENANT SCOPE ================= */
    if (tenant_id) {
      if (
        !user?.tenant_id ||
        user.tenant_id !== tenant_id
      ) {
        throw new BadRequestException(
          'Tenant tidak valid',
        );
      }

      where.push({
        id,
        tenant_id,
        unit_uuid: null,
      });
    }

    /* ================= UNIT SCOPE ================= */
    else if (unit_uuid) {
      where.push({
        id,
        tenant_id: null,
        unit_uuid,
      });
    }

    if (!where.length) {
      throw new BadRequestException(
        'Scope product tidak valid',
      );
    }

    const product =
      await this.productsRepo.findOne({
        where,
      });

    if (!product) {
      throw new NotFoundException(
        'Product not found',
      );
    }

    product.is_active =
      product.is_active === false
        ? true
        : false;

    const updated =
      await this.productsRepo.save(
        product,
      );

    return {
      data: updated,
    };
  }


/* =====================================================
 * TOGGLE ACTIVE VARIANT
 * ===================================================== */
async toggleVariantActive(
  productId: string,
  variantId: string,
  user: any,
  tenant_id?: string,
  unit_uuid?: string,
) {
  const variant =
    await this.productsRepo.manager.query(
      `
      SELECT
        pv.id,
        pv.product_id,
        pv.is_active
      FROM inventory.product_variants pv
      INNER JOIN inventory.products p
        ON p.id = pv.product_id
      WHERE pv.id = $1
        AND pv.product_id = $2
        AND (
          (
            $3::uuid IS NOT NULL
            AND p.tenant_id = $3::uuid
            AND p.unit_uuid IS NULL
          )
          OR
          (
            $4::uuid IS NOT NULL
            AND p.unit_uuid = $4::uuid
            AND p.tenant_id IS NULL
          )
        )
      LIMIT 1
      `,
      [
        variantId,
        productId,
        tenant_id ?? null,
        unit_uuid ?? null,
      ],
    );

  if (!variant.length) {
    throw new NotFoundException(
      'Variant not found',
    );
  }

  const updated =
    await this.productsRepo.manager.query(
      `
      UPDATE inventory.product_variants
      SET
        is_active =
          CASE
            WHEN is_active = false THEN true
            ELSE false
          END,
        updated_at = NOW()
      WHERE id = $1
        AND product_id = $2
      RETURNING *
      `,
      [
        variantId,
        productId,
      ],
    );

  return {
    data: updated[0],
  };
}

/* =====================================================
 * DELETE VARIANT — HARD DELETE
 * ===================================================== */
async deleteVariant(
  productId: string,
  variantId: string,
  user: any,
  tenant_id?: string,
  unit_uuid?: string,
) {
  const variant =
    await this.productsRepo.manager.query(
      `
      SELECT
        pv.id,
        pv.product_id
      FROM inventory.product_variants pv
      INNER JOIN inventory.products p
        ON p.id = pv.product_id
      WHERE pv.id = $1
        AND pv.product_id = $2
        AND (
          (
            $3::uuid IS NOT NULL
            AND p.tenant_id = $3::uuid
            AND p.unit_uuid IS NULL
          )
          OR
          (
            $4::uuid IS NOT NULL
            AND p.unit_uuid = $4::uuid
            AND p.tenant_id IS NULL
          )
        )
      LIMIT 1
      `,
      [
        variantId,
        productId,
        tenant_id ?? null,
        unit_uuid ?? null,
      ],
    );

  if (!variant.length) {
    throw new NotFoundException(
      'Variant not found',
    );
  }

  await this.productsRepo.manager.transaction(
    async (manager) => {
      /* ================= STOCK ================= */

      await manager.query(
        `
        DELETE FROM inventory.inventory_stocks
        WHERE variant_id = $1
        `,
        [variantId],
      );

      /* ================= UNIT PRICES ================= */

      await manager.query(
        `
        DELETE FROM inventory.product_unit_prices
        WHERE variant_id = $1
        `,
        [variantId],
      );

      /* ================= VARIANT ================= */

      await manager.query(
        `
        DELETE FROM inventory.product_variants
        WHERE id = $1
          AND product_id = $2
        `,
        [
          variantId,
          productId,
        ],
      );
    },
  );

  return {
    message: 'Variant berhasil dihapus permanen',
  };
}
  /* =====================================================
   * DELETE PRODUCT — HARD DELETE
   * ===================================================== */
  async delete(
    id: string,
    user: any,
    tenant_id?: string,
    unit_uuid?: string,
  ) {
    const where: any[] = [];

    /* ================= TENANT SCOPE ================= */
    if (tenant_id) {
      if (
        !user?.tenant_id ||
        user.tenant_id !== tenant_id
      ) {
        throw new BadRequestException(
          'Tenant tidak valid',
        );
      }

      where.push({
        id,
        tenant_id,
        unit_uuid: null,
      });
    }

    /* ================= UNIT SCOPE ================= */
    else if (unit_uuid) {
      where.push({
        id,
        tenant_id: null,
        unit_uuid,
      });
    }

    if (!where.length) {
      throw new BadRequestException(
        'Scope product tidak valid',
      );
    }

    const product =
      await this.productsRepo.findOne({
        where,
      });

    if (!product) {
      throw new NotFoundException(
        'Product not found',
      );
    }

    /* =====================================================
     * HARD DELETE
     *
     * Hapus data turunan terlebih dahulu agar
     * tidak terkena foreign key constraint.
     * ===================================================== */

    await this.productsRepo.manager.transaction(
      async (manager) => {
        /* ================= INVENTORY STOCK ================= */

        await manager.query(
          `
          DELETE FROM inventory.inventory_stocks
          WHERE product_id = $1
          `,
          [product.id],
        );

        /* ================= UNIT CONVERSIONS ================= */

        await manager.query(
          `
          DELETE FROM inventory.product_unit_conversions
          WHERE product_id = $1
          `,
          [product.id],
        );

        /* ================= UNIT PRICES ================= */

        await manager.query(
          `
          DELETE FROM inventory.product_unit_prices
          WHERE product_id = $1
          `,
          [product.id],
        );

        /* ================= VARIANTS ================= */

        await manager.query(
          `
          DELETE FROM inventory.product_variants
          WHERE product_id = $1
          `,
          [product.id],
        );

        /* ================= PRODUCT ================= */

        await manager.query(
          `
          DELETE FROM inventory.products
          WHERE id = $1
            AND (
              (
                $2::uuid IS NOT NULL
                AND tenant_id = $2::uuid
                AND unit_uuid IS NULL
              )
              OR
              (
                $3::uuid IS NOT NULL
                AND unit_uuid = $3::uuid
                AND tenant_id IS NULL
              )
            )
          `,
          [
            product.id,
            tenant_id ?? null,
            unit_uuid ?? null,
          ],
        );
      },
    );

    return {
      message: 'Product berhasil dihapus permanen',
    };
  }
}

