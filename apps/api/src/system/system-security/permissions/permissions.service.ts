//================================================================================
// D:\aruna\apps\api\src\system\system-security\permissions\permissions.service.ts
//================================================================================

import {
  Injectable,
  ConflictException,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { PermissionEntity } from "./entity/permission.entity";
import { CreatePermissionDto } from "./dto/create-permission.dto";
import { MenuEntity } from "../menus/entity/menu.entity";

@Injectable()
export class PermissionsService {
  constructor(
    @InjectRepository(PermissionEntity)
    private readonly permissionRepo: Repository<PermissionEntity>,

    @InjectRepository(MenuEntity)
    private readonly menuRepo: Repository<MenuEntity>,
  ) {}

  private buildTree(
    menus: MenuEntity[],
    permissionMap: Map<string, any[]>,
    parentId: string | null = null,
  ) {
    return menus
      .filter((m) => m.parent_id === parentId)
      .map((menu) => ({
        feature_key: menu.key,
        label: menu.label,
        actions: permissionMap.get(menu.key) || [],
        children: this.buildTree(menus, permissionMap, menu.id),
      }));
  }  
  /* ======================================================
     GROUPED (OPTIMIZED & UI READY)
  ====================================================== */
async findAllGrouped() {
  const [menus, permissions] = await Promise.all([
    this.menuRepo.find({
      where: { is_active: true },
      order: { order_number: "ASC" },
    }),
    this.permissionRepo.find({
      order: { action: "ASC" },
    }),
  ]);

  const permissionMap = new Map<string, any[]>();

  permissions.forEach((p) => {
    if (!permissionMap.has(p.feature_key)) {
      permissionMap.set(p.feature_key, []);
    }
    permissionMap.get(p.feature_key)!.push({
      id: p.id,
      action: p.action,
      is_active: p.is_active,
    });
  });

const parents = menus.filter((m) => m.parent_id === null);

  return parents.map((parent) => ({
    parent_key: parent.key,
    parent_label: parent.label,
    children: this.buildTree(menus, permissionMap, parent.id),
  }));
}

  /* ======================================================
     FLAT
  ====================================================== */
  async findAll() {
    return this.permissionRepo.find({
      order: {
        feature_key: "ASC",
        action: "ASC",
      },
    });
  }

  /* ======================================================
     CREATE
  ====================================================== */
  async create(dto: CreatePermissionDto) {
    const feature = dto.feature_key.trim();
    const action = dto.action.trim().toLowerCase();

    const menuExists = await this.menuRepo.findOneBy({
      key: feature,
    });

    if (!menuExists) {
      throw new NotFoundException("Feature tidak ditemukan di Menu");
    }

    const exists = await this.permissionRepo.findOneBy({
      feature_key: feature,
      action,
    });

    if (exists) {
      throw new ConflictException("Permission sudah ada");
    }

    const permission = this.permissionRepo.create({
      feature_key: feature,
      action,
      is_active: true,
    });

    return this.permissionRepo.save(permission);
  }

  /* ======================================================
     TOGGLE
  ====================================================== */
  async toggle(id: number, isActive: boolean) {
    const permission = await this.permissionRepo.findOneBy({ id });

    if (!permission) {
      throw new NotFoundException("Permission tidak ditemukan");
    }

    permission.is_active = isActive;
    return this.permissionRepo.save(permission);
  }

  /* ======================================================
     DELETE
  ====================================================== */
  async remove(id: number) {
    const permission = await this.permissionRepo.findOneBy({ id });

    if (!permission) {
      throw new NotFoundException("Permission tidak ditemukan");
    }

    return this.permissionRepo.remove(permission);
  }
}