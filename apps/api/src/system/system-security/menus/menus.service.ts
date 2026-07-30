//==========================================================
// apps\api\src\system\system-security\menus\menus.service.ts
//==========================================================

import {
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, DataSource } from "typeorm";

import { MenuEntity } from "./entity/menu.entity";
import { PermissionEntity } from "../permissions/entity/permission.entity";
import { CreateMenuDto } from "./dto/create-menu.dto";

@Injectable()
export class MenusService {
  constructor(
    @InjectRepository(MenuEntity)
    private readonly menuRepo: Repository<MenuEntity>,

    @InjectRepository(PermissionEntity)
    private readonly permissionRepo: Repository<PermissionEntity>,

    private readonly dataSource: DataSource
  ) {}

  /* ================= FIND ALL ================= */
  findAll() {
    return this.menuRepo.find({
      order: { order_number: "ASC" },
    });
  }

  /* ================= CREATE MENU + AUTO PERMISSION ================= */
  async create(dto: CreateMenuDto) {
    return this.dataSource.transaction(async (manager) => {
      const menuRepository =
        manager.getRepository(MenuEntity);
      const permissionRepository =
        manager.getRepository(PermissionEntity);

      // 1️⃣ CREATE MENU
      const menu = menuRepository.create({
        label: dto.label,
        key: dto.key,
        permission_key: dto.permission_key,
        route: dto.route,
        module: dto.module,
        parent_id: dto.parent_id ?? null,
        level: dto.level,
        group_name: dto.group_name,
        is_base_menu: dto.is_base_menu,
        is_visible: dto.is_visible,
        order_number: dto.order_number ?? 0,
        company_type_kode: dto.company_type_kode ?? null,
        is_active: true,
      });

      const savedMenu = await menuRepository.save(menu);

      // 2️⃣ AUTO GENERATE CRUD PERMISSIONS (NO DUPLICATE)
      const actions = ["read", "create", "update", "delete"];

      for (const action of actions) {
        const existing = await permissionRepository.findOne({
          where: {
            feature_key: dto.permission_key,
            action,
          },
        });

        if (!existing) {
          const permission =
            permissionRepository.create({
              feature_key: dto.permission_key,
              action,
              is_active: true,
            });

          await permissionRepository.save(permission);
        }
      }

      return savedMenu;
    });
  }

	async update(id: string, body: any) {
		const menu = await this.menuRepo.findOne({ where: { id } });
		if (!menu) throw new NotFoundException("Menu tidak ditemukan");

		Object.assign(menu, body);

		return this.menuRepo.save(menu);
	}

  /* ================= REMOVE ================= */
  async remove(id: string) {
    const menu = await this.menuRepo.findOne({
      where: { id },
    });

    if (!menu)
      throw new NotFoundException(
        "Menu tidak ditemukan"
      );

    return this.menuRepo.remove(menu);
  }
}