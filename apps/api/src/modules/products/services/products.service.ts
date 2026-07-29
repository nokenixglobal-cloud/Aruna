//====================================================================
// D:\aruna\apps\api\src\modules\products\services\products.service.ts
//====================================================================

import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';

/* ======================= REPOSITORIES ======================= */
import { ProductsRepository } from '../repositories/products.repository';
import { ProductVariantsRepository } from '../repositories/product-variants.repository';

/* ======================= DTOs ======================= */
import { CreateProductDto } from '../dto/products/create-product.dto';
import { UpdateProductDto } from '../dto/products/update-product.dto';
import { ProductQueryDto } from '../dto/products/query-product.dto';

import { CreateVariantDto } from '../dto/product-variants/create-variant.dto';
import { UpdateVariantDto } from '../dto/product-variants/update-variant.dto';
import { BulkUpsertVariantDto } from '../dto/product-variants/bulk-upsert-variant.dto';

/* ======================= ENTITIES ======================= */
import { ProductEntity } from '../entities/product.entity';
import { ProductVariantEntity } from '../entities/product-variant.entity';
import { ProductCategoryEntity } from '../../../marketplace/product-categories/entities/product-category.entity';
import { ProductTypeEntity } from '../../../marketplace//product-types/entities/product-type.entity';
import { ProductUnitEntity } from '../../../marketplace/product-units/entities/product-unit.entity';
import { ProductUnitScope } from '../../../marketplace/product-units/entities/product-unit.entity';
import { BrandsEntity, BrandScope } from '../../../marketplace/brands/entities/brands.entity';
import { WarehouseEntity } from '../../inventory/warehouses/entities/warehouses.entity';
import { SupplierEntity } from '../../../company/company-supplier/entities/supplier.entity';


@Injectable()
export class ProductsService {
  constructor(
    private readonly productsRepo: ProductsRepository,
    private readonly variantsRepo: ProductVariantsRepository,
  ) {}

/* =====================================================
 * PUBLIC PRODUCTS LIST (FINAL VERSION)
 * ===================================================== */
  async findPublic() {
    const data = await this.productsRepo.find({
      where: {
        is_active: true,
        is_published: true,
      },
      relations: ['variants', 'base_unit'],
      order: {
        created_at: 'DESC',
      },
    });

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
          COALESCE(puc.multiplier,1) as conversion
        FROM inventory.product_unit_prices pup
        LEFT JOIN inventory.product_units u
          ON u.id = pup.unit_id
        LEFT JOIN inventory.product_unit_conversions puc
          ON puc.product_id = pup.product_id
          AND puc.to_unit_id = pup.unit_id
        WHERE pup.product_id = $1
        ORDER BY pup.is_default DESC
        `,
        [p.id],
      );

      /* ==========================================
      * PRODUCT SIMPLE UNITS (tanpa variant)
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
          barcode: u.barcode,
          is_base: u.is_default === true,
        }));

      /* fallback jika kosong */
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
            barcode: u.barcode,
            is_base: u.is_default === true,
          }));

        (v as any).units = variantUnits;

        v.price = Number(v.price || 0);
        v.stock = Number(v.stock || 0);
      }

      /* ==========================================
      * PRICE RANGE
      * ========================================== */
      if (p.price_mode === 'VARIANT') {
        const prices = (p.variants || []).map((x: any) =>
          Number(x.price || 0),
        );

        p.min_price = prices.length ? Math.min(...prices) : 0;
        p.max_price = prices.length ? Math.max(...prices) : 0;
        p.price = 0;
      } else {
        p.price = Number(p.price || 0);
        p.min_price = p.price;
        p.max_price = p.price;
      }

      /* ==========================================
      * FINAL FIELD
      * ========================================== */
      p.unit =
        p.base_unit?.symbol ||
        p.base_unit?.name ||
        'Pcs';

      p.short_description =
        p.short_description ||
        p.description?.substring(0, 140) ||
        null;

      p.stock = Number(p.stock || 0);
    }

    return {
      data,
      meta: {
        total: data.length,
      },
    };
  }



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
    throw new NotFoundException('Product not found');
  }

  // NORMALISASI IMAGE
  const image = data.image_url || null;
  
  const unit = data.unit_uuid
    ? await this.productsRepo.manager.query(
        `
        SELECT unit_uuid, unit_name, slug
        FROM companies.company_units
        WHERE unit_uuid = $1
        LIMIT 1
        `,
        [data.unit_uuid],
      )
    : [];

  return {
    product: {
      ...data,
      image_url: data.image_url || null,
      price: Number(data.price || 0),
      short_description:
        data.short_description ||
        data.description?.substring(0, 140) ||
        null,
      unit:
        data.base_unit?.symbol ||
        data.base_unit?.name ||
        "Pcs",

      unit_name: unit?.[0]?.unit_name || null,
      unit_slug: unit?.[0]?.slug || null,
    },

    tenant: {
      name: unit?.[0]?.unit_name || "Seller",
      slug: unit?.[0]?.slug || "#",
    },
  };
}

  /* =====================================================
   * PRODUCTS
   * ===================================================== */
async findAll(query: ProductQueryDto, user: any) {
  if (!user?.tenant_id && !query.unit_uuid) {
    return {
      data: [],
      meta: { page: query.page, limit: query.limit, total: 0 },
    };
  }

  const data = await this.productsRepo.find({
    where: [
      ...(user?.tenant_id
        ? [{ tenant_id: user.tenant_id }]
        : []),
      ...(query.unit_uuid
        ? [{ unit_uuid: query.unit_uuid }]
        : []),
    ],
    relations: ['variants', 'base_unit'],
    order: { created_at: 'DESC' },
  });

  // 🔥 AMBIL SEMUA VARIANT ID
  const variantIds = data.flatMap(p =>
    (p.variants || []).map(v => v.id)
  );

  let stockMap: Record<string, number> = {};
  let stockDetailMap: Record<string, any[]> = {};

  if (variantIds.length > 0) {
    const stocks = await this.productsRepo.manager.query(`
      SELECT 
        s.variant_id,
        s.warehouse_id,
        w.name as warehouse_name,
        COALESCE(s.qty_on_hand,0) as qty
      FROM inventory.inventory_stocks s
      LEFT JOIN inventory.inventory_warehouses w 
        ON w.id = s.warehouse_id
      WHERE s.variant_id = ANY($1)
    `, [variantIds]);

    // 🔥 GROUPING
    for (const s of stocks) {
      // total stock
      stockMap[s.variant_id] =
        (stockMap[s.variant_id] || 0) + Number(s.qty);

      // detail per gudang
      if (!stockDetailMap[s.variant_id]) {
        stockDetailMap[s.variant_id] = [];
      }

      stockDetailMap[s.variant_id].push({
        warehouse_id: s.warehouse_id,
        warehouse_name: s.warehouse_name,
        qty: Number(s.qty),
      });
    }
  }

  // 🔥 ambil product (SINGLE) stock
  const productIds = data.map(p => p.id);
  let productStockMap: Record<string, number> = {};
  let productStockDetailMap: Record<string, any[]> = {};

  if (productIds.length > 0) {
    const stocks = await this.productsRepo.manager.query(`
      SELECT 
        s.product_id,
        s.warehouse_id,
        w.name as warehouse_name,
        COALESCE(s.qty_on_hand,0) as qty
      FROM inventory.inventory_stocks s
      LEFT JOIN inventory.inventory_warehouses w 
        ON w.id = s.warehouse_id
      WHERE s.product_id = ANY($1)
        AND s.variant_id IS NULL
    `, [productIds]);

    for (const s of stocks) {
      productStockMap[s.product_id] =
        (productStockMap[s.product_id] || 0) + Number(s.qty);

      if (!productStockDetailMap[s.product_id]) {
        productStockDetailMap[s.product_id] = [];
      }

      productStockDetailMap[s.product_id].push({
        warehouse_id: s.warehouse_id,
        warehouse_name: s.warehouse_name,
        qty: Number(s.qty),
      });
    }
  }

  // 🔥 INJECT KE VARIANT
  for (const p of data) {
    for (const v of p.variants || []) {

      const unitsRaw = await this.productsRepo.manager.query(`
        SELECT 
          pup.unit_id,
          u.name,
          u.symbol,
          pup.price,
          pup.cost_price,
          pup.barcode,
          pup.is_default
        FROM inventory.product_unit_prices pup
        LEFT JOIN inventory.product_units u 
          ON u.id = pup.unit_id
        WHERE pup.variant_id = $1
        ORDER BY pup.is_default DESC
      `, [v.id]);

      v.units = unitsRaw.map((u: any) => ({
        unit_id: u.unit_id,
        name: u.name,
        symbol: u.symbol,
        price: Number(u.price || 0),
        cost_price: Number(u.cost_price || 0),
        barcode: u.barcode,
        is_base: u.is_default === true,
      }));      

      v.stock = stockMap[v.id] || 0;
      v.stocks = stockDetailMap[v.id] || [];
    }
    p.stock = productStockMap[p.id] || 0;
    (p as any).stocks = productStockDetailMap[p.id] || [];    
    
      const unitsRaw = await this.productsRepo.manager.query(`
        SELECT 
          pup.unit_id,
          u.name,
          u.symbol,
          pup.price,
          pup.cost_price,
          pup.barcode,
          pup.is_default,
          COALESCE(puc.multiplier, 1) as conversion
        FROM inventory.product_unit_prices pup
        LEFT JOIN inventory.product_units u 
          ON u.id = pup.unit_id
        LEFT JOIN inventory.product_unit_conversions puc
          ON puc.product_id = pup.product_id 
          AND puc.to_unit_id = pup.unit_id
        WHERE pup.product_id = $1
        ORDER BY pup.is_default DESC
      `, [p.id]);

      (p as any).units = unitsRaw.map((u: any) => ({
        unit_id: u.unit_id,
        name: u.name,
        symbol: u.symbol,
        conversion: Number(u.conversion || 1),
        price: Number(u.price || 0),
        cost_price: Number(u.cost_price || 0),
        barcode: u.barcode,
        is_base: u.is_default === true,
      }));
      if (!(p as any).units.length && p.base_unit) {
        (p as any).units = [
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
    }

  const mapped = data.map((p: any) => ({
    ...p,
    unit: p.base_unit?.symbol || p.base_unit?.name || "Pcs",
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

  async create(dto: CreateProductDto, user: any) {
    if (!user?.tenant_id) {
      throw new BadRequestException('Tenant tidak valid');
    }

    if (!dto.product_type_id) {
      throw new BadRequestException('Product type wajib diisi');
    }

    if (dto.supplier_uuid) {
      // minimal check (opsional advanced nanti pakai repo supplier)
      if (typeof dto.supplier_uuid !== 'string') {
        throw new BadRequestException('Supplier tidak valid');
      }
    }
        
    // SKU unik per tenant
    if (dto.sku) {
      const skuExists = await this.productsRepo.findOne({
        where: { sku: dto.sku, tenant_id: user.tenant_id },
      });

      if (skuExists) {
        throw new BadRequestException(
          `SKU "${dto.sku}" sudah digunakan`,
        );
      }
    }

    const product = this.productsRepo.create({
      ...dto,
      tenant_id: dto.unit_uuid ? null : user.tenant_id,
      unit_uuid: dto.unit_uuid ?? null,
      base_unit_id: dto.base_unit_id ?? null,
      min_stock: dto.min_stock ?? 0,
    });

    const saved = await this.productsRepo.save(product);
      await this.productsRepo.manager.query(`
        DELETE FROM inventory.product_unit_prices
        WHERE product_id = $1
      `, [saved.id]);    
      if (dto.units?.length) {
        const baseUnit = dto.units.find(u => u.is_base) || dto.units[0];

        for (const u of dto.units) {
          await this.productsRepo.manager.query(`
            INSERT INTO inventory.product_unit_prices (
              product_id,
              unit_id,
              price,
              cost_price,
              barcode,
              is_default,
              unit_uuid
            )
            VALUES ($1,$2,$3,$4,$5,$6,$7)
          `, [
            saved.id,
            u.unit_id,
            u.price || 0,
            u.cost_price || 0,
            u.barcode || null,
            u.is_base === true,
            saved.unit_uuid
          ]);

          if (!u.is_base && u.conversion && baseUnit) {
            await this.productsRepo.manager.query(`
              INSERT INTO inventory.product_unit_conversions (
                product_id,
                from_unit_id,
                to_unit_id,
                multiplier
              )
              VALUES ($1,$2,$3,$4)
            `, [
              saved.id,
              baseUnit.unit_id,
              u.unit_id,
              u.conversion
            ]);
          }
        }
      }
      if (dto.opening_stock && dto.warehouse_id) {
        await this.productsRepo.manager.query(`
          INSERT INTO inventory.inventory_stocks (
            product_id,
            warehouse_id,
            unit_uuid,
            qty_on_hand
          )
          VALUES ($1,$2,$3,$4)
        `, [
          saved.id,
          dto.warehouse_id,
          saved.unit_uuid,
          dto.opening_stock
        ]);
      }      
    return { data: saved }; // ✅ konsisten FE
  }

  async update(
    id: string,
    dto: UpdateProductDto,
    user: any,
    unit_uuid?: string,
  ) {
    const product = await this.productsRepo.findOne({
      where: [
        ...(user?.tenant_id ? [{ id, tenant_id: user.tenant_id }] : []),
        ...(unit_uuid ? [{ id, unit_uuid }] : []),
      ],
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }
    Object.assign(product, dto);
    const updated = await this.productsRepo.save(product);
    return { data: updated };
  }

  /* =====================================================
  * PUBLISH / UNPUBLISH
  * ===================================================== */
  async publish(id: string, user: any, unit_uuid?: string) {
    const product = await this.productsRepo.findOne({
      where: [
        ...(user?.tenant_id ? [{ id, tenant_id: user.tenant_id }] : []),
        ...(unit_uuid ? [{ id, unit_uuid }] : []),
      ],
    });
    if (!product) {
      throw new NotFoundException("Product not found");
    }
    product.is_published = true;
    const updated = await this.productsRepo.save(product);
    return { data: updated };
  }

  async unpublish(id: string, user: any, unit_uuid?: string) {
    const product = await this.productsRepo.findOne({
      where: [
        ...(user?.tenant_id ? [{ id, tenant_id: user.tenant_id }] : []),
        ...(unit_uuid ? [{ id, unit_uuid }] : []),
      ],
    });
    if (!product) {
      throw new NotFoundException("Product not found");
    }
    product.is_published = false;
    const updated = await this.productsRepo.save(product);
    return { data: updated };
  }
  
  /* =====================================================
  * DETAIL PRODUCTS (FINAL FIXED)
  * ===================================================== */  
  async findOne(id: string, user: any, unit_uuid?: string) {
    const where: any[] = [{ id }];

    if (unit_uuid) {
      where.push({ id, unit_uuid });
    }

    if (user?.tenant_id) {
      where.push({ id, tenant_id: user.tenant_id });
    }

    const product = await this.productsRepo.findOne({
      where,
      relations: ['variants', 'base_unit'],
    });

  if (!product) {
    throw new NotFoundException('Product not found');
  }

  /* ================= VARIANT STOCK ================= */
  const variantIds = (product.variants || []).map(v => v.id);

  let stockMap: Record<string, number> = {};
  let stockDetailMap: Record<string, any[]> = {};

  if (variantIds.length > 0) {
    const stocks = await this.productsRepo.manager.query(`
      SELECT 
        s.variant_id,
        s.warehouse_id,
        w.name as warehouse_name,
        COALESCE(s.qty_on_hand,0) as qty
      FROM inventory.inventory_stocks s
      LEFT JOIN inventory.inventory_warehouses w 
        ON w.id = s.warehouse_id
      WHERE s.variant_id = ANY($1)
    `, [variantIds]);

    for (const s of stocks) {
      stockMap[s.variant_id] =
        (stockMap[s.variant_id] || 0) + Number(s.qty);

      if (!stockDetailMap[s.variant_id]) {
        stockDetailMap[s.variant_id] = [];
      }

      stockDetailMap[s.variant_id].push({
        warehouse_id: s.warehouse_id,
        warehouse_name: s.warehouse_name,
        qty: Number(s.qty),
      });
    }
  }

  /* ================= PRODUCT STOCK ================= */
  let productStock = 0;
  let productStocks: any[] = [];

  const productStocksRaw = await this.productsRepo.manager.query(`
    SELECT 
      s.product_id,
      s.warehouse_id,
      w.name as warehouse_name,
      COALESCE(s.qty_on_hand,0) as qty
    FROM inventory.inventory_stocks s
    LEFT JOIN inventory.inventory_warehouses w 
      ON w.id = s.warehouse_id
    WHERE s.product_id = $1
      AND s.variant_id IS NULL
  `, [product.id]);

  for (const s of productStocksRaw) {
    productStock += Number(s.qty);

    productStocks.push({
      warehouse_id: s.warehouse_id,
      warehouse_name: s.warehouse_name,
      qty: Number(s.qty),
    });
  }

  /* ================= INJECT VARIANT ================= */
  for (const v of product.variants || []) {

    const variantUnits = await this.productsRepo.manager.query(`
      SELECT 
        pup.unit_id,
        u.name,
        u.symbol,
        pup.price,
        pup.cost_price,
        pup.barcode,
        pup.is_default
      FROM inventory.product_unit_prices pup
      LEFT JOIN inventory.product_units u 
        ON u.id = pup.unit_id
      WHERE pup.variant_id = $1
      ORDER BY pup.is_default DESC
    `, [v.id]);

    v.units = variantUnits.map((u: any) => ({
      unit_id: u.unit_id,
      name: u.name,
      symbol: u.symbol,
      price: Number(u.price || 0),
      cost_price: Number(u.cost_price || 0),
      barcode: u.barcode,
      is_base: u.is_default === true,
    }));    
    
    v.stock = stockMap[v.id] || 0;
    v.stocks = stockDetailMap[v.id] || [];
  }

  /* ================= LOAD MULTI UNIT (FIX FINAL) ================= */
  const unitsRaw = await this.productsRepo.manager.query(`
    SELECT 
      pup.unit_id,
      u.name,
      u.symbol,
      pup.price,
      pup.cost_price,
      pup.barcode,
      pup.is_default,
      COALESCE(puc.multiplier, 1) as conversion
    FROM inventory.product_unit_prices pup
    LEFT JOIN inventory.product_units u 
      ON u.id = pup.unit_id
    LEFT JOIN inventory.product_unit_conversions puc
      ON puc.product_id = pup.product_id 
      AND puc.to_unit_id = pup.unit_id
    WHERE pup.product_id = $1
    ORDER BY pup.is_default DESC
  `, [product.id]);

  let units = unitsRaw.map((u: any) => ({
    unit_id: u.unit_id,
    name: u.name,
    symbol: u.symbol,
    conversion: Number(u.conversion || 1),
    price: Number(u.price || 0),
    cost_price: Number(u.cost_price || 0),
    barcode: u.barcode,
    is_base: u.is_default === true,
  }));

  /* ================= FALLBACK (ANTI KOSONG) ================= */
  if (!units.length && product.base_unit) {
    units = [
      {
        unit_id: product.base_unit.id,
        name: product.base_unit.name,
        symbol: product.base_unit.symbol,
        conversion: 1,
        price: Number(product.price || 0),
        cost_price: Number(product.cost_price || 0),
        barcode: null,
        is_base: true,
      },
    ];
  }

  const supplier = product.supplier_uuid
    ? await this.productsRepo.manager.query(
        `
        SELECT supplier_uuid, name
        FROM companies.suppliers
        WHERE supplier_uuid = $1
        LIMIT 1
        `,
        [product.supplier_uuid]
      )
    : [];

  const brand = product.brand_id
    ? await this.productsRepo.manager.query(
        `
        SELECT id, name
        FROM inventory.brands
        WHERE id = $1
        LIMIT 1
        `,
        [product.brand_id]
      )
    : [];    

  /* ================= FINAL RESPONSE ================= */
  return {
    data: {
      ...product,
      supplier_name: supplier?.[0]?.name || null,
      brand_name: brand?.[0]?.name || null,
      stock: productStock,
      stocks: productStocks,
      unit:
        product.base_unit?.symbol ||
        product.base_unit?.name ||
        "Pcs",

      units,
    },
  };
}
  /* =====================================================
   * VARIANTS
   * ===================================================== */

    async findVariantsByProduct(
      productId: string,
      user: any,
      unit_uuid?: string,
    ) {
      const product = await this.productsRepo.findOne({
        where: [
          ...(user?.tenant_id ? [{ id: productId, tenant_id: user.tenant_id }] : []),
          ...(unit_uuid ? [{ id: productId, unit_uuid }] : []),
        ],
      });

      if (!product) {
        throw new NotFoundException('Product not found');
      }

      const variants = await this.variantsRepo.findByProduct(productId);
      return { data: variants };
    }

  async createVariant(
    productId: string,
    dto: CreateVariantDto,
    user: any,
  ) {

  const name = dto.name || [
    dto.attributes?.warna,
    dto.attributes?.ukuran,
    dto.attributes?.dimensi,
    dto.attributes?.satuan,
  ].filter(Boolean).join(' - ');

    const product = await this.productsRepo.findOne({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    let existingVariant: ProductVariantEntity | null = null;

    if (dto.sku) {
      existingVariant = await this.variantsRepo.findOne({
        where: { product_id: productId, sku: dto.sku },
      });
    }

    if (existingVariant) {
      throw new BadRequestException(`Variant dengan SKU ${dto.sku} sudah ada`);
    }

    const safeSku = dto.sku || `${productId}-${Date.now()}`;
    const variant = this.variantsRepo.create({
      product: product,

      name: name,
      sku: safeSku,
      price: dto.price ?? 0,

      attributes: {
        warna: dto.attributes?.warna || null,
        ukuran: dto.attributes?.ukuran || null,
        dimensi: dto.attributes?.dimensi || null,
        satuan: dto.attributes?.satuan || null,
        barcode: dto.attributes?.barcode || null,
        konversi: dto.attributes?.konversi || 1,
      },
    });

    const saved = await this.variantsRepo.save(variant);

    // 🔥 DELETE DULU (AMAN)
    await this.productsRepo.manager.query(`
      DELETE FROM inventory.product_unit_prices
      WHERE variant_id = $1
    `, [saved.id]);

    // 🔥 INSERT MULTI UNIT
    if (dto.units?.length) {
      const baseUnit = dto.units.find(u => u.is_base) || dto.units[0];

      for (const u of dto.units) {
        await this.productsRepo.manager.query(`
          INSERT INTO inventory.product_unit_prices (
            product_id,
            variant_id,
            unit_id,
            price,
            cost_price,
            barcode,
            is_default,
            unit_uuid
          )
          VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
        `, [
          product.id,
          saved.id,
          u.unit_id,
          u.price || 0,
          u.cost_price || 0,
          u.barcode || null,
          u.is_base === true,
          product.unit_uuid
        ]);

        if (!u.is_base && u.conversion && baseUnit) {
          await this.productsRepo.manager.query(`
            INSERT INTO inventory.product_unit_conversions (
              product_id,
              from_unit_id,
              to_unit_id,
              multiplier
            )
            VALUES ($1,$2,$3,$4)
          `, [
            product.id,
            baseUnit.unit_id,
            u.unit_id,
            u.conversion
          ]);
        }
      }
    }

    // 🔥 STOCK AWAL VARIANT
    if (dto.opening_stock && dto.warehouse_id) {
      await this.productsRepo.manager.query(`
        INSERT INTO inventory.inventory_stocks (
          product_id,
          variant_id,
          warehouse_id,
          qty_on_hand
        )
        VALUES ($1,$2,$3,$4)
      `, [
        product.id,
        saved.id,
        dto.warehouse_id,
        dto.opening_stock
      ]);
    }

    return { data: saved };
  }

  async updateVariant(
    productId: string,
    variantId: string,
    dto: UpdateVariantDto,
    user: any,
  ) {
    const product = await this.productsRepo.findOne({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const variant =
      await this.variantsRepo.findOneByIdAndProduct(
        variantId,
        productId,
      );

    if (!variant) {
      throw new NotFoundException('Variant not found');
    }

    Object.assign(variant, dto);
    const updated = await this.variantsRepo.save(variant);

    await this.productsRepo.manager.query(`
      DELETE FROM inventory.product_unit_prices
      WHERE variant_id = $1
    `, [updated.id]);

    if (dto.units?.length) {
      const baseUnit = dto.units.find(u => u.is_base) || dto.units[0];

      for (const u of dto.units) {
        await this.productsRepo.manager.query(`
          INSERT INTO inventory.product_unit_prices (
            product_id,
            variant_id,
            unit_id,
            price,
            cost_price,
            barcode,
            is_default,
            unit_uuid
          )
          VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
        `, [
          product.id,
          updated.id,
          u.unit_id,
          u.price || 0,
          u.cost_price || 0,
          u.barcode || null,
          u.is_base === true,
          product.unit_uuid
        ]);
      }
    }    
    return { data: updated };
  }

  async bulkUpsertVariants(
    productId: string,
    dto: BulkUpsertVariantDto,
    user: any,
  ) {
    const product = await this.productsRepo.findOne({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const results: ProductVariantEntity[] = [];

    for (const item of dto.variants) {
      if (item.id) {
        const existing =
          await this.variantsRepo.findOneByIdAndProduct(
            item.id,
            productId,
          );

        if (!existing) {
          throw new BadRequestException(
            `Variant with id ${item.id} not found`,
          );
        }

        Object.assign(existing, item);
        results.push(await this.variantsRepo.save(existing));
      } else {
        const variant = this.variantsRepo.create({
          product: product,

          name: item.name,
          sku: item.sku ?? null,
          price: item.price ?? 0,

          attributes: {
            warna: item.attributes?.warna || null,
            ukuran: item.attributes?.ukuran || null,
            dimensi: item.attributes?.dimensi || null,
            satuan: item.attributes?.satuan || null,
            barcode: item.attributes?.barcode || null,
            konversi: item.attributes?.konversi || 1,
          },
        });

        const saved = await this.variantsRepo.save(variant);
        results.push(saved);
      }
    }

    return {
      data: {
        success: true,
        product_id: productId,
        total: results.length,
        variants: results,
      },
    };
  }

  /* ================= AUTO CREATE MASTER ================= */
  async findOrCreateType(
    name: string,
    categoryId: string,
    user: any,
    unit_uuid?: string
  ) {
    if (!name) return null;
    const repo = this.productsRepo.manager.getRepository(ProductTypeEntity);
    const cleanName = name.toString().trim();
    const code = cleanName.toUpperCase().replace(/\s+/g, "_");
    const scope = user.role === "super_admin" ? "system" : "unit";
    const unitUuid =
      scope === "system"
        ? null
        : unit_uuid;
    if (scope === "unit" && !unitUuid) {
      throw new Error("unit_uuid wajib untuk product type");
    }

  /* ================= FIND (PAKAI CODE + CATEGORY) ================= */
  let type = await repo.findOne({
    where: [
      {
        code: code,
        product_category_id: categoryId,
        scope: "system",
      },
      ...(unitUuid
        ? [
            {
              code: code,
              product_category_id: categoryId,
              unit_uuid: unitUuid,
              scope: "unit",
            },
          ]
        : []),
    ] as any,
  });

    /* ================= CREATE ================= */
    if (!type) {
      type = repo.create({
        code: code,
        name: cleanName,
        product_category_id: categoryId,
        scope,
        unit_uuid: unitUuid,
        is_active: true,
      });
      type = await repo.save(type);
    }
    return type;
  }

  /* ================= AUTO CREATE ================= */
  async findOrCreateUnit(name: string, user: any, unit_uuid?: string) {
    if (!name) return null;
    const repo = this.productsRepo.manager.getRepository(ProductUnitEntity);
    const cleanName = name.toString().trim();
    const unitUuid = unit_uuid;
    const scope =
      user.role === "super_admin"
        ? ProductUnitScope.SYSTEM
        : ProductUnitScope.UNIT;

    if (scope === ProductUnitScope.UNIT && !unitUuid) {
      return null;
    }

    let unit = await repo.findOne({
      where: [
        { name: cleanName, scope: ProductUnitScope.SYSTEM },
        ...(unitUuid
          ? [{ name: cleanName, scope: ProductUnitScope.UNIT, unit_uuid: unitUuid }]
          : []),
      ] as any,
    });

    if (!unit) {
      unit = repo.create({
        name: cleanName,
        scope,
        unit_uuid: scope === ProductUnitScope.SYSTEM ? null : unitUuid,
        is_active: true,
      });
      unit = await repo.save(unit);
    }
    if (unit.unit_uuid) {
      await this.productsRepo.manager.query(
        `
        INSERT INTO production.product_unit_configuration (product_unit_id, unit_uuid)
        VALUES ($1, $2)
        ON CONFLICT DO NOTHING
        `,
        [unit.id, unit.unit_uuid]
      );
    }
    return unit;
  }

  async findOrCreateCategory(name: string, user: any, unit_uuid?: string) {
    if (!name) return null;

    if (user?.tenant_id && !user?.unit_uuid && user.role !== "super_admin") {
      throw new BadRequestException("Tenant tidak boleh membuat category");
    }
    const repo = this.productsRepo.manager.getRepository(ProductCategoryEntity);
    const cleanName = name.toString().trim();
    const code = cleanName.toUpperCase().replace(/\s+/g, "_"); // 🔥 FIX
    const unitUuid = unit_uuid;
    const scope = user.role === "super_admin" ? "system" : "unit";
    if (scope === "unit" && !unitUuid) {
      return null;
    }

  /* ================= FIND (FIX UTAMA) ================= */
  let category = await repo.findOne({
    where: [
      { code: code, scope: "system" },
      ...(unitUuid
        ? [{ code: code, unit_uuid: unitUuid, scope: "unit" }]
        : []),
    ] as any,
  });

  /* ================= CREATE ================= */
  if (!category) {
    category = repo.create({
      code: code,
      name: cleanName,
      scope,
      unit_uuid: scope === "system" ? null : unitUuid,
    });

    category = await repo.save(category);
  }

  return category;
}

  async findOrCreateSupplier(name: string, user: any) {
    if (!name) return null;
    const repo = this.productsRepo.manager.getRepository(SupplierEntity);
    const cleanName = name.toString().trim();
    /* ================= FIND (PRIORITY) ================= */
    let supplier = await repo.findOne({
      where: [
        {
          name: cleanName,
          company_id: user?.tenant_id, // 🔥 prioritas tenant
        },
        {
          name: cleanName,
          company_id: null, // 🔥 fallback global
        },
      ],
      order: {
        company_id: "DESC", // 🔥 tenant dulu, baru global
      },
    });
    /* ================= CREATE ================= */
    if (!supplier) {
      supplier = repo.create({
        name: cleanName,
        company_id: null, // 🔥 optional
        type: 'supplier',
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      });
      supplier = await repo.save(supplier);
    }
    return supplier;
  }

async findOrCreateBrand(name: string, user: any, unit_uuid?: string) {
  if (!name) return null;

  const repo = this.productsRepo.manager.getRepository(BrandsEntity);

  const cleanName = name.toString().trim();
  const normalized = cleanName.toLowerCase(); // 🔥 anti duplicate beda casing

  const unitUuid = unit_uuid;

  const scope =
    user.role === "super_admin"
      ? BrandScope.SYSTEM
      : BrandScope.UNIT;

  if (scope === BrandScope.UNIT && !unitUuid) {
    return null; // jangan throw biar import aman
  }

  /* ================= FIND (CASE INSENSITIVE) ================= */
  let brand = await repo
    .createQueryBuilder("b")
    .where("LOWER(b.name) = :name", { name: normalized })
    .andWhere(
      new (require("typeorm").Brackets)((qb: any) => {
        qb.where("b.scope = 'system'")
          .orWhere(
            "b.scope = 'unit' AND b.unit_uuid = :unitUuid",
            { unitUuid }
          );
      })
    )
    .getOne();

  /* ================= CREATE ================= */
  if (!brand) {
    brand = repo.create({
      name: cleanName,
      scope,
      unit_uuid: scope === BrandScope.SYSTEM ? null : unitUuid,
      is_active: true,
    });

    brand = await repo.save(brand);
  }

  /* ================= CONFIG LINK ================= */
  if (brand.unit_uuid) {
    await this.productsRepo.manager.query(
      `
      INSERT INTO production.brand_configuration (brand_id, unit_uuid)
      VALUES ($1, $2)
      ON CONFLICT DO NOTHING
      `,
      [brand.id, brand.unit_uuid]
    );
  }

  return brand;
}

  async findOrCreateWarehouse(code: string, user: any, unit_uuid: string) {
    if (!code) return null;
    const repo = this.productsRepo.manager.getRepository(WarehouseEntity);
    const cleanCode = code.toString().trim();
    let warehouse = await repo.findOne({
      where: { code: cleanCode }
    });
    /* ================= CREATE ================= */    
    if (!warehouse) {
      warehouse = repo.create({
        code: cleanCode,
        name: cleanCode,
        unit_uuid: unit_uuid,
        is_active: true,
      });
      warehouse = await repo.save(warehouse);
    }
    return warehouse;
  }
}