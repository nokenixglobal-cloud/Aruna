//=====================================================================
// apps/api/src/master/bidang-usaha/bidang-usaha.service.ts
//=====================================================================

import {
  Injectable,
} from "@nestjs/common";

import {
  InjectRepository,
} from "@nestjs/typeorm";

import {
  Repository,
} from "typeorm";

import {
  BidangUsahaEntity,
} from "./entities/bidang-usaha.entity";

import {
  MenuBidangUsahaEntity,
} from "@/core/menu-bidang-usaha/entities/menu-bidang-usaha.entity";

@Injectable()
export class BidangUsahaService {

  constructor(

    @InjectRepository(
      BidangUsahaEntity,
    )
    private readonly repo:
      Repository<BidangUsahaEntity>,

    @InjectRepository(
      MenuBidangUsahaEntity,
    )
    private readonly menuBidangUsahaRepo:
      Repository<MenuBidangUsahaEntity>,

  ) {}

  /* =====================================================
     LIST
  ===================================================== */

  async findAll() {

    const bidangList =
      await this.repo.find({
        where: {
          is_active: true,
        },

        order: {
          sort_order: "ASC",
          nama: "ASC",
        },
      });

    const menuRelations =
      await this.menuBidangUsahaRepo.find();

    /* ===================================================
       GROUP MENU BY BIDANG USAHA
    =================================================== */

    const menuMap =
      new Map<
        string,
        any[]
      >();

    menuRelations.forEach(
      (relation) => {

        if (
          !relation.menu ||
          !relation.menu.is_active ||
          !relation.menu.is_visible
        ) {
          return;
        }

        const bidangId =
          relation.bidang_usaha_id;

        if (
          !menuMap.has(
            bidangId,
          )
        ) {
          menuMap.set(
            bidangId,
            [],
          );
        }

        menuMap
          .get(bidangId)!
          .push({
            id:
              relation.menu.id,

            label:
              relation.menu.label,

            key:
              relation.menu.key,

            icon:
              relation.menu.icon,

            route:
              relation.menu.route,

            module:
              relation.menu.module,

            order_number:
              relation.menu.order_number,

            level:
              relation.menu.level,

            group_name:
              relation.menu.group_name,

          });
      },
    );

    /* ===================================================
       ATTACH MENUS
    =================================================== */

    return bidangList.map(
      (bidang) => {

        const menus =
          menuMap.get(
            bidang.id,
          ) ?? [];

        menus.sort(
          (a, b) =>
            (a.order_number ?? 0) -
            (b.order_number ?? 0),
        );

        return {
          ...bidang,
          menus,
        };

      },
    );
  }

  /* =====================================================
     FIND ONE
  ===================================================== */

  async findOne(
    id: string,
  ) {

    return this.repo.findOne({
      where: {
        id,
      },
    });
  }

  /* =====================================================
     FIND BY KODE
  ===================================================== */

  async findByKode(
    kode: string,
  ) {

    return this.repo.findOne({
      where: {
        kode,
      },
    });
  }

  /* =====================================================
     CREATE
  ===================================================== */

  async create(
    data: Partial<BidangUsahaEntity>,
  ) {

    const entity =
      this.repo.create({

        kode:
          data.kode,

        nama:
          data.nama,

        keterangan:
          data.keterangan,

        icon:
          data.icon,

        sort_order:
          data.sort_order ?? 0,

        is_active:
          data.is_active ?? true,

      });

    return this.repo.save(
      entity,
    );
  }

  /* =====================================================
     UPDATE
  ===================================================== */

  async update(

    id: string,

    data: Partial<BidangUsahaEntity>,

  ) {

    await this.repo.update(

      { id },

      {

        kode:
          data.kode,

        nama:
          data.nama,

        keterangan:
          data.keterangan,

        icon:
          data.icon,

        sort_order:
          data.sort_order,

        is_active:
          data.is_active,

      },

    );

    return this.findOne(
      id,
    );
  }

  /* =====================================================
     TOGGLE
  ===================================================== */

  async toggle(

    id: string,

    is_active: boolean,

  ) {

    await this.repo.update(

      { id },

      {

        is_active,

      },

    );

    return this.findOne(
      id,
    );
  }

  /* =====================================================
     DELETE
  ===================================================== */

  async delete(
    id: string,
  ) {

    return this.repo.delete({

      id,

    });
  }

}