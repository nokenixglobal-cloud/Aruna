//==============================================================
// apps/api/src/core/menu-company-type/menu-company-type.service.ts
//==============================================================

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

import { MenuCompanyTypeEntity } from "./entities/menu-company-type.entity";
import { CreateMenuCompanyTypeDto } from "./dto/create-menu-company-type.dto";

@Injectable()
export class MenuCompanyTypeService {

  constructor(

    @InjectRepository(MenuCompanyTypeEntity)
    private readonly repo: Repository<MenuCompanyTypeEntity>,

    private readonly dataSource: DataSource,

  ) {}

  /* =====================================================
     LIST COMPANY CONFIG
  ===================================================== */

  async findAll() {

    return this.repo.manager.query(

      `
      SELECT

        mc.company_type_kode,

        ct.nama,

        COUNT(*)::int AS total_menu

      FROM core.menu_company_types mc

      JOIN settings.company_types ct

        ON ct.kode = mc.company_type_kode

      GROUP BY

        mc.company_type_kode,

        ct.nama

      ORDER BY

        ct.nama
      `,

    );

  }

  /* =====================================================
     DETAIL
  ===================================================== */

  async findOne(
    companyTypeKode: string,
  ) {

    return this.repo.find({

      where: {

        company_type_kode:
          companyTypeKode,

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
    dto: CreateMenuCompanyTypeDto,
  ) {

    return this.dataSource.transaction(

      async (manager) => {

        await manager.delete(

          MenuCompanyTypeEntity,

          {

            company_type_kode:
              dto.company_type_kode,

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

                MenuCompanyTypeEntity,

                {

                  company_type_kode:
                    dto.company_type_kode,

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
    companyTypeKode: string,
    dto: CreateMenuCompanyTypeDto,
  ) {

    return this.create({

      ...dto,

      company_type_kode:
        companyTypeKode,

    });

  }

  /* =====================================================
     DELETE
  ===================================================== */

  async remove(
    companyTypeKode: string,
    menuId: string,
  ) {

    return this.repo.delete({

      company_type_kode:
        companyTypeKode,

      menu_id:
        menuId,

    });

  }

}