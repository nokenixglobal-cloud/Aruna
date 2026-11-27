//=======================================================================================
// apps\api\src\modules\assembled-products\services\assembled-products.service.ts
//========================================================================================

import {
  Injectable,
  BadRequestException,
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
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

type ProductScope = {
  tenant_id: string | null;
  unit_uuid: string | null;
};

function getCalculationTypeFromUnit(value: unknown): string {
  const unit = String(value ?? "")
    .toLowerCase()
    .replace(/¹/g, "1")
    .replace(/²/g, "2")
    .replace(/³/g, "3")
    .replace(/[\s._-]/g, "");

  const aliases: Record<string, string> = {
    m: "m", m1: "m", meter: "m", meters: "m", metre: "m", metres: "m", meter1: "m", metre1: "m",
    cm: "cm", cm1: "cm", centimeter: "cm", centimeters: "cm", centimetre: "cm", centimetres: "cm", centimeter1: "cm", centimetre1: "cm",
    mm: "mm", mm1: "mm", millimeter: "mm", millimeters: "mm", millimetre: "mm", millimetres: "mm", millimeter1: "mm", millimetre1: "mm",
    m2: "m2", "m^2": "m2", sqm: "m2", meter2: "m2", meters2: "m2", metre2: "m2", metres2: "m2", meterpersegi: "m2", metrepersegi: "m2", meterkuadrat: "m2", metrekuadrat: "m2",
    cm2: "cm2", "cm^2": "cm2", sqcm: "cm2", centimeter2: "cm2", centimeters2: "cm2", centimetre2: "cm2", centimetres2: "cm2", centimeterpersegi: "cm2", centimetrepersegi: "cm2", centimeterkuadrat: "cm2", centimetrekuadrat: "cm2",
    mm2: "mm2", "mm^2": "mm2", sqmm: "mm2", millimeter2: "mm2", millimeters2: "mm2", millimetre2: "mm2", millimetres2: "mm2", millimeterpersegi: "mm2", millimetrepersegi: "mm2", millimeterkuadrat: "mm2", millimetrekuadrat: "mm2",
    m3: "m3", "m^3": "m3", cbm: "m3", cum: "m3", meter3: "m3", meters3: "m3", metre3: "m3", metres3: "m3", meterkubik: "m3", metrekubik: "m3",
    cm3: "cm3", "cm^3": "cm3", cc: "cm3", centimeter3: "cm3", centimeters3: "cm3", centimetre3: "cm3", centimetres3: "cm3", centimeterkubik: "cm3", centimetrekubik: "cm3",
    mm3: "mm3", "mm^3": "mm3", millimeter3: "mm3", millimeters3: "mm3", millimetre3: "mm3", millimetres3: "mm3", millimeterkubik: "mm3", millimetrekubik: "mm3",
    pcs: "pcs", pc: "pcs", piece: "pcs", pieces: "pcs", buah: "pcs", unit: "unit", units: "unit", custom: "custom",
  };

  return aliases[unit] ?? "unit";
}

@Injectable()
export class AssembledProductsService {
  constructor(
    private readonly repo: AssembledProductsRepository,
  ) {}

  private async getTotalWeights(
    assembledProductIds: string[],
  ): Promise<Map<string, { weight: number; complete: boolean }>> {
    if (!assembledProductIds.length) {
      return new Map<string, { weight: number; complete: boolean }>();
    }

    const rows = await this.repo.manager.query(
      `
      SELECT
        c.assembled_product_id,
        COALESCE(SUM(
          c.quantity * COALESCE(p.weight, 0) * COALESCE(unit_conversion.multiplier, 1)
        ), 0) AS total_weight_kg,
        COUNT(*) FILTER (WHERE p.weight IS NULL OR p.weight <= 0) AS missing_weight_count
      FROM inventory.product_assembled_components c
      JOIN inventory.products_assembled ap
        ON ap.id = c.assembled_product_id
       AND c.tenant_id IS NOT DISTINCT FROM ap.tenant_id
       AND c.unit_uuid IS NOT DISTINCT FROM ap.unit_uuid
      JOIN inventory.products p
        ON p.id = c.product_id
       AND p.tenant_id IS NOT DISTINCT FROM ap.tenant_id
       AND p.unit_uuid IS NOT DISTINCT FROM ap.unit_uuid
      LEFT JOIN LATERAL (
        SELECT COALESCE(puc.multiplier, 1) AS multiplier
        FROM inventory.product_unit_prices pup
        JOIN inventory.product_units_configuration u
          ON u.id = pup.unit_id
        LEFT JOIN inventory.product_unit_conversions puc
          ON puc.product_id = pup.product_id
         AND puc.to_unit_id = pup.unit_id
         AND puc.is_active = true
        WHERE pup.product_id = c.product_id
          AND pup.variant_id IS NOT DISTINCT FROM c.variant_id
          AND (
            LOWER(TRIM(u.name)) = LOWER(TRIM(c.unit_name))
            OR LOWER(TRIM(COALESCE(u.symbol, ''))) = LOWER(TRIM(c.unit_name))
          )
        ORDER BY (LOWER(TRIM(u.name)) = LOWER(TRIM(c.unit_name))) DESC
        LIMIT 1
      ) unit_conversion ON true
      WHERE c.assembled_product_id = ANY($1::uuid[])
      GROUP BY c.assembled_product_id
      `,
      [assembledProductIds],
    );

    return new Map<string, { weight: number; complete: boolean }>(
      rows.map((row: any): [string, { weight: number; complete: boolean }] => [
        row.assembled_product_id,
        {
          weight: Number(row.total_weight_kg || 0),
          complete: Number(row.missing_weight_count || 0) === 0,
        },
      ]),
    );
  }

  private async validateBrandScope(
    brandId: string | null | undefined,
    scope: ProductScope,
  ) {
    if (!brandId) return;

    const rows = await this.repo.manager.query(
      `
      SELECT id
      FROM inventory.brand_configuration
      WHERE id = $1::uuid
        AND tenant_id IS NOT DISTINCT FROM $2::uuid
        AND unit_uuid IS NOT DISTINCT FROM $3::uuid
        AND is_active = true
      LIMIT 1
      `,
      [brandId, scope.tenant_id, scope.unit_uuid],
    );

    if (!rows.length) {
      throw new BadRequestException('Brand tidak valid untuk tenant atau unit usaha ini');
    }
  }

  /* =====================================================
   * SCOPE HELPER
   *
   * TENANT:
   *   tenant_id NOT NULL
   *   unit_uuid  NULL
   *
   * UNIT:
   *   tenant_id NULL
   *   unit_uuid NOT NULL
   * ===================================================== */

  private resolveScope(
    tenant_id?: string | null,
    unit_uuid?: string | null,
  ): ProductScope {
    const tenantId =
      tenant_id?.trim() || null;

    const unitUuid =
      unit_uuid?.trim() || null;

    const hasTenant = !!tenantId;
    const hasUnit = !!unitUuid;

    if (
      (hasTenant && hasUnit) ||
      (!hasTenant && !hasUnit)
    ) {
      throw new BadRequestException(
        'tenant_id atau unit_uuid wajib diisi, hanya salah satu',
      );
    }

    return {
      tenant_id: tenantId,
      unit_uuid: unitUuid,
    };
  }

  /* =====================================================
   * FIND ENTITY BY ID
   *
   * TENANT ONLY
   * ===================================================== */

  async findEntityById(
    id: string,
    tenantId: string,
  ) {
    return this.repo.findByIdAndScope(
      id,
      tenantId,
      null,
    );
  }

  /* =====================================================
   * FIND ALL
   * ===================================================== */

  async findAll(
    query: any,
    user: any,
  ) {
    const scope =
      this.resolveScope(
        query?.tenant_id,
        query?.unit_uuid,
      );

    const items =
      await this.repo.findAllByScope({
        tenantId:
          scope.tenant_id,

        unitUuid:
          scope.unit_uuid,

        is_active:
          query?.is_active,

        is_published:
          query?.is_published,

        product_type_id:
          query?.product_type_id,

        category_id:
          query?.category_id,

        search:
          query?.search,
      });

    const map =
      new Map<string, any>();

    items.forEach(
      (row: any) => {
        const id =
          row.ap_id;

        if (!map.has(id)) {
          map.set(id, {
            id:
              row.ap_id,

            name:
              row.ap_name,

            slug:
              row.ap_slug,

            is_active:
              row.ap_is_active,

            is_published:
              row.ap_is_published,

            image_url:
              row.ap_image_url,

            sku:
              row.ap_sku,

            barcode:
              row.ap_barcode,

            tenant_id:
              row.ap_tenant_id ??
              null,

            unit_uuid:
              row.ap_unit_uuid ??
              null,

            product_category_id:
              row.ap_product_category_id,

            product_type_id:
              row.ap_product_type_id,

            product_unit_id:
              row.ap_product_unit_id,

            pricing_unit_id:
              row.ap_pricing_unit_id,

            production_type:
              row.ap_production_type,

            short_description:
              row.ap_short_description,

            description:
              row.ap_description,

            unit_name:
              row.product_unit_name ??
              row.unit_name ??
              null,

            unit_symbol:
              row.product_unit_symbol ??
              null,

            pricing_unit_name:
              row.pricing_unit_name ??
              null,

            pricing_unit_symbol:
              row.pricing_unit_symbol ??
              null,
            unit:
              row.pricing_unit_symbol ||
              row.pricing_unit_name ||
              row.product_unit_symbol ||
              row.product_unit_name ||
              null,
            materials: [],

            costing: null,
          });
        }

        const item =
          map.get(id);

        if (row.materials_id) {
          item.materials.push({
            id:
              row.materials_id,

            product_id:
              row.materials_product_id,

            variant_id:
              row.materials_variant_id,

            name:
              row.materials_name,

            quantity:
              Number(
                row.materials_coefficient ||
                  0,
              ),

            cost_per_unit:
              Number(
                row.materials_unit_price ||
                  0,
              ),

            unit_name:
              row.materials_unit_name,
          });
        }

        if (row.costing_id) {
          item.costing = {
            total_cost:
              Number(
                row.costing_total_cost ||
                  0,
              ),

            margin_percent:
              Number(
                row.costing_margin_percent ||
                  0,
              ),

            estimated_price:
              Number(
                row.costing_estimated_price ||
                  0,
              ),

            overhead_cost:
              Number(
                row.costing_overhead_cost ||
                  0,
              ),

            labor_cost:
              Number(
                row.costing_labor_cost ||
                  0,
              ),

            profit_cost:
              Number(
                row.costing_profit_cost ||
                  0,
              ),
          };
        }
      },
    );

    const data =
      Array.from(
        map.values(),
      ).map(
        (p: any) => {
          const materialSubtotal =
            p.materials.reduce(
              (
                sum: number,
                m: any,
              ) =>
                sum +
                m.quantity *
                  m.cost_per_unit,
              0,
            );

          const calculation_type =
            String(
              p.pricing_unit_name ||
                p.unit_name ||
                'unit',
            )
              .trim()
              .toLowerCase();

          return {
            ...p,

            component_count:
              p.materials.length,

            cost_estimate:
              p.costing
                ?.estimated_price ??
              materialSubtotal,

            calculation_type,
          };
        },
      );

    const totalWeights = await this.getTotalWeights(data.map((item: any) => item.id));
    for (const item of data) {
      item.total_weight_kg = totalWeights.get(item.id)?.weight ?? 0;
      item.weight_complete = totalWeights.get(item.id)?.complete ?? false;
    }

    return {
      data,

      meta: {
        total:
          data.length,
      },
    };
  }

  /* =====================================================
   * PUBLIC LIST
   * ===================================================== */

  async findPublic() {
    const rows =
      await this.repo.manager.query(`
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

          ap.tenant_id,
          ap.unit_uuid,
          ap.brand_id,
          bc.name AS brand_name,

          cu.unit_name AS company_unit_name,
          cu.tagline AS company_unit_tagline,
          t.tagline AS tenant_tagline,
          COALESCE(cu.provinsi_id, t.provinsi_id) AS seller_province_id,
          COALESCE(cu.kabupaten_id, t.kabupaten_id) AS seller_city_id,
          cu.shipping_postal_code AS unit_postal_code,
          wpu.name AS unit_province_name,
          wku.name AS unit_city_name,
          t.nama AS tenant_name,
          t.shipping_postal_code AS tenant_postal_code,
          wpt.name AS tenant_province_name,
          wkt.name AS tenant_city_name,

          pu.name AS unit_name,
          pu.symbol AS unit_symbol,

          ppu.name AS pricing_unit_name,
          ppu.symbol AS pricing_unit_symbol

        FROM inventory.products_assembled ap

        LEFT JOIN companies.company_units cu
          ON cu.unit_uuid = ap.unit_uuid

        LEFT JOIN core.tenants t
          ON t.id = ap.tenant_id

        LEFT JOIN wilayah.provinsi wpu
          ON wpu.id = cu.provinsi_id

        LEFT JOIN wilayah.kabupaten wku
          ON wku.id = cu.kabupaten_id

        LEFT JOIN wilayah.provinsi wpt
          ON wpt.id = t.provinsi_id

        LEFT JOIN wilayah.kabupaten wkt
          ON wkt.id = t.kabupaten_id

        LEFT JOIN inventory.brand_configuration bc
          ON bc.id = ap.brand_id

        LEFT JOIN inventory.product_units_configuration pu
          ON pu.id = ap.product_unit_id

        LEFT JOIN inventory.product_units_configuration ppu
          ON ppu.id = ap.pricing_unit_id

        WHERE ap.is_active = true
          AND ap.is_published = true
          AND ap.deleted_at IS NULL

        ORDER BY ap.created_at DESC
      `);

    const totalWeights = await this.getTotalWeights(rows.map((row: any) => row.id));

    const data: any[] = [];

    for (const row of rows) {
      /* ==========================================
       * MATERIALS
       * ========================================== */

      const materialsRaw =
        await this.repo.manager.query(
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
            AND c.tenant_id IS NOT DISTINCT FROM $2
            AND c.unit_uuid IS NOT DISTINCT FROM $3
          ORDER BY c.created_at ASC
          `,
          [
            row.id,
            row.tenant_id ?? null,
            row.unit_uuid ?? null,
          ],
        );

      const materials =
        materialsRaw.map(
          (m: any) => ({
            id:
              m.id,

            product_id:
              m.product_id,

            variant_id:
              m.variant_id,

            name:
              m.name,

            quantity:
              Number(
                m.quantity || 0,
              ),

            cost_per_unit:
              Number(
                m.cost_per_unit ||
                  0,
              ),

            unit_name:
              m.unit_name ||
              'unit',
          }),
        );

      /* ==========================================
       * COSTING
       * ========================================== */

      const costingRows =
        await this.repo.manager.query(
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
            AND tenant_id IS NOT DISTINCT FROM $2
            AND unit_uuid IS NOT DISTINCT FROM $3
          ORDER BY created_at DESC
          LIMIT 1
          `,
          [
            row.id,
            row.tenant_id ?? null,
            row.unit_uuid ?? null,
          ],
        );

      const costing =
        costingRows?.length
          ? {
              total_cost:
                Number(
                  costingRows[0]
                    .total_cost ||
                    0,
                ),

              margin_percent:
                Number(
                  costingRows[0]
                    .margin_percent ||
                    0,
                ),

              estimated_price:
                Number(
                  costingRows[0]
                    .estimated_price ||
                    0,
                ),

              overhead_cost:
                Number(
                  costingRows[0]
                    .overhead_cost ||
                    0,
                ),

              labor_cost:
                Number(
                  costingRows[0]
                    .labor_cost ||
                    0,
                ),

              profit_cost:
                Number(
                  costingRows[0]
                    .profit_cost ||
                    0,
                ),
            }
          : null;

      /* ==========================================
       * FALLBACK COST
       * ========================================== */

      const materialSubtotal =
        materials.reduce(
          (
            sum: number,
            m: any,
          ) =>
            sum +
            m.quantity *
              m.cost_per_unit,
          0,
        );

      const price =
        costing?.estimated_price ??
        materialSubtotal ??
        0;

      /* ==========================================
       * CALCULATION TYPE
       * ========================================== */

      const unitCandidates = [
        row.pricing_unit_symbol,
        row.pricing_unit_name,
        row.unit_symbol,
        row.unit_name,
      ].filter(Boolean);
      const calculation_type = unitCandidates
        .map(getCalculationTypeFromUnit)
        .find((type) => type !== 'unit')
        ?? getCalculationTypeFromUnit(unitCandidates[0]);

      /* ==========================================
       * FINAL RESPONSE
       * ========================================== */

      data.push({
        id:
          row.id,

        name:
          row.name,

        slug:
          row.slug,

        sku:
          row.sku,

        barcode:
          row.barcode,

        short_description:
          row.short_description ||
          row.description?.substring(
            0,
            140,
          ) ||
          null,

        description:
          row.description,

        image_url:
          row.image_url,

        gallery:
          row.gallery || [],

        video_url:
          row.video_url,

        tenant_id:
          row.tenant_id ??
          null,

        unit_uuid:
          row.unit_uuid ??
          null,

        brand_id:
          row.brand_id ?? null,

        brand_name:
          row.brand_name ?? null,

        seller_tagline:
          row.unit_uuid ? row.company_unit_tagline : row.tenant_tagline,

        company_unit_name:
          row.company_unit_name,

        tenant_name:
          row.tenant_name,

        store_name:
          row.unit_uuid ? row.company_unit_name : row.tenant_name,

        seller_province_name:
          row.unit_uuid ? row.unit_province_name : row.tenant_province_name,

        seller_city_name:
          row.unit_uuid ? row.unit_city_name : row.tenant_city_name,

        seller_postal_code:
          row.unit_uuid ? row.unit_postal_code : row.tenant_postal_code,

        unit:
          row.pricing_unit_symbol ||
          row.pricing_unit_name ||
          row.unit_symbol ||
          row.unit_name ||
          'Unit',

        unit_name:
          row.unit_name,

        pricing_unit_name:
          row.pricing_unit_name,

        price:
          Number(price),

        final_price:
          Number(price),

        component_count:
          materials.length,

        materials,

        costing,

        calculation_type,

        total_weight_kg:
          totalWeights.get(row.id)?.weight ?? 0,

        weight_complete:
          totalWeights.get(row.id)?.complete ?? false,

        is_active:
          row.is_active,

        is_published:
          row.is_published,

        created_at:
          row.created_at,

        updated_at:
          row.updated_at,
      });
    }

    return {
      data,

      meta: {
        total:
          data.length,
      },
    };
  }

  /* =====================================================
   * FIND ONE
   * ===================================================== */

  async findOne(
    id: string,
    user: any,
    tenant_id?: string,
    unit_uuid?: string,
  ) {
    const scope =
      this.resolveScope(
        tenant_id,
        unit_uuid,
      );

    /*
     * IMPORTANT:
     * Jangan gunakan repo.findOne({
     *   where: {
     *     tenant_id: null,
     *     unit_uuid: ...
     *   }
     * })
     *
     * Karena TypeORM FindOptionsWhere
     * tidak menerima null pada versi yang digunakan.
     *
     * Gunakan repository scope query.
     */
    const product =
      await this.repo.findByIdAndScope(
        id,
        scope.tenant_id,
        scope.unit_uuid,
      );

    if (!product) {
      throw new NotFoundException(
        'Assembled product not found',
      );
    }

    const unitRows =
      await this.repo.manager.query(
        `
        SELECT
          pu.name AS unit_name,
          ppu.name AS pricing_unit_name,
          bc.name AS brand_name
        FROM inventory.products_assembled ap

        LEFT JOIN inventory.product_units_configuration pu
          ON pu.id = ap.product_unit_id

        LEFT JOIN inventory.product_units_configuration ppu
          ON ppu.id = ap.pricing_unit_id

        LEFT JOIN inventory.brand_configuration bc
          ON bc.id = ap.brand_id

        WHERE ap.id = $1
        LIMIT 1
        `,
        [id],
      );

    const unitInfo =
      unitRows?.[0] || {};

    const materialsRaw =
      await this.repo.manager.query(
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
          AND c.tenant_id IS NOT DISTINCT FROM $2
          AND c.unit_uuid IS NOT DISTINCT FROM $3
        ORDER BY c.created_at ASC
        `,
        [
          id,
          scope.tenant_id,
          scope.unit_uuid,
        ],
      );

    const materials =
      materialsRaw.map(
        (m: any) => ({
          ...m,

          quantity:
            Number(
              m.quantity || 0,
            ),

          cost_per_unit:
            Number(
              m.cost_per_unit ||
                0,
            ),

          unit_name:
            m.unit_name ||
            null,
        }),
      );

    const totalWeights = await this.getTotalWeights([id]);

    const costingRows =
      await this.repo.manager.query(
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
          AND tenant_id IS NOT DISTINCT FROM $2
          AND unit_uuid IS NOT DISTINCT FROM $3
        ORDER BY created_at DESC
        LIMIT 1
        `,
        [
          id,
          scope.tenant_id,
          scope.unit_uuid,
        ],
      );

    const costing =
      costingRows?.length
        ? {
            total_cost:
              Number(
                costingRows[0]
                  .total_cost ||
                  0,
              ),

            margin_percent:
              Number(
                costingRows[0]
                  .margin_percent ||
                  0,
              ),

            estimated_price:
              Number(
                costingRows[0]
                  .estimated_price ||
                  0,
              ),

            overhead_cost:
              Number(
                costingRows[0]
                  .overhead_cost ||
                  0,
              ),

            labor_cost:
              Number(
                costingRows[0]
                  .labor_cost ||
                  0,
              ),

            profit_cost:
              Number(
                costingRows[0]
                  .profit_cost ||
                  0,
              ),
          }
        : null;

    const materialSubtotal =
      materials.reduce(
        (
          sum: number,
          m: any,
        ) =>
          sum +
          (m.quantity || 0) *
            (m.cost_per_unit || 0),
        0,
      );

    const calculation_type =
      String(
        unitInfo.pricing_unit_name ||
          unitInfo.unit_name ||
          'unit',
      )
        .trim()
        .toLowerCase();

    return {
      data: {
        ...product,

        tenant_id:
          product.tenant_id ??
          null,

        unit_uuid:
          product.unit_uuid ??
          null,

        unit_name:
          unitInfo.unit_name ||
          null,

        pricing_unit_name:
          unitInfo.pricing_unit_name ||
          null,

        brand_name:
          unitInfo.brand_name || null,

        product_category_id:
          product.product_category_id,

        product_type_id:
          product.product_type_id,

        product_unit_id:
          product.product_unit_id,

        pricing_unit_id:
          product.pricing_unit_id,

        component_count:
          materials.length,

        total_weight_kg:
          totalWeights.get(id)?.weight ?? 0,

        weight_complete:
          totalWeights.get(id)?.complete ?? false,

        cost_estimate:
          costing?.estimated_price ??
          materialSubtotal,

        calculation_type,

        materials,

        costing,
      },
    };
  }

  /* =====================================================
   * CREATE
   * ===================================================== */

  async create(
    dto: CreateAssembledProductDto,
    user: any,
  ): Promise<AssembledProductEntity> {
    /*
     * UNIT:
     *   tenant_id = NULL
     *   unit_uuid = DTO unit_uuid
     *
     * TENANT:
     *   tenant_id = user.tenant_id
     *   unit_uuid = NULL
     */

    const scope: ProductScope =
      dto.unit_uuid
        ? this.resolveScope(
            null,
            dto.unit_uuid,
          )
        : this.resolveScope(
            user?.tenant_id ?? null,
            null,
          );

    if (
      !scope.tenant_id &&
      !scope.unit_uuid
    ) {
      throw new BadRequestException(
        'Scope produk tidak valid',
      );
    }

    await this.validateBrandScope(dto.brand_id, scope);

    /* ==========================================
     * VALIDASI UNIT
     * ========================================== */

    if (scope.unit_uuid) {
      const unitCheck =
        await this.repo.manager.query(
          `
          SELECT unit_uuid
          FROM companies.company_units
          WHERE unit_uuid = $1
          LIMIT 1
          `,
          [scope.unit_uuid],
        );

      if (!unitCheck.length) {
        throw new BadRequestException(
          'unit_uuid produk tidak valid',
        );
      }
    }

    /* ==========================================
     * SAVE PRODUCT
     * ========================================== */

    const entity =
      this.repo.create({
        name:
          dto.name,

        slug:
          dto.slug ||
          slugify(dto.name),

        product_type_id:
          dto.product_type_id,

        product_category_id:
          dto.product_category_id ??
          null,

        brand_id:
          dto.brand_id ??
          null,

        sku:
          dto.sku ??
          null,

        barcode:
          dto.barcode ??
          null,

        product_unit_id:
          dto.product_unit_id,

        pricing_unit_id:
          dto.pricing_unit_id ??
          null,

        production_type:
          dto.production_type ??
          'custom',

        tenant_id:
          scope.tenant_id,

        unit_uuid:
          scope.unit_uuid,

        short_description:
          dto.short_description ??
          null,

        description:
          dto.description ??
          null,
      });

    const saved =
      await this.repo.save(
        entity,
      );

    /* ==========================================
     * INSERT MATERIALS
     * ========================================== */

    if (dto.materials?.length) {
      const materialsWithName =
        await Promise.all(
          dto.materials.map(
            async (m) => {
              if (!m.product_id) {
                throw new BadRequestException(
                  'product_id kosong di materials',
                );
              }

              const rows =
                await this.repo.manager.query(
                  `
                  SELECT
                    p.name AS product_name,
                    v.name AS variant_name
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

              const row =
                rows?.[0];

              const baseName =
                row?.product_name
                  ? row.variant_name
                    ? `${row.product_name} ${row.variant_name}`
                    : row.product_name
                  : null;

              const safeName =
                baseName &&
                String(
                  baseName,
                ).trim() !== ''
                  ? String(
                      baseName,
                    ).trim()
                  : `material-${String(
                      m.product_id ||
                        '',
                    ).slice(
                      0,
                      6,
                    ) || Date.now()}`;

              return {
                assembled_product_id:
                  saved.id,

                product_id:
                  m.product_id,

                variant_id:
                  m.variant_id,

                name:
                  safeName,

                quantity:
                  Number(
                    m.quantity,
                  ) || 0,

                cost_per_unit:
                  Number(
                    m.cost_per_unit,
                  ) || 0,

                /*
                 * COMPONENT SELALU
                 * MENGIKUTI SCOPE PARENT.
                 */
                tenant_id:
                  scope.tenant_id,

                unit_uuid:
                  scope.unit_uuid,

                unit_name:
                  m.unit_name ??
                  null,
              };
            },
          ),
        );

      for (
        const m of materialsWithName
      ) {
        if (
          !m.name ||
          m.name.trim() === ''
        ) {
          throw new BadRequestException(
            'Masih ada material name kosong',
          );
        }
      }

      for (
        const m of materialsWithName
      ) {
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
          VALUES
          ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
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

    /* ==========================================
     * INSERT COSTING
     * ========================================== */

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
        VALUES
        ($1,$2,$3,$4,$5,$6,$7,$8,$9)
        `,
        [
          saved.id,

          Number(
            dto.costing.total_cost ||
              0,
          ),

          Number(
            dto.costing.margin_percent ||
              0,
          ),

          Number(
            dto.costing.estimated_price ||
              0,
          ),

          Number(
            dto.costing.overhead_value ||
              0,
          ),

          Number(
            dto.costing.labor_value ||
              0,
          ),

          Number(
            dto.costing.profit_value ||
              0,
          ),

          scope.tenant_id,

          scope.unit_uuid,
        ],
      );
    }

    return saved;
  }

  /* =====================================================
   * UPDATE
   * ===================================================== */

  async update(
    id: string,
    dto: UpdateAssembledProductDto,
    user: any,
    tenant_id?: string,
    unit_uuid?: string,
  ): Promise<AssembledProductEntity> {
    const scope =
      this.resolveScope(
        tenant_id,
        unit_uuid,
      );

    /* ==========================================
     * FIND EXISTING BY SCOPE
     * ========================================== */

    const existing =
      await this.repo.findByIdAndScope(
        id,
        scope.tenant_id,
        scope.unit_uuid,
      );

    if (!existing) {
      throw new NotFoundException(
        'Produk rakitan tidak ditemukan',
      );
    }

    const finalScope: ProductScope = {
      tenant_id:
        existing.tenant_id ??
        null,

      unit_uuid:
        existing.unit_uuid ??
        null,
    };

    /*
     * Guard tambahan:
     * Parent harus tetap XOR.
     */
    if (
      (!finalScope.tenant_id &&
        !finalScope.unit_uuid) ||
      (finalScope.tenant_id &&
        finalScope.unit_uuid)
    ) {
      throw new BadRequestException(
        'Scope produk existing tidak valid',
      );
    }

    if (dto.brand_id !== undefined) {
      await this.validateBrandScope(dto.brand_id, finalScope);
    }

    /* ==========================================
     * UPDATE PRODUCT
     * ========================================== */

    await this.repo.update(
      id,
      {
        name:
          dto.name ??
          existing.name,

        slug:
          dto.slug ??
          slugify(
            dto.name ??
              existing.name,
          ),

        product_type_id:
          dto.product_type_id ??
          existing.product_type_id,

        product_category_id:
          dto.product_category_id ??
          existing.product_category_id,

        brand_id:
          dto.brand_id !== undefined
            ? dto.brand_id
            : existing.brand_id,

        sku:
          dto.sku ??
          existing.sku,

        barcode:
          dto.barcode ??
          existing.barcode,

        product_unit_id:
          dto.product_unit_id ??
          existing.product_unit_id,

        pricing_unit_id:
          dto.pricing_unit_id ??
          existing.pricing_unit_id,

        production_type:
          dto.production_type ??
          existing.production_type,

        /*
         * OWNERSHIP TETAP.
         */
        tenant_id:
          finalScope.tenant_id,

        unit_uuid:
          finalScope.unit_uuid,

        short_description:
          dto.short_description ??
          existing.short_description,

        description:
          dto.description ??
          existing.description,
      },
    );

    /* ==========================================
     * UPDATE MATERIALS
     * ========================================== */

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
          dto.materials.map(
            async (m) => {
              if (!m.product_id) {
                throw new BadRequestException(
                  'product_id kosong di materials',
                );
              }

              const rows =
                await this.repo.manager.query(
                  `
                  SELECT
                    p.name AS product_name,
                    v.name AS variant_name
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

              const row =
                rows?.[0];

              const baseName =
                row?.product_name
                  ? row.variant_name
                    ? `${row.product_name} ${row.variant_name}`
                    : row.product_name
                  : null;

              const safeName =
                baseName &&
                String(
                  baseName,
                ).trim() !== ''
                  ? String(
                      baseName,
                    ).trim()
                  : `material-${String(
                      m.product_id ||
                        '',
                    ).slice(
                      0,
                      6,
                    ) || Date.now()}`;

              return {
                assembled_product_id:
                  id,

                product_id:
                  m.product_id,

                variant_id:
                  m.variant_id,

                name:
                  safeName,

                quantity:
                  Number(
                    m.quantity,
                  ) || 0,

                cost_per_unit:
                  Number(
                    m.cost_per_unit,
                  ) || 0,

                /*
                 * COMPONENT MENGIKUTI
                 * SCOPE PARENT.
                 */
                tenant_id:
                  finalScope.tenant_id,

                unit_uuid:
                  finalScope.unit_uuid,

                unit_name:
                  m.unit_name ??
                  null,
              };
            },
          ),
        );

      for (
        const m of materialsWithName
      ) {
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
          VALUES
          ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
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

    /* ==========================================
     * UPDATE COSTING
     * ========================================== */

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
        VALUES
        ($1,$2,$3,$4,$5,$6,$7,$8,$9)
        `,
        [
          id,

          Number(
            dto.costing.total_cost ||
              0,
          ),

          Number(
            dto.costing.margin_percent ||
              0,
          ),

          Number(
            dto.costing.estimated_price ||
              0,
          ),

          Number(
            dto.costing.overhead_value ||
              0,
          ),

          Number(
            dto.costing.labor_value ||
              0,
          ),

          Number(
            dto.costing.profit_value ||
              0,
          ),

          finalScope.tenant_id,

          finalScope.unit_uuid,
        ],
      );
    }

    /* ==========================================
     * RETURN UPDATED
     * ========================================== */

    const updated =
      await this.repo.findByIdAndScope(
        id,
        finalScope.tenant_id,
        finalScope.unit_uuid,
      );

    if (!updated) {
      throw new NotFoundException(
        'Produk rakitan tidak ditemukan',
      );
    }

    return updated;
  }

  /* =====================================================
   * SOFT DELETE
   * ===================================================== */

  async softDelete(
    id: string,
    user: any,
    tenant_id?: string,
    unit_uuid?: string,
  ) {
    const scope =
      this.resolveScope(
        tenant_id,
        unit_uuid,
      );

    const product =
      await this.repo.findByIdAndScope(
        id,
        scope.tenant_id,
        scope.unit_uuid,
      );

    if (!product) {
      throw new NotFoundException(
        'Assembled product not found',
      );
    }

    product.deleted_at =
      new Date();

    product.is_active =
      false;

    return this.repo.save(
      product,
    );
  }

  /* =====================================================
   * HARD DELETE
   * ===================================================== */

  async hardDelete(
    id: string,
    user: any,
    tenant_id?: string,
    unit_uuid?: string,
  ) {
    const scope =
      this.resolveScope(
        tenant_id,
        unit_uuid,
      );

    const result =
      await this.repo.hardDeleteByScope(
        id,
        scope.tenant_id,
        scope.unit_uuid,
      );

    if (!result.affected) {
      throw new NotFoundException(
        'Assembled product not found',
      );
    }

    return {
      success: true,
    };
  }

  /* =====================================================
   * ACTIVATE
   * ===================================================== */

  async activate(
    id: string,
    user: any,
    tenant_id?: string,
    unit_uuid?: string,
  ) {
    const scope =
      this.resolveScope(
        tenant_id,
        unit_uuid,
      );

    const product =
      await this.repo.findByIdAndScope(
        id,
        scope.tenant_id,
        scope.unit_uuid,
      );

    if (!product) {
      throw new NotFoundException(
        'Assembled product not found',
      );
    }

    product.is_active =
      true;

    return this.repo.save(
      product,
    );
  }

  /* =====================================================
   * DEACTIVATE
   * ===================================================== */

  async deactivate(
    id: string,
    user: any,
    tenant_id?: string,
    unit_uuid?: string,
  ) {
    const scope =
      this.resolveScope(
        tenant_id,
        unit_uuid,
      );

    const product =
      await this.repo.findByIdAndScope(
        id,
        scope.tenant_id,
        scope.unit_uuid,
      );

    if (!product) {
      throw new NotFoundException(
        'Assembled product not found',
      );
    }

    product.is_active =
      false;

    return this.repo.save(
      product,
    );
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
    const scope =
      this.resolveScope(
        tenant_id,
        unit_uuid,
      );

    const product =
      await this.repo.findByIdAndScope(
        id,
        scope.tenant_id,
        scope.unit_uuid,
      );

    if (!product) {
      throw new NotFoundException(
        'Assembled product not found',
      );
    }

    product.is_published =
      true;

    return this.repo.save(
      product,
    );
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
    const scope =
      this.resolveScope(
        tenant_id,
        unit_uuid,
      );

    const product =
      await this.repo.findByIdAndScope(
        id,
        scope.tenant_id,
        scope.unit_uuid,
      );

    if (!product) {
      throw new NotFoundException(
        'Assembled product not found',
      );
    }

    product.is_published =
      false;

    return this.repo.save(
      product,
    );
  }

  /* =====================================================
   * TOGGLE ACTIVE
   * ===================================================== */

  async toggleActive(
    id: string,
    user: any,
    tenant_id?: string,
    unit_uuid?: string,
  ) {
    const scope =
      this.resolveScope(
        tenant_id,
        unit_uuid,
      );

    const product =
      await this.repo.findByIdAndScope(
        id,
        scope.tenant_id,
        scope.unit_uuid,
      );

    if (!product) {
      throw new NotFoundException(
        'Assembled product not found',
      );
    }

    product.is_active =
      !product.is_active;

    return this.repo.save(
      product,
    );
  }
}
