//===========================================
// D:\aruna\apps\api\src\menu\menu.service.ts
//===========================================

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Menu } from './entities/menu.entity';
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';
import { In, IsNull } from 'typeorm';

@Injectable()
export class MenuService {
  constructor(
    @InjectRepository(Menu)
    private readonly repo: Repository<Menu>,
  ) {}

  /* ======================================================
     BASIC CRUD
  ====================================================== */

  async create(dto: CreateMenuDto) {

    let level = 0;

    if (dto.parent_id) {
      const parent = await this.repo.findOne({
        where: { id: dto.parent_id },
      });

      if (parent) {
        level = (parent.level ?? 0) + 1;
      }
    }

    const menu = this.repo.create({
      ...dto,
      level,
    });

    return this.repo.save(menu);
  }

  async findAll() {
    return this.repo.find({
      where: { is_active: true },
      order: { order_number: 'ASC' },
    });
  }

  async findOne(id: string) {
    return this.repo.findOne({ where: { id } });
  }

  async update(id: string, dto: UpdateMenuDto) {
    await this.repo.update(id, dto);
    return this.findOne(id);
  }

  async remove(id: string) {
    return this.repo.delete(id);
  }

  async getUserPermissions(userId: string) {
    return this.repo.manager.query(
      `
      SELECT p.feature_key, p.action
      FROM core.user_permissions up
      JOIN core.permissions p ON p.id = up.permission_id
      WHERE up.user_id = $1
      `,
      [userId],
    );
  }

  /* ======================================================
     PILIHAN HAK AKSES
  ====================================================== */  

  async getFullMenuTree() {
    // 1️⃣ Ambil semua menu aktif
    const menus = await this.repo.find({
      where: { is_active: true },
      order: { order_number: 'ASC' },
    });

    // 2️⃣ Buat map cepat untuk lookup parent
    const map = new Map<string, any>();

    menus.forEach(menu => {
      map.set(menu.id, {
        id: menu.id,
        parent_id: menu.parent_id,
        label: menu.label,
        key: menu.key,
        route: menu.route,
        icon: menu.icon,
        module: menu.module,
        level: menu.level,
        permission_key: menu.permission_key,
        company_type_kode: menu.company_type_kode,
        is_base_menu: menu.is_base_menu,
        is_visible: menu.is_visible,
        order_number: menu.order_number,
        children: [],
      });
    });

    // 3️⃣ Build tree
    const roots: any[] = [];

    map.forEach(menu => {
      if (menu.parent_id && map.has(menu.parent_id)) {
        map.get(menu.parent_id).children.push(menu);
      } else {
        roots.push(menu);
      }
    });

    // 4️⃣ Sort children recursively (biar konsisten)
    const sortTree = (nodes: any[]) => {
      nodes.sort((a, b) => a.order_number - b.order_number);
      nodes.forEach(n => {
        if (n.children?.length) {
          sortTree(n.children);
        }
      });
    };

    sortTree(roots);

    return roots;
  }
  /* ======================================================
     SIDEBAR ENGINE (FINAL STABLE VERSION)
  ====================================================== */

  async getMenuTree(
    modules: string[],
    permissions: string[],
    companyTypeKode?: string,
    role?: string,
  ) {  

  /* ======================================================
     1️⃣ Ambil semua menu aktif & visible
  ====================================================== */

  const menus = await this.repo.find({
    where: {
      is_active: true,
      is_visible: true,
    },
    order: { order_number: 'ASC' },
  });

  /* ======================================================
     2️⃣ Filter Company Type
  ====================================================== */

  let filtered = menus.filter(menu => {
    // Universal (berlaku untuk semua)
    if (!menu.company_type_kode) return true;

    // Khusus tipe tertentu
    return menu.company_type_kode === companyTypeKode;
  });

  /* ======================================================
     3️⃣ Filter Base Menu & Module Menu
  ====================================================== */
filtered = filtered.filter(menu => {

  // super admin / owner boleh semua base menu
  if ((role === 'super_admin' || role === 'owner') && menu.is_base_menu) {
    return true;
  }

  // parent base menu juga ikut
  const parent = menus.find(m => m.id === menu.parent_id);

  if ((role === 'super_admin' || role === 'owner') && parent?.is_base_menu) {
    return true;
  }

  // jika tidak ada module restriction
  if (!modules || modules.length === 0) return true;

  // module cocok
  if (menu.module && modules.includes(menu.module)) return true;

  // 🔥 IZINKAN CHILD DARI MODULE YANG DIIZINKAN
  if (parent && modules.includes(parent.module)) return true;

  return false;
});
  /* ======================================================
     4️⃣ Normalize Permission
  ====================================================== */

  const normalizedPermissions = permissions.map(p =>
    p.includes('.read') ? p : `${p}.read`,
  );

  /* ======================================================
     5️⃣ Filter berdasarkan Permission
  ====================================================== */
if (normalizedPermissions.length > 0) {

  filtered = filtered.filter(menu => {

    // Jika menu tidak butuh permission
    if (!menu.permission_key) return true;

    // Jika permission user cocok dengan menu
    const hasPermission = normalizedPermissions.some(p =>
      p.startsWith(menu.permission_key)
    );

    if (hasPermission) return true;

    // Jika parent menu dari menu yang diizinkan
    const hasAllowedChild = menus.some(child =>
      child.parent_id === menu.id &&
      normalizedPermissions.some(p =>
        p.startsWith(child.permission_key)
      )
    );

    return hasAllowedChild;
  });
}


/* ======================================================
   6️⃣ Build Tree (FIX LEVEL 2)
====================================================== */

const map = new Map<string, any>();

// buat map dari menu yang sudah difilter
filtered.forEach(menu => {
  map.set(menu.id, {
    id: menu.id,
    parent_id: menu.parent_id,
    label: menu.label,
    key: menu.key,
    route: menu.route,
    icon: menu.icon,
    module: menu.module,
    level: menu.level,
    permission_key: menu.permission_key,
    company_type_kode: menu.company_type_kode,
    order_number: menu.order_number,
    is_base_menu: menu.is_base_menu,
    children: [],
  });
});

// hubungkan parent-child
filtered.forEach(menu => {
  if (menu.parent_id && map.has(menu.parent_id)) {
    map.get(menu.parent_id).children.push(map.get(menu.id));
  }
});

// ambil hanya menu yang lolos filter
const tree = filtered
  .filter(menu => menu.level === 0)
  .map(menu => map.get(menu.id));

  /* ======================================================
     7️⃣ Sort Children Recursive (rapi & konsisten)
  ====================================================== */

  const sortTree = (nodes: any[]) => {
    nodes.sort((a, b) => a.order_number - b.order_number);
    nodes.forEach(n => {
      if (n.children?.length) {
        sortTree(n.children);
      }
    });
  };

  sortTree(tree);

  /* ======================================================
     8️⃣ Return hanya Level 0 (Sidebar)
  ====================================================== */

  return tree.filter(menu => menu.level === 0);
}

async getCompanyTypeByCompany(companyId: string): Promise<string | undefined> {
  const result = await this.repo.manager.query(
    `
    SELECT company_type_kode
    FROM companies.company
    WHERE id = $1
    LIMIT 1
    `,
    [companyId],
  );

  return result?.[0]?.company_type_kode;
}
}