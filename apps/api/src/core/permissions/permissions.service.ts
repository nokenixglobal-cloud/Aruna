//=====================================================
// apps\api\src\core\permissions\permissions.service.ts
//=====================================================

import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";

import {
  InjectRepository,
} from "@nestjs/typeorm";

import {
  Repository,
} from "typeorm";

import {
  PermissionEntity,
} from "./entities/permission.entity";

import {
  CreatePermissionDto,
} from "./dto/create-permission.dto";

import {
  MenuEntity,
} from "../base-menus/entities/menu.entity";

import {
  LevelMenuEntity,
} from "../level-menus/entities/level-menu.entity";
import { isStandardPermissionAction } from "./permission-actions";

@Injectable()
export class PermissionsService {

  constructor(

    @InjectRepository(
      PermissionEntity
    )
    private readonly permissionRepo:
      Repository<PermissionEntity>,

    @InjectRepository(
      MenuEntity
    )
    private readonly menuRepo:
      Repository<MenuEntity>,

    @InjectRepository(
      LevelMenuEntity
    )
    private readonly levelMenuRepo:
      Repository<LevelMenuEntity>,

  ) {}

  /* ======================================================
     BUILD CHILD MENU TREE
     ====================================================== */

    private buildTree(

      menus: MenuEntity[],

      permissionMap:
        Map<string, any[]>,

      levelMap:
        Map<number, string>,

      parentId:
        string | null = null,

    ) {

    return menus
      .filter(
        (menu) =>
          menu.parent_id === parentId,
      )
      .map((menu) => {

        const actions =
          permissionMap.get(
            menu.key,
          ) || [];

        const children =
          this.buildTree(
            menus,
            permissionMap,
            levelMap,
            menu.id,
          );

        return {
          feature_key:
            menu.key,

          label:
            menu.label,

          level:
            menu.level,

          level_name:
            menu.level !== null
              ? (
                  levelMap.get(
                    menu.level,
                  ) ??
                  `Level ${menu.level}`
                )
              : "Tanpa Level",

          actions,

          children,
        };

      });

    }


  /* ======================================================
     GROUPED

     ROOT MENU = GROUP/CARD
     ROOT PERMISSION = ACTIONS PADA GROUP
     CHILD MENU = children
     ====================================================== */

  async findAllGrouped() {

    const [

      menus,

      permissions,

      levels,

    ] = await Promise.all([

      /* ============================
         MASTER MENUS
      ============================ */

      this.menuRepo.find({

        where: {

          is_active: true,

        },

        order: {

          order_number:
            "ASC",

        },

      }),

      /* ============================
         PERMISSIONS
      ============================ */

      this.permissionRepo.find({

        order: {

          feature_key:
            "ASC",

          action:
            "ASC",

        },

      }),

      /* ============================
         MENU LEVELS
      ============================ */

      this.levelMenuRepo.find({

        where: {

          is_active: true,

        },

        order: {

          level:
            "ASC",

        },

      }),

    ]);


    /* ====================================================
       LEVEL MAP

       contoh:

       0 => "Modul"
       1 => "Menu"
       2 => "Sub Menu"
       ==================================================== */

    const levelMap =
      new Map<number, string>();

    levels.forEach(

      (item) => {

        levelMap.set(

          item.level,

          item.name,

        );

      },

    );


    /* ====================================================
       PERMISSION MAP
       ==================================================== */

    const permissionMap =
      new Map<
        string,
        any[]
      >();


    permissions.forEach(

      (permission) => {

        if (

          !permissionMap.has(
            permission.feature_key,
          )

        ) {

          permissionMap.set(

            permission.feature_key,

            [],

          );

        }


        permissionMap

          .get(
            permission.feature_key,
          )!

          .push({

            id:
              permission.id,

            action:
              permission.action,

            is_active:
              permission.is_active,

          });

      },

    );


    /* ====================================================
       ROOT MENUS
       ==================================================== */

    const parents =
      menus.filter(

        (menu) =>

          menu.parent_id ===
          null,

      );


    /* ====================================================
      RETURN TREE
      ==================================================== */

    return parents.map((parent) => {

      const actions =
        permissionMap.get(
          parent.key,
        ) || [];

      const children =
        this.buildTree(
          menus,
          permissionMap,
          levelMap,
          parent.id,
        );

      return {

        parent_key:
          parent.key,

        parent_label:
          parent.label,

        level:
          parent.level,

        level_name:
          parent.level !== null
            ? (
                levelMap.get(
                  parent.level,
                ) ??
                `Level ${parent.level}`
              )
            : "Tanpa Level",

        actions,

        children,

      };

    });
  }


  /* ======================================================
     FLAT
     ====================================================== */

  async findAll() {

    return this.permissionRepo.find({

      order: {

        feature_key:
          "ASC",

        action:
          "ASC",

      },

    });

  }


  /* ======================================================
     CREATE
     ====================================================== */

  async create(

    dto: CreatePermissionDto,

  ) {

    const feature =
      dto.feature_key
        .trim();


    const action =
      dto.action
        .trim()
        .toLowerCase();

    if (!isStandardPermissionAction(action)) {
      throw new BadRequestException(
        "Tindakan hak akses harus salah satu dari: Lihat, Tambah, Ubah, Hapus, Setujui, atau Ekspor.",
      );
    }


    const menuExists =
      await this.menuRepo.findOneBy({

        key:
          feature,

      });


    if (!menuExists) {

      throw new NotFoundException(

        "Feature tidak ditemukan di Menu",

      );

    }


    const exists =
      await this.permissionRepo.findOneBy({

        feature_key:
          feature,

        action:
          action,

      });


    if (exists) {

      throw new ConflictException(

        "Permission sudah ada",

      );

    }


    const permission =
      this.permissionRepo.create({

        feature_key:
          feature,

        action:
          action,

        is_active:
          dto.is_active ??
          true,

      });


    return this.permissionRepo.save(

      permission,

    );

  }


  /* ======================================================
     TOGGLE
     ====================================================== */

  async toggle(

    id: number,

    isActive: boolean,

  ) {

    const permission =
      await this.permissionRepo.findOneBy({

        id,

      });


    if (!permission) {

      throw new NotFoundException(

        "Permission tidak ditemukan",

      );

    }


    permission.is_active =
      isActive;


    return this.permissionRepo.save(

      permission,

    );

  }


  /* ======================================================
     DELETE
     ====================================================== */

  async remove(

    id: number,

  ) {

    const permission =
      await this.permissionRepo.findOneBy({

        id,

      });


    if (!permission) {

      throw new NotFoundException(

        "Permission tidak ditemukan",

      );

    }


    return this.permissionRepo.remove(

      permission,

    );

  }

}
