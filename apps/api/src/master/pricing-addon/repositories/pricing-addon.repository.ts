//======================================================
// apps/api/src/master/pricing-addon/repositories/pricing-addon.repository.ts
//======================================================

import {
  Injectable,
} from "@nestjs/common";

import {
  Pool,
  PoolClient,
} from "pg";


/* =====================================================
   REPOSITORY
===================================================== */

@Injectable()
export class PricingAddonRepository {

  constructor(
    private readonly pool: Pool,
  ) {}


  /* ===================================================
     FIND ALL
  =================================================== */

  async findAll(
    includeInactive = false,
  ) {

    const result =
      await this.pool.query(
        `
          SELECT
            p.id,
            p.addon_module_id,

            p.price,
            p.discount_rp,
            p.discount_pct,
            p.final_price,

            p.billing_cycle,
            p.is_active,

            p.created_at,
            p.updated_at,

            m.kode AS module_kode,
            m.nama AS module_nama,
            m.description AS module_description,
            m.icon AS module_icon,
            m.module_key

          FROM master.pricing_addon_modules p

          INNER JOIN master.addon_modules m
            ON m.id =
              p.addon_module_id

          ${
            includeInactive
              ? ""
              : `
                WHERE
                  p.is_active = true
                  AND m.is_active = true
              `
          }

          ORDER BY
            m.nama ASC,
            CASE
              WHEN p.billing_cycle = 'MONTHLY'
                THEN 1
              WHEN p.billing_cycle = 'YEARLY'
                THEN 2
              ELSE 3
            END
        `,
      );


    return result.rows;
  }


  /* ===================================================
     FIND BY ID
  =================================================== */

  async findById(
    id: string,
  ) {

    const result =
      await this.pool.query(
        `
          SELECT
            p.id,
            p.addon_module_id,

            p.price,
            p.discount_rp,
            p.discount_pct,
            p.final_price,

            p.billing_cycle,
            p.is_active,

            p.created_at,
            p.updated_at,

            m.kode AS module_kode,
            m.nama AS module_nama,
            m.description AS module_description,
            m.icon AS module_icon,
            m.module_key

          FROM master.pricing_addon_modules p

          INNER JOIN master.addon_modules m
            ON m.id =
              p.addon_module_id

          WHERE
            p.id = $1

          LIMIT 1
        `,
        [id],
      );


    return (
      result.rows[0] ??
      null
    );
  }


  /* ===================================================
     FIND BY MODULE + BILLING
  =================================================== */

  async findByModuleAndCycle(
    addonModuleId: string,
    billingCycle:
      | "MONTHLY"
      | "YEARLY",
  ) {

    const result =
      await this.pool.query(
        `
          SELECT
            p.id,
            p.addon_module_id,

            p.price,
            p.discount_rp,
            p.discount_pct,
            p.final_price,

            p.billing_cycle,
            p.is_active,

            p.created_at,
            p.updated_at

          FROM master.pricing_addon_modules p

          WHERE
            p.addon_module_id = $1
            AND p.billing_cycle = $2

          LIMIT 1
        `,
        [
          addonModuleId,
          billingCycle,
        ],
      );


    return (
      result.rows[0] ??
      null
    );
  }


  /* ===================================================
     FIND BY MODULE
  =================================================== */

  async findByModule(
    addonModuleId: string,
    includeInactive = false,
  ) {

    const result =
      await this.pool.query(
        `
          SELECT
            p.id,
            p.addon_module_id,

            p.price,
            p.discount_rp,
            p.discount_pct,
            p.final_price,

            p.billing_cycle,
            p.is_active,

            p.created_at,
            p.updated_at

          FROM master.pricing_addon_modules p

          WHERE
            p.addon_module_id = $1

            ${
              includeInactive
                ? ""
                : `
                  AND p.is_active = true
                `
            }

          ORDER BY
            CASE
              WHEN p.billing_cycle = 'MONTHLY'
                THEN 1
              WHEN p.billing_cycle = 'YEARLY'
                THEN 2
              ELSE 3
            END
        `,
        [addonModuleId],
      );


    return result.rows;
  }


  /* ===================================================
     CREATE
  =================================================== */

  async create(
    data: {
      addon_module_id: string;

      price: number;

      discount_rp?: number;

      discount_pct?: number;

      final_price: number;

      billing_cycle:
        | "MONTHLY"
        | "YEARLY";

      is_active?: boolean;
    },

    client?: PoolClient,
  ) {

    const executor =
      client ?? this.pool;


    const result =
      await executor.query(
        `
          INSERT INTO master.pricing_addon_modules
          (
            addon_module_id,
            price,
            discount_rp,
            discount_pct,
            final_price,
            billing_cycle,
            is_active
          )

          VALUES
          (
            $1,
            $2,
            $3,
            $4,
            $5,
            $6,
            $7
          )

          RETURNING
            id,
            addon_module_id,
            price,
            discount_rp,
            discount_pct,
            final_price,
            billing_cycle,
            is_active,
            created_at,
            updated_at
        `,
        [
          data.addon_module_id,

          data.price,

          data.discount_rp ??
            0,

          data.discount_pct ??
            0,

          data.final_price,

          data.billing_cycle,

          data.is_active ??
            true,
        ],
      );


    return result.rows[0];
  }


  /* ===================================================
     UPDATE
  =================================================== */

  async update(
    id: string,

    data: {
      addon_module_id?: string;

      price?: number;

      discount_rp?: number;

      discount_pct?: number;

      final_price?: number;

      billing_cycle?:
        | "MONTHLY"
        | "YEARLY";

      is_active?: boolean;
    },

    client?: PoolClient,
  ) {

    const executor =
      client ?? this.pool;


    const result =
      await executor.query(
        `
          UPDATE master.pricing_addon_modules

          SET

            addon_module_id =
              COALESCE(
                $2,
                addon_module_id
              ),

            price =
              COALESCE(
                $3,
                price
              ),

            discount_rp =
              COALESCE(
                $4,
                discount_rp
              ),

            discount_pct =
              COALESCE(
                $5,
                discount_pct
              ),

            final_price =
              COALESCE(
                $6,
                final_price
              ),

            billing_cycle =
              COALESCE(
                $7,
                billing_cycle
              ),

            is_active =
              COALESCE(
                $8,
                is_active
              ),

            updated_at =
              NOW()

          WHERE
            id = $1

          RETURNING
            id,
            addon_module_id,
            price,
            discount_rp,
            discount_pct,
            final_price,
            billing_cycle,
            is_active,
            created_at,
            updated_at
        `,
        [
          id,

          data.addon_module_id ??
            null,

          data.price ??
            null,

          data.discount_rp ??
            null,

          data.discount_pct ??
            null,

          data.final_price ??
            null,

          data.billing_cycle ??
            null,

          data.is_active ??
            null,
        ],
      );


    return (
      result.rows[0] ??
      null
    );
  }


  /* ===================================================
     DEACTIVATE
  =================================================== */

  async deactivate(
    id: string,
    client?: PoolClient,
  ) {

    const executor =
      client ?? this.pool;


    const result =
      await executor.query(
        `
          UPDATE master.pricing_addon_modules

          SET
            is_active = false,
            updated_at = NOW()

          WHERE
            id = $1

          RETURNING
            id,
            addon_module_id,
            price,
            discount_rp,
            discount_pct,
            final_price,
            billing_cycle,
            is_active,
            created_at,
            updated_at
        `,
        [id],
      );


    return (
      result.rows[0] ??
      null
    );
  }
}