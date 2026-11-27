//======================================================
// apps/api/src/master/addon-modules/repositories/addon-module.repository.ts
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
export class AddonModuleRepository {

  constructor(
    private readonly pool: Pool,
  ) {}


  /* ===================================================
     SELECT
     
     module_key berasal dari core.menus.module.
     menu_id diambil dari core.menus berdasarkan
     module_key.
  =================================================== */

  private readonly selectFields = `
    am.id,
    am.kode,
    am.nama,
    am.description,
    am.icon,
    am.module_key,
    am.is_active,
    am.created_at,
    am.updated_at,
    m.id AS menu_id,
    m.label AS menu_label,
    m.key AS menu_key,
    m.level AS menu_level,
    m.parent_id AS menu_parent_id,
    m.route AS menu_route,
    m.is_visible AS menu_is_visible
  `;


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
            ${this.selectFields}

          FROM master.addon_modules am

          LEFT JOIN core.menus m
            ON LOWER(
              TRIM(m.module)
            ) =
            LOWER(
              TRIM(am.module_key)
            )

          ${
            includeInactive
              ? ""
              : `
                WHERE
                  am.is_active = true
              `
          }

          ORDER BY
            am.nama ASC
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
            ${this.selectFields}

          FROM master.addon_modules am

          LEFT JOIN core.menus m
            ON LOWER(
              TRIM(m.module)
            ) =
            LOWER(
              TRIM(am.module_key)
            )

          WHERE
            am.id = $1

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
     FIND BY KODE
  =================================================== */

  async findByKode(
    kode: string,
  ) {

    const result =
      await this.pool.query(
        `
          SELECT
            ${this.selectFields}

          FROM master.addon_modules am

          LEFT JOIN core.menus m
            ON LOWER(
              TRIM(m.module)
            ) =
            LOWER(
              TRIM(am.module_key)
            )

          WHERE
            UPPER(
              TRIM(am.kode)
            ) =
            UPPER(
              TRIM($1)
            )

          LIMIT 1
        `,
        [kode],
      );

    return (
      result.rows[0] ??
      null
    );

  }


  /* ===================================================
     FIND BY MODULE KEY
     
     module_key harus sama dengan
     core.menus.module.
  =================================================== */

  async findByModuleKey(
    moduleKey: string,
  ) {

    const result =
      await this.pool.query(
        `
          SELECT
            ${this.selectFields}

          FROM master.addon_modules am

          LEFT JOIN core.menus m
            ON LOWER(
              TRIM(m.module)
            ) =
            LOWER(
              TRIM(am.module_key)
            )

          WHERE
            LOWER(
              TRIM(am.module_key)
            ) =
            LOWER(
              TRIM($1)
            )

          LIMIT 1
        `,
        [moduleKey],
      );

    return (
      result.rows[0] ??
      null
    );

  }


  /* ===================================================
     FIND MENU BY MODULE KEY
     
     SOURCE UTAMA:
     core.menus.module
     
     Hanya menu:
       - level = 4
       - parent_id IS NULL
       - aktif
       - visible
  =================================================== */

  async findMenuByModuleKey(
    moduleKey: string,
  ) {

    const result =
      await this.pool.query(
        `
          SELECT
            id,
            parent_id,
            label,
            key,
            icon,
            route,
            module,
            level,
            permission_key,
            is_base_menu,
            is_visible,
            is_active,
            order_number,
            group_name,
            company_type_kode,
            description

          FROM core.menus

          WHERE
            LOWER(
              TRIM(module)
            ) =
            LOWER(
              TRIM($1)
            )

            AND level = 4

            AND parent_id IS NULL

            AND is_active = true

            AND is_visible = true

          ORDER BY
            order_number ASC

          LIMIT 1
        `,
        [moduleKey],
      );

    return (
      result.rows[0] ??
      null
    );

  }


  /* ===================================================
     CREATE
  =================================================== */

  async create(
    data: {
      kode: string;
      nama: string;
      description?: string | null;
      icon?: string | null;
      module_key: string;
      is_active?: boolean;
    },
    client?: PoolClient,
  ) {

    const executor =
      client ?? this.pool;


    /*
     * Pastikan module_key memang
     * berasal dari Menu Level 4.
     */

    const menuResult =
      await executor.query(
        `
          SELECT
            id,
            label,
            module,
            level,
            parent_id,
            route,
            icon,
            description,
            is_active,
            is_visible

          FROM core.menus

          WHERE
            LOWER(
              TRIM(module)
            ) =
            LOWER(
              TRIM($1)
            )

            AND level = 4

            AND parent_id IS NULL

            AND is_active = true

            AND is_visible = true

          LIMIT 1
        `,
        [
          data.module_key,
        ],
      );


    const menu =
      menuResult.rows[0];


    if (!menu) {

      throw new Error(
        "Menu Level 4 dengan module_key tersebut tidak ditemukan.",
      );

    }


    /*
     * Gunakan nilai module langsung
     * dari core.menus.
     */

    const moduleKey =
      String(
        menu.module,
      ).trim();


    const result =
      await executor.query(
        `
          INSERT INTO master.addon_modules
          (
            kode,
            nama,
            description,
            icon,
            module_key,
            is_active
          )

          VALUES
          (
            $1,
            $2,
            $3,
            $4,
            $5,
            $6
          )

          RETURNING
            id,
            kode,
            nama,
            description,
            icon,
            module_key,
            is_active,
            created_at,
            updated_at
        `,
        [
          data.kode,
          data.nama,
          data.description ??
            menu.description ??
            null,
          data.icon ??
            menu.icon ??
            null,
          moduleKey,
          data.is_active ??
            true,
        ],
      );


    const addon =
      result.rows[0];


    return {
      ...addon,

      menu_id:
        menu.id,

      menu_label:
        menu.label,

      menu_key:
        menu.key,

      menu_level:
        menu.level,

      menu_parent_id:
        menu.parent_id,

      menu_route:
        menu.route,

      menu_is_visible:
        menu.is_visible,
    };

  }


  /* ===================================================
     UPDATE
  =================================================== */

  async update(
    id: string,
    data: {
      kode?: string;
      nama?: string;
      description?: string | null;
      icon?: string | null;
      module_key?: string;
      is_active?: boolean;
    },
    client?: PoolClient,
  ) {

    const executor =
      client ?? this.pool;


    let moduleKey =
      data.module_key;


    /*
     * Jika module_key berubah,
     * pastikan berasal dari Menu Level 4.
     */

    if (
      moduleKey !==
      undefined
    ) {

      const menuResult =
        await executor.query(
          `
            SELECT
              module

            FROM core.menus

            WHERE
              LOWER(
                TRIM(module)
              ) =
              LOWER(
                TRIM($1)
              )

              AND level = 4

              AND parent_id IS NULL

              AND is_active = true

              AND is_visible = true

            LIMIT 1
          `,
          [
            moduleKey,
          ],
        );


      const menu =
        menuResult.rows[0];


      if (!menu) {

        throw new Error(
          "Module key harus berasal dari Menu Level 4 yang aktif dan visible.",
        );

      }


      moduleKey =
        String(
          menu.module,
        ).trim();

    }


    const result =
      await executor.query(
        `
          UPDATE master.addon_modules

          SET

            kode =
              COALESCE(
                $2,
                kode
              ),

            nama =
              COALESCE(
                $3,
                nama
              ),

            description =
              COALESCE(
                $4,
                description
              ),

            icon =
              COALESCE(
                $5,
                icon
              ),

            module_key =
              COALESCE(
                $6,
                module_key
              ),

            is_active =
              COALESCE(
                $7,
                is_active
              ),

            updated_at =
              NOW()

          WHERE
            id = $1

          RETURNING
            id,
            kode,
            nama,
            description,
            icon,
            module_key,
            is_active,
            created_at,
            updated_at
        `,
        [
          id,

          data.kode ??
            null,

          data.nama ??
            null,

          data.description ??
            null,

          data.icon ??
            null,

          moduleKey ??
            null,

          data.is_active ??
            null,
        ],
      );


    const addon =
      result.rows[0];


    if (!addon) {
      return null;
    }


    /*
     * Ambil kembali menu terkait.
     */

    const menuResult =
      await executor.query(
        `
          SELECT
            id,
            label,
            key,
            level,
            parent_id,
            route,
            icon,
            description,
            is_visible

          FROM core.menus

          WHERE
            LOWER(
              TRIM(module)
            ) =
            LOWER(
              TRIM($1)
            )

            AND level = 4

            AND parent_id IS NULL

          LIMIT 1
        `,
        [
          addon.module_key,
        ],
      );


    const menu =
      menuResult.rows[0];


    return {
      ...addon,

      menu_id:
        menu?.id ??
        null,

      menu_label:
        menu?.label ??
        null,

      menu_key:
        menu?.key ??
        null,

      menu_level:
        menu?.level ??
        null,

      menu_parent_id:
        menu?.parent_id ??
        null,

      menu_route:
        menu?.route ??
        null,

      menu_is_visible:
        menu?.is_visible ??
        null,
    };

  }


  /* ===================================================
     DEACTIVATE
     
     Hard delete tidak digunakan.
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
          UPDATE master.addon_modules

          SET
            is_active = false,
            updated_at = NOW()

          WHERE
            id = $1

          RETURNING
            id,
            kode,
            nama,
            description,
            icon,
            module_key,
            is_active,
            created_at,
            updated_at
        `,
        [id],
      );


    const addon =
      result.rows[0];


    if (!addon) {
      return null;
    }


    const menuResult =
      await executor.query(
        `
          SELECT
            id AS menu_id,
            label AS menu_label,
            key AS menu_key,
            level AS menu_level,
            parent_id AS menu_parent_id,
            route AS menu_route,
            is_visible AS menu_is_visible

          FROM core.menus

          WHERE
            LOWER(
              TRIM(module)
            ) =
            LOWER(
              TRIM($1)
            )

            AND level = 4

            AND parent_id IS NULL

          LIMIT 1
        `,
        [
          addon.module_key,
        ],
      );


    const menu =
      menuResult.rows[0];


    return {
      ...addon,

      menu_id:
        menu?.menu_id ??
        null,

      menu_label:
        menu?.menu_label ??
        null,

      menu_key:
        menu?.menu_key ??
        null,

      menu_level:
        menu?.menu_level ??
        null,

      menu_parent_id:
        menu?.menu_parent_id ??
        null,

      menu_route:
        menu?.menu_route ??
        null,

      menu_is_visible:
        menu?.menu_is_visible ??
        null,
    };

  }

}