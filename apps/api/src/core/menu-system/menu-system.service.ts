//=====================================================================
// apps/api/src/core/menu_system/menu-system.service.ts
//=====================================================================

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

import { MenuSystemEntity } from "./entities/menu-system.entity";
import { CreateMenuSystemDto } from "./dto/create-menu-system.dto";

@Injectable()
export class MenuSystemService {

  constructor(

    @InjectRepository(MenuSystemEntity)
    private readonly repo:
      Repository<MenuSystemEntity>,

    private readonly dataSource:
      DataSource,

  ) {}

  /* =====================================================
     LIST SYSTEM CONFIG
  ===================================================== */
	async findAll() {

		const result = await this.repo.manager.query(`
			SELECT
				current_database() AS database,
				current_schema() AS schema,
				current_user AS user,
				to_regclass('core.menu_system') AS table_name
		`);

		console.log("MENU SYSTEM DB:", result);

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
     DETAIL SYSTEM CONFIG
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
     SAVE SYSTEM CONFIG
  ===================================================== */

  async create(
    dto: CreateMenuSystemDto,
  ) {

    return this.dataSource.transaction(

      async (manager) => {

        // =================================================
        // HAPUS SELURUH KONFIGURASI LAMA
        // =================================================

        await manager.clear(
          MenuSystemEntity,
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
                MenuSystemEntity,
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
     UPDATE SYSTEM CONFIG
  ===================================================== */

  async update(
    dto: CreateMenuSystemDto,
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

