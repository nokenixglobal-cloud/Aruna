//=======================================================================================
// D:\aruna\apps\api\src\modules\assembled-products\services\assembled-products.service.ts
//========================================================================================

import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { AssembledProductsRepository } from '../repositories/assembled-products.repository';
import { CreateAssembledProductDto } from '../dto/create-assembled-product.dto';
import { UpdateAssembledProductDto } from '../dto/update-assembled-product.dto';
import { AssembledProductEntity } from '../entities/assembled-product.entity';

const slugify = (text: string) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

@Injectable()
export class AssembledProductsService {
  constructor(
    private readonly repo: AssembledProductsRepository,
  ) {}

  async findEntityById(id: string, tenantId: string) {
    return this.repo.findOne({
      where: {
        id,
        tenant_id: tenantId,
      },
    });
  }  
  /* ================= FIND ALL ================= */
  async findAll(query: any, user: any) {
    if (!user?.tenant_id) {
      return {
        data: [],
        meta: { total: 0 },
      };
    }

    const items = await this.repo.findAllByTenant(
      user.tenant_id,
      {
        is_active: query.is_active,
        is_published: query.is_published,
        product_type_id: query.product_type_id,
        category_id: query.category_id,
        search: query.search,
        unit_uuid: query.unit_uuid,
      },
    );
    const map = new Map<string, any>();
    items.forEach((row: any) => {
      const id = row.ap_id;
      if (!map.has(id)) {
        map.set(id, {
          id: row.ap_id,
          name: row.ap_name,
          is_active: row.ap_is_active,
          is_published: row.ap_is_published,
          image_url: row.ap_image_url,

          sku: row.ap_sku,
          barcode: row.ap_barcode,
          unit_uuid: row.ap_unit_uuid,

          product_category_id: row.ap_product_category_id,
          product_type_id: row.ap_product_type_id,

          product_unit_id: row.ap_product_unit_id,
          pricing_unit_id: row.ap_pricing_unit_id,

          short_description: row.ap_short_description,
          description: row.ap_description,

          unit_name: row.unit_name,
          pricing_unit_name: row.pricing_unit_name,

          materials: [],
          costing: null,
        });

      }
      const item = map.get(id);

      if (row.materials_id) {
        item.materials.push({
          id: row.materials_id,
          product_id: row.materials_product_id,
          variant_id: row.materials_variant_id,
          name: row.materials_name,
          quantity: Number(row.materials_coefficient || 0),
          cost_per_unit: Number(row.materials_unit_price || 0),
          unit_name: row.materials_unit_name,
        });
      }

      // 🔥 COSTING
      if (row.costing_id) {
        item.costing = {
          total_cost: Number(row.costing_total_cost || 0),
          margin_percent: Number(row.costing_margin_percent || 0),
          estimated_price: Number(row.costing_estimated_price || 0),

          overhead_cost: Number(row.costing_overhead_cost || 0),
          labor_cost: Number(row.costing_labor_cost || 0),
          profit_cost: Number(row.costing_profit_cost || 0),
        };
      }
    });

    const data = Array.from(map.values()).map((p: any) => {
      const materialSubtotal = p.materials.reduce(
        (sum: number, m: any) =>
          sum + m.quantity * m.cost_per_unit,
        0,
      );

      // 🔥 RULE FINAL
      const calculation_type = String(
        p.pricing_unit_name ||
        p.unit_name ||
        "unit"
      )
        .trim()
        .toLowerCase();

      return {
        ...p,
        component_count: p.materials.length,
        cost_estimate:
          p.costing?.estimated_price ?? materialSubtotal,
        calculation_type,
      };
    });

    return {
      data,
      meta: { total: data.length },
    };
  }

/* ================= PUBLIC LIST (FINAL PUBLIC READY) ================= */
async findPublic() {
  const rows = await this.repo.manager.query(`
    SELECT
      ap.id,
      ap.name,
      ap.slug,
      ap.sku,
      ap.barcode,

      ap.short_description,
      ap.description,

      ap.image_url,
      ap.gallery,
      ap.video_url,

      ap.is_active,
      ap.is_published,

      ap.created_at,
      ap.updated_at,

      ap.unit_uuid,
      cu.unit_name AS company_unit_name,

      pu.name  AS unit_name,
      pu.symbol AS unit_symbol,

      ppu.name  AS pricing_unit_name,
      ppu.symbol AS pricing_unit_symbol

    FROM inventory.products_assembled ap
    LEFT JOIN companies.company_units cu
      ON cu.unit_uuid = ap.unit_uuid    

    LEFT JOIN inventory.product_units pu
      ON pu.id = ap.product_unit_id

    LEFT JOIN inventory.product_units ppu
      ON ppu.id = ap.pricing_unit_id

    WHERE ap.is_active = true
      AND ap.is_published = true
      AND ap.deleted_at IS NULL

    ORDER BY ap.created_at DESC
  `);

  const data: any[] = [];

  for (const row of rows) {
    /* ==========================================
     * MATERIALS
     * ========================================== */
    const materialsRaw = await this.repo.manager.query(
      `
      SELECT
        c.id,
        c.product_id,
        c.variant_id,
        c.name,
        c.quantity,
        c.cost_per_unit,
        c.unit_name
      FROM inventory.product_assembled_components c
      WHERE c.assembled_product_id = $1
      ORDER BY c.created_at ASC
      `,
      [row.id],
    );

    const materials = materialsRaw.map((m: any) => ({
      id: m.id,
      product_id: m.product_id,
      variant_id: m.variant_id,
      name: m.name,
      quantity: Number(m.quantity || 0),
      cost_per_unit: Number(m.cost_per_unit || 0),
      unit_name: m.unit_name || 'unit',
    }));

    /* ==========================================
     * COSTING
     * ========================================== */
    const costingRows = await this.repo.manager.query(
      `
      SELECT
        total_cost,
        margin_percent,
        estimated_price,
        overhead_cost,
        labor_cost,
        profit_cost
      FROM inventory.product_assembled_cost_snapshots
      WHERE assembled_product_id = $1
      ORDER BY created_at DESC
      LIMIT 1
      `,
      [row.id],
    );

    const costing = costingRows?.length
      ? {
          total_cost: Number(costingRows[0].total_cost || 0),
          margin_percent: Number(costingRows[0].margin_percent || 0),
          estimated_price: Number(costingRows[0].estimated_price || 0),
          overhead_cost: Number(costingRows[0].overhead_cost || 0),
          labor_cost: Number(costingRows[0].labor_cost || 0),
          profit_cost: Number(costingRows[0].profit_cost || 0),
        }
      : null;

    /* ==========================================
     * FALLBACK COST
     * ========================================== */
    const materialSubtotal = materials.reduce(
      (sum: number, m: any) =>
        sum + (m.quantity * m.cost_per_unit),
      0,
    );

    const price =
      costing?.estimated_price ??
      materialSubtotal ??
      0;

    /* ==========================================
     * CALCULATION TYPE
     * ========================================== */
    const unitText = (
      row.pricing_unit_symbol ||
      row.pricing_unit_name ||
      row.unit_symbol ||
      row.unit_name ||
      ''
    ).toLowerCase();

    let calculation_type = 'unit';

    if (unitText.includes('m2') || unitText.includes('cm2')) {
      calculation_type = 'm2';
    } else if (
      unitText.includes('m3') ||
      unitText.includes('cm3')
    ) {
      calculation_type = 'm3';
    } else if (
      unitText.includes('m1') ||
      unitText.includes('cm1')
    ) {
      calculation_type = 'm1';
    }

    /* ==========================================
     * FINAL RESPONSE
     * ========================================== */
    data.push({
      id: row.id,
      name: row.name,
      slug: row.slug,
      sku: row.sku,
      barcode: row.barcode,

      short_description:
        row.short_description ||
        row.description?.substring(0, 140) ||
        null,

      description: row.description,

      image_url: row.image_url,
      gallery: row.gallery || [],
      video_url: row.video_url,

      unit_uuid: row.unit_uuid,

      company_unit_name: row.company_unit_name,
      tenant_slug: row.company_unit_slug,

      unit:
        row.pricing_unit_symbol ||
        row.pricing_unit_name ||
        row.unit_symbol ||
        row.unit_name ||
        'Unit',

      unit_name: row.unit_name,
      pricing_unit_name: row.pricing_unit_name,

      price: Number(price),
      final_price: Number(price),

      component_count: materials.length,
      materials,

      costing,

      calculation_type,

      is_active: row.is_active,
      is_published: row.is_published,

      created_at: row.created_at,
      updated_at: row.updated_at,
    });
  }
  
  return {
    data,
    meta: {
      total: data.length,
    },
  };
}
  
  /* ================= FIND ONE ================= */
async findOne(id: string, user: any, unit_uuid: string) {
  const product = await this.repo.findByIdAndTenant(
    id,
    user.tenant_id,
  );

  if (!product) {
    throw new NotFoundException(
      'Assembled product not found',
    );
  }

  if (
    unit_uuid &&
    product.unit_uuid &&
    String(product.unit_uuid) !== String(unit_uuid)
  ) {
    throw new NotFoundException(
      'Produk tidak ditemukan',
    );
  }

  const unitRows = await this.repo.manager.query(
    `
    SELECT
      pu.name AS unit_name,
      ppu.name AS pricing_unit_name
    FROM inventory.products_assembled ap
    LEFT JOIN inventory.product_units pu
      ON pu.id = ap.product_unit_id
    LEFT JOIN inventory.product_units ppu
      ON ppu.id = ap.pricing_unit_id
    WHERE ap.id = $1
    LIMIT 1
    `,
    [id],
  );

  const unitInfo = unitRows?.[0] || {};

  const materialsRaw = await this.repo.manager.query(
    `
    SELECT
      c.id,
      c.product_id,
      c.variant_id,
      c.name,
      c.quantity,
      c.cost_per_unit,
      c.unit_name
    FROM inventory.product_assembled_components c
    WHERE c.assembled_product_id = $1
    ORDER BY c.created_at ASC
    `,
    [id],
  );

  const materials = materialsRaw.map((m: any) => ({
    ...m,
    quantity: Number(m.quantity || 0),
    cost_per_unit: Number(m.cost_per_unit || 0),
    unit_name: m.unit_name || null,
  }));

  const costingRows = await this.repo.manager.query(
    `
    SELECT
      total_cost,
      margin_percent,
      estimated_price,
      overhead_cost,
      labor_cost,
      profit_cost
    FROM inventory.product_assembled_cost_snapshots
    WHERE assembled_product_id = $1
    ORDER BY created_at DESC
    LIMIT 1
    `,
    [id],
  );

  const costing = costingRows?.length
    ? {
        total_cost: Number(costingRows[0].total_cost || 0),
        margin_percent: Number(costingRows[0].margin_percent || 0),
        estimated_price: Number(costingRows[0].estimated_price || 0),
        overhead_cost: Number(costingRows[0].overhead_cost || 0),
        labor_cost: Number(costingRows[0].labor_cost || 0),
        profit_cost: Number(costingRows[0].profit_cost || 0),
      }
    : null;

  const materialSubtotal = materials.reduce(
    (sum: number, m: any) =>
      sum + (m.quantity || 0) * (m.cost_per_unit || 0),
    0,
  );

  const calculation_type = String(
    unitInfo.pricing_unit_name || 'unit'
  )
    .trim()
    .toLowerCase();

  return {
    data: {
      ...product,
      unit_name:
        unitInfo.unit_name || null,

      pricing_unit_name:
        unitInfo.pricing_unit_name || null,
      product_category_id:
        product.product_category_id,
      product_type_id:
        product.product_type_id,
      product_unit_id:
        product.product_unit_id,
      pricing_unit_id:
        product.pricing_unit_id,
      unit_uuid:
        product.unit_uuid,
      component_count:
        materials.length,
      cost_estimate:
        costing?.estimated_price ??
        materialSubtotal,
      calculation_type,

      materials,
      costing,
    },
  };
}
  /* ================= CREATE (FIXED TOTAL) ================= */
  async create(
    dto: CreateAssembledProductDto,
    user: any,
  ): Promise<AssembledProductEntity> {

    // 1️⃣ SAVE PRODUCT
    const entity = this.repo.create({
      name: dto.name,
      slug: dto.slug,
      product_type_id: dto.product_type_id,
      product_category_id: dto.product_category_id ?? null,
      sku: dto.sku ?? null,
      barcode: dto.barcode ?? null,
      product_unit_id: dto.product_unit_id,
      pricing_unit_id: dto.pricing_unit_id ?? null,
      unit_uuid: dto.unit_uuid ?? undefined,
      tenant_id: user.tenant_id,
      short_description: dto.short_description ?? null,
      description: dto.description ?? null,
    });

    const saved = await this.repo.save(entity);

    // 2️⃣ INSERT MATERIALS
    if (dto.materials?.length) {

      const materialsWithName = await Promise.all(
        dto.materials.map(async (m) => {

          if (!m.product_id) {
            throw new Error('product_id kosong di materials');
          }

          const rows = await this.repo.manager.query(
            `
            SELECT 
              p.name as product_name,
              v.name as variant_name
            FROM inventory.products p
            LEFT JOIN inventory.product_variants v 
              ON v.id = $1 AND v.product_id = p.id
            WHERE p.id = $2
            LIMIT 1
            `,
            [m.variant_id, m.product_id],
          );

          const row = rows?.[0];

          // 🔥 BUILD NAME (SOURCE OF TRUTH)
          let baseName =
            row?.product_name
              ? (row.variant_name
                  ? `${row.product_name} ${row.variant_name}`
                  : row.product_name)
              : null;

          // 🔥 FINAL SAFE NAME (ANTI NULL 100%)
          const safeName =
            baseName && String(baseName).trim() !== ''
              ? String(baseName).trim()
              : `material-${String(m.product_id || '').slice(0, 6) || Date.now()}`;

          return {
            assembled_product_id: saved.id,
            product_id: m.product_id,
            variant_id: m.variant_id,

            // ✅ PASTI TIDAK NULL
            name: safeName,

            quantity: Number(m.quantity) || 0,
            cost_per_unit: Number(m.cost_per_unit) || 0,

            tenant_id: user.tenant_id,
            unit_uuid: m.unit_uuid ?? null,
            unit_name: m.unit_name ?? null,
          };
        }),
      );

      // 🔒 HARD GUARD (DOUBLE SAFETY)
      materialsWithName.forEach((m) => {
        if (!m.name || m.name.trim() === '') {
          throw new Error('Masih ada material name kosong (FINAL GUARD)');
        }
      });

      // 🔥 INSERT (AMAN)
      for (const m of materialsWithName) {
        await this.repo.manager.query(
          `
          INSERT INTO inventory.product_assembled_components
          (
            assembled_product_id,
            product_id,
            variant_id,
            name,
            quantity,
            cost_per_unit,
            coefficient,
            unit_price,
            tenant_id,
            unit_uuid,
            unit_name 
          )
          VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
          `,
          [
            m.assembled_product_id,
            m.product_id,
            m.variant_id,
            m.name,
            m.quantity,
            m.cost_per_unit,
            m.quantity,        
            m.cost_per_unit,  
            m.tenant_id,
            m.unit_uuid,
            m.unit_name, 
          ],
        );
      }
    }

    // 🔥 VALIDASI UNIT PRODUK
    if (dto.unit_uuid) {
      const unitCheck = await this.repo.manager.query(
        `SELECT unit_uuid FROM companies.company_units WHERE unit_uuid = $1`,
        [dto.unit_uuid],
      );

      if (!unitCheck.length) {
        throw new Error('unit_uuid produk tidak valid');
      }
    }    
    
    // 3️⃣ INSERT COSTING
    if (dto.costing) {
    await this.repo.manager.query(
      `
      INSERT INTO inventory.product_assembled_cost_snapshots
      (
        assembled_product_id,
        total_cost,
        margin_percent,
        estimated_price,
        overhead_cost,
        labor_cost,
        profit_cost,
        tenant_id,
        unit_uuid
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
      `,
      [
        saved.id,

        Number(dto.costing.total_cost || 0),
        Number(dto.costing.margin_percent || 0),
        Number(dto.costing.estimated_price || 0),

        Number(dto.costing.overhead_value || 0),
        Number(dto.costing.labor_value || 0),
        Number(dto.costing.profit_value || 0),

        user.tenant_id,
        dto.unit_uuid ?? null,
      ]
    );
    }
    return saved;
  }


  /* ================= UPDATE (FIXED TOTAL) ================= */
  async update(
    id: string,
    dto: UpdateAssembledProductDto,
    user: any,
    unit_uuid: string,
  ): Promise<AssembledProductEntity> {

    const existing = await this.repo.findOne({
      where: {
        id,
        tenant_id: user.tenant_id,
      },
    });

    if (!existing) {
      throw new NotFoundException(
        'Produk rakitan tidak ditemukan',
      );
    }

    if (
      unit_uuid &&
      existing.unit_uuid &&
      String(existing.unit_uuid) !== String(unit_uuid)
    ) {
      throw new NotFoundException(
        'Produk tidak ditemukan',
      );
    }    

    if (!existing) {
      throw new NotFoundException(
        'Produk rakitan tidak ditemukan',
      );
    }

    // 2️⃣ UPDATE PRODUCT
    await this.repo.update(id, {
      name: dto.name ?? existing.name,

      slug:
        dto.slug ??
        slugify(dto.name ?? existing.name),    

      product_type_id:
        dto.product_type_id ??
        existing.product_type_id,

      product_category_id:
        dto.product_category_id ??
        existing.product_category_id,

      sku: dto.sku ?? existing.sku,
      barcode:
        dto.barcode ?? existing.barcode,

      product_unit_id:
        dto.product_unit_id ??
        existing.product_unit_id,

      pricing_unit_id:
        dto.pricing_unit_id ??
        existing.pricing_unit_id,

      unit_uuid:
        dto.unit_uuid ??
        existing.unit_uuid,

      short_description:
        dto.short_description ??
        existing.short_description,

      description:
        dto.description ??
        existing.description,
    });

    // 3️⃣ UPDATE MATERIALS
    if (dto.materials) {
      await this.repo.manager.query(
        `
        DELETE FROM inventory.product_assembled_components
        WHERE assembled_product_id = $1
        `,
        [id],
      );

      const materialsWithName =
        await Promise.all(
          dto.materials.map(async (m) => {
            if (!m.product_id) {
              throw new Error(
                'product_id kosong di materials',
              );
            }

            const rows =
              await this.repo.manager.query(
                `
                SELECT
                  p.name as product_name,
                  v.name as variant_name
                FROM inventory.products p
                LEFT JOIN inventory.product_variants v
                  ON v.id = $1
                AND v.product_id = p.id
                WHERE p.id = $2
                LIMIT 1
                `,
                [
                  m.variant_id,
                  m.product_id,
                ],
              );

            const row = rows?.[0];

            let baseName =
              row?.product_name
                ? row.variant_name
                  ? `${row.product_name} ${row.variant_name}`
                  : row.product_name
                : null;

            const safeName =
              baseName &&
              String(baseName).trim() !== ''
                ? String(
                    baseName
                  ).trim()
                : `material-${String(
                    m.product_id || '',
                  ).slice(0, 6)}`;

            return {
              assembled_product_id: id,
              product_id: m.product_id,
              variant_id: m.variant_id,
              name: safeName,

              quantity:
                Number(
                  m.quantity,
                ) || 0,

              cost_per_unit:
                Number(
                  m.cost_per_unit,
                ) || 0,

              tenant_id:
                user.tenant_id,

              unit_uuid:
                m.unit_uuid ??
                null,

              unit_name:
                m.unit_name ??
                null,
            };
          }),
        );

      for (const m of materialsWithName) {
        await this.repo.manager.query(
          `
          INSERT INTO inventory.product_assembled_components
          (
            assembled_product_id,
            product_id,
            variant_id,
            name,
            quantity,
            cost_per_unit,
            coefficient,
            unit_price,
            tenant_id,
            unit_uuid,
            unit_name
          )
          VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
          `,
          [
            m.assembled_product_id,
            m.product_id,
            m.variant_id,
            m.name,
            m.quantity,
            m.cost_per_unit,
            m.quantity,
            m.cost_per_unit,
            m.tenant_id,
            m.unit_uuid,
            m.unit_name,
          ],
        );
      }
    }

    // 4️⃣ UPDATE COSTING
    if (dto.costing) {
      await this.repo.manager.query(
        `
        DELETE FROM inventory.product_assembled_cost_snapshots
        WHERE assembled_product_id = $1
        `,
        [id],
      );

      await this.repo.manager.query(
        `
        INSERT INTO inventory.product_assembled_cost_snapshots
        (
          assembled_product_id,
          total_cost,
          margin_percent,
          estimated_price,
          overhead_cost,
          labor_cost,
          profit_cost,
          tenant_id,
          unit_uuid
        )
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
        `,
        [
          id,
          Number(
            dto.costing.total_cost || 0,
          ),
          Number(
            dto.costing.margin_percent ||
              0,
          ),
          Number(
            dto.costing
              .estimated_price || 0,
          ),
          Number(
            dto.costing
              .overhead_value || 0,
          ),
          Number(
            dto.costing.labor_value ||
              0,
          ),
          Number(
            dto.costing.profit_value ||
              0,
          ),
          user.tenant_id,
          dto.unit_uuid ??
            existing.unit_uuid ??
            null,
        ],
      );
    }

    // 5️⃣ RETURN DATA BARU
    const updated = await this.repo.findOne({
      where: {
        id,
        tenant_id: user.tenant_id,
      },
    });

    if (!updated) {
      throw new NotFoundException(
        'Produk rakitan tidak ditemukan',
      );
    }

    return updated;
  }

  
    /* ================= SOFT DELETE ================= */
    async softDelete(id: string, user: any, unit_uuid: string) {
      const product = await this.repo.findByIdAndTenant(
        id,
        user.tenant_id,
      );

      if (!product) {
        throw new NotFoundException(
          'Assembled product not found',
        );
      }

      if (product.unit_uuid !== unit_uuid) {
        throw new NotFoundException(
          'Produk tidak ditemukan'
        );
      }

      product.deleted_at = new Date();
      product.is_active = false;

      return await this.repo.save(product);
    }

  /* ================= HARD DELETE ================= */
  async hardDelete(id: string, user: any, unit_uuid: string) {
    const product = await this.repo.findByIdAndTenant(
      id,
      user.tenant_id,
    );

    if (!product) {
      throw new NotFoundException(
        'Assembled product not found',
      );
    }

    if (product.unit_uuid !== unit_uuid) {
      throw new NotFoundException(
        'Produk tidak ditemukan'
      );
    }
    await this.repo.remove(product);

    return {
      success: true,
    };
  }

  /* ================= ACTIVATE ================= */
  async activate(id: string, user: any, unit_uuid: string) {
    const product = await this.repo.findByIdAndTenant(
      id,
      user.tenant_id,
    );

    if (!product) {
      throw new NotFoundException(
        'Assembled product not found',
      );
    }
    if (product.unit_uuid !== unit_uuid) {
      throw new NotFoundException(
        'Produk tidak ditemukan'
      );
    }
    product.is_active = true;
    return await this.repo.save(product);
  }

  /* ================= DEACTIVATE ================= */
  async deactivate(id: string, user: any, unit_uuid: string) {
    const product = await this.repo.findByIdAndTenant(
      id,
      user.tenant_id,
    );

    if (!product) {
      throw new NotFoundException(
        'Assembled product not found',
      );
    }
    if (product.unit_uuid !== unit_uuid) {
      throw new NotFoundException(
        'Produk tidak ditemukan'
      );
    }
    product.is_active = false;
    return await this.repo.save(product);
  }

  /* ================= PUBLISH ================= */
  async publish(id: string, user: any, unit_uuid: string) {
    const product = await this.repo.findByIdAndTenant(
      id,
      user.tenant_id,
    );

    if (!product) {
      throw new NotFoundException(
        'Assembled product not found',
      );
    }
    if (product.unit_uuid !== unit_uuid) {
      throw new NotFoundException(
        'Produk tidak ditemukan'
      );
    }
    product.is_published = true;
    return await this.repo.save(product);
  }

  /* ================= UNPUBLISH ================= */
  async unpublish(id: string, user: any, unit_uuid: string) {
    const product = await this.repo.findByIdAndTenant(
      id,
      user.tenant_id,
    );

    if (!product) {
      throw new NotFoundException(
        'Assembled product not found',
      );
    }
    if (product.unit_uuid !== unit_uuid) {
      throw new NotFoundException(
        'Produk tidak ditemukan'
      );
    }
    product.is_published = false;
    return await this.repo.save(product);
  }

  async toggleActive(id: string, user: any, unit_uuid: string) {
    const product = await this.repo.findByIdAndTenant(id, user.tenant_id);
    if (!product) {
      throw new NotFoundException('Assembled product not found');
    }
    if (product.unit_uuid !== unit_uuid) {
      throw new NotFoundException('Produk tidak ditemukan');
    }
    product.is_active = !product.is_active;
    return await this.repo.save(product);
  }
}