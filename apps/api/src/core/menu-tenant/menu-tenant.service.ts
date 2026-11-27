//====================================================
// apps\api\src\core\menu-tenant\menu-tenant.service.ts
//====================================================


import {
  Injectable,
} from "@nestjs/common";

import {
  InjectRepository,
} from "@nestjs/typeorm";

import {
  DataSource,
  Repository,
} from "typeorm";

import {
  MenuTenantEntity,
} from "./entities/menu-tenant.entity";

import {
  CreateMenuTenantDto,
} from "./dto/create-menu-tenant.dto";

@Injectable()
export class MenuTenantService {

  constructor(

    @InjectRepository(MenuTenantEntity)
    private readonly repo:
      Repository<MenuTenantEntity>,

    private readonly dataSource:
      DataSource,

  ) {}

  /* =====================================================
     LIST TENANT CONFIG
  ===================================================== */

  async findAll() {

    return this.repo.find({

      relations: {
        menu: true,
      },

      order: {
        menu: {
          order_number: "ASC",
        },
      },

    });

  }

  /* =====================================================
     DETAIL TENANT CONFIG
  ===================================================== */

  async findOne() {

    return this.repo.find({

      relations: {
        menu: true,
      },

      order: {
        menu: {
          order_number: "ASC",
        },
      },

    });

  }

  /* =====================================================
     SAVE TENANT CONFIG
  ===================================================== */

  async create(
    dto: CreateMenuTenantDto,
  ) {

    return this.dataSource.transaction(

      async (manager) => {

        // =================================================
        // HAPUS SELURUH KONFIGURASI LAMA
        // =================================================

        await manager.clear(
          MenuTenantEntity,
        );

        // =================================================
        // JIKA TIDAK ADA MENU
        // =================================================

        if (
          !dto.menu_ids?.length
        ) {
          return [];
        }

        // =================================================
        // BUAT KONFIGURASI BARU
        // =================================================

        const rows =
          dto.menu_ids.map(
            (menuId) =>
              manager.create(
                MenuTenantEntity,
                {
                  menu_id:
                    menuId,
                },
              ),
          );

        return manager.save(
          rows,
        );

      },

    );

  }

  /* =====================================================
     UPDATE TENANT CONFIG
  ===================================================== */

  async update(
    dto: CreateMenuTenantDto,
  ) {

    return this.create(
      dto,
    );

  }

  /* =====================================================
     DELETE ONE MENU
  ===================================================== */

  async remove(
    menuId: string,
  ) {

    return this.repo.delete({

      menu_id:
        menuId,

    });

  }

}
