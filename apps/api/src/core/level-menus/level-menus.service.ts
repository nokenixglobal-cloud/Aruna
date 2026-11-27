//======================================================
// apps/api/src/core/level-menus/level-menus.service.ts
//======================================================

import {

  Injectable,

  BadRequestException,

} from "@nestjs/common";

import {

  InjectRepository,

} from "@nestjs/typeorm";

import {

  Repository,

} from "typeorm";

import {

  LevelMenuEntity,

} from "./entities/level-menu.entity";

import {

  MenuEntity,

} from "../base-menus/entities/menu.entity";

import {

  CreateLevelMenuDto,

} from "./dto/create-level-menu.dto";

/* =====================================================
   SERVICE
===================================================== */

@Injectable()

export class LevelMenusService {

  constructor(

    @InjectRepository(
      LevelMenuEntity,
    )
    private readonly repo:
      Repository<LevelMenuEntity>,

    @InjectRepository(
      MenuEntity,
    )
    private readonly menuRepo:
      Repository<MenuEntity>,

  ) {}

  /* =====================================================
     GET ALL
  ===================================================== */

  async findAll() {

    return this.repo.find({

      order: {

        level: "ASC",

      },

    });

  }

  /* =====================================================
     CREATE
  ===================================================== */

  async create(
    dto: CreateLevelMenuDto,
  ) {

    const exists =
      await this.repo.findOne({

        where: {

          level:
            dto.level,

        },

      });

    if (exists) {

      throw new BadRequestException(

        `Level ${dto.level} sudah ada.`,

      );

    }

    const entity =
      this.repo.create({

        ...dto,

        is_active: true,

      });

    return this.repo.save(
      entity,
    );

  }

  /* =====================================================
     DELETE
  ===================================================== */

  async remove(
    level: number,
  ) {

    const totalMenu =
      await this.menuRepo.count({

        where: {

          level,

        },

      });

    if (totalMenu > 0) {

      throw new BadRequestException(

        `Level ${level} masih memiliki ${totalMenu} menu.`,

      );

    }

    await this.repo.delete({

      level,

    });

    return {

      success: true,

      message:
        `Level ${level} berhasil dihapus.`,

    };

  }

}