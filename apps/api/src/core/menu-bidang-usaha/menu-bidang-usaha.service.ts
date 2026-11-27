//=====================================================================
// apps/api/src/core/menu_bidang_usaha/menu-bidang-usaha.service.ts sector_id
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

import { MenuBidangUsahaEntity } from "./entities/menu-bidang-usaha.entity";
import { CreateMenuBidangUsahaDto } from "./dto/create-menu-bidang-usaha.dto";

@Injectable()
export class MenuBidangUsahaService {

  constructor(

    @InjectRepository(MenuBidangUsahaEntity)
    private readonly repo: Repository<MenuBidangUsahaEntity>,

    private readonly dataSource: DataSource,

  ) {}

  /* =====================================================
     LIST BIDANG USAHA CONFIG
  ===================================================== */

  async findAll() {

    return this.repo.manager.query(

      `
      SELECT

        mbu.bidang_usaha_id,

        bu.nama,

        COUNT(*)::int AS total_menu

      FROM core.menu_bidang_usaha mbu

      JOIN master.bidang_usaha bu

        ON bu.id = mbu.bidang_usaha_id

      GROUP BY

        mbu.bidang_usaha_id,
        bu.nama

      ORDER BY

        bu.nama
      `,

    );

  }

  /* =====================================================
     DETAIL
  ===================================================== */

  async findOne(
    bidangUsahaId: string,
  ) {

    return this.repo.find({

      where: {

        bidang_usaha_id:
          bidangUsahaId,

      },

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
     SAVE
  ===================================================== */

  async create(
    dto: CreateMenuBidangUsahaDto,
  ) {

    return this.dataSource.transaction(

      async (manager) => {

        await manager.delete(

          MenuBidangUsahaEntity,

          {

            bidang_usaha_id:
              dto.bidang_usaha_id,

          },

        );

        if (
          !dto.menu_ids?.length
        ) {

          return [];

        }

        const rows =
          dto.menu_ids.map(

            (menuId) =>

              manager.create(

                MenuBidangUsahaEntity,

                {

                  bidang_usaha_id:
                    dto.bidang_usaha_id,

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
     UPDATE
  ===================================================== */

  async update(
    bidangUsahaId: string,
    dto: CreateMenuBidangUsahaDto,
  ) {

    return this.create({

      ...dto,

      bidang_usaha_id:
        bidangUsahaId,

    });

  }

  /* =====================================================
     DELETE
  ===================================================== */

  async remove(
    bidangUsahaId: string,
    menuId: string,
  ) {

    return this.repo.delete({

      bidang_usaha_id:
        bidangUsahaId,

      menu_id:
        menuId,

    });

  }

}