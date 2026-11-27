//============================================================
// apps/api/src/core/base-menus/menu.service.ts
//============================================================

import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { MenuEntity } from './entities/menu.entity';
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';
import { CompanyUnitEntity } from '../../company-units/entities/company-units.entity';

@Injectable()
export class MenuService {
  constructor(
    @InjectRepository(MenuEntity)
    private readonly repo: Repository<MenuEntity>,

    @InjectRepository(CompanyUnitEntity)
    private readonly companyUnitRepo: Repository<CompanyUnitEntity>,
  ) {}

  //============================================================
  // BASIC CRUD
  //============================================================

  async create(dto: CreateMenuDto) {
    const level = dto.level ?? 0;
    const key = String(dto.key ?? '').trim();
    const permissionKey = String(dto.permission_key ?? '').trim();

    const existing = await this.repo.findOne({
      where: [
        { key },
        { permission_key: permissionKey },
      ],
    });

    if (existing) {
      const sameMenu = existing.key === key
        && existing.permission_key === permissionKey
        && String(existing.parent_id ?? '') === String(dto.parent_id ?? '')
        && String(existing.route ?? '') === String(dto.route ?? '')
        && existing.label === dto.label;

      if (sameMenu) return existing;

      const duplicateField = existing.key === key ? 'Key' : 'Permission Key';
      const duplicateValue = existing.key === key ? key : permissionKey;
      throw new ConflictException(`${duplicateField} "${duplicateValue}" sudah digunakan oleh menu "${existing.label}". Gunakan nilai unik atau edit menu tersebut.`);
    }

    const menu = this.repo.create({
      ...dto,
      key,
      permission_key: permissionKey,
      parent_id: dto.parent_id ?? null,
      level,
    });

    try {
      return await this.repo.save(menu);
    } catch (error: any) {
      // Handle concurrent submissions without leaking a raw PostgreSQL error.
      if (error?.code === '23505') {
        throw new ConflictException('Key atau Permission Key menu sudah digunakan. Muat ulang daftar menu, lalu gunakan key yang unik.');
      }
      throw error;
    }
  }

  async findAll() {
    return this.repo.find({
      where: { is_active: true },
      order: { order_number: 'ASC' },
    });
  }

  async findOne(id: string) {
    return this.repo.findOne({
      where: { id },
    });
  }

  async update(id: string, dto: UpdateMenuDto) {
    const updateData: Partial<MenuEntity> = { ...dto };

    if (dto.parent_id) {
      updateData.parent_id = dto.parent_id;
      updateData.level = dto.level ?? 0;
    } else if (dto.parent_id === null) {
      updateData.parent_id = null;
      updateData.level = dto.level ?? 0;
    } else if (dto.level !== undefined) {
      updateData.level = dto.level;
    }

    await this.repo.update(id, updateData);

    return this.findOne(id);
  }

  async remove(id: string) {
    return this.repo.delete(id);
  }

  //============================================================
  // USER PERMISSIONS
  //============================================================

  async getUserPermissions(userId: string) {
    return this.repo.manager.query(
      `
        SELECT
          p.feature_key,
          p.action
        FROM core.user_permissions up
        JOIN core.permissions p
          ON p.id = up.permission_id
        WHERE up.user_id = $1
      `,
      [userId],
    );
  }

  async checkCompanyMenuRouteAccess(
    route: string,
    permissions: string[],
    companyTypeKode: string | undefined,
    role: string | undefined,
    companyId: string | undefined,
  ): Promise<{ isCompanyMenuRoute: boolean; allowed: boolean }> {
    const normalize = (value: string) => {
      const clean = value.split(/[?#]/, 1)[0].trim().replace(/\\+/g, "/").replace(/\/+$/, "").toLowerCase();
      return clean.startsWith("/") ? clean : `/${clean}`;
    };
    const requestedPath = normalize(route);
    const isUuid = (value: string) =>
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
    if (!requestedPath.startsWith("/dashboard/") || requestedPath === "/dashboard") {
      return { isCompanyMenuRoute: false, allowed: false };
    }

    const companyMenuRoutes = await this.repo.manager.query(
      `SELECT DISTINCT m.route
       FROM core.menus m
       WHERE m.is_active = true
         AND m.is_visible = true
         AND m.route IS NOT NULL
         AND TRIM(m.route) <> ''
         AND (
           m.company_type_kode IS NOT NULL
           OR EXISTS (
             SELECT 1
             FROM core.menu_company_types mct
             WHERE mct.menu_id = m.id
           )
           OR EXISTS (
             SELECT 1
             FROM master.addon_modules am
             WHERE am.is_active = true
               AND LOWER(TRIM(am.module_key)) = LOWER(TRIM(m.module))
           )
         )`,
    );
    const routeMatches = (candidate: string, path: string) => {
      const candidateSegments = normalize(candidate).split("/").filter(Boolean);
      const pathSegments = normalize(path).split("/").filter(Boolean);
      // A configured `/dashboard` parent is structural only. It must not
      // grant access to sibling company modules such as
      // `/dashboard/cooperative-profile`.
      const candidateModuleRoot = candidateSegments[0] === "dashboard"
        ? candidateSegments[1]
        : undefined;
      const requestedModuleRoot = pathSegments[0] === "dashboard"
        ? pathSegments[1]
        : undefined;
      if (!candidateModuleRoot || !requestedModuleRoot
        || candidateModuleRoot.startsWith(":")
        || candidateModuleRoot !== requestedModuleRoot) {
        return false;
      }
      if (pathSegments.length < candidateSegments.length) return false;
      return candidateSegments.every((segment, index) =>
        segment.startsWith(":") || segment === pathSegments[index],
      );
    };
    const isCompanyMenuRoute = (companyMenuRoutes ?? []).some((menu: any) => {
      const menuRoute = String(menu.route ?? "").trim();
      if (!menuRoute) return false;
      const root = normalize(menuRoute).split("/").filter(Boolean)[1] ?? "";
      return Boolean(root && !root.startsWith(":") && !isUuid(root)
        && routeMatches(menuRoute, requestedPath));
    });
    if (!isCompanyMenuRoute) {
      return { isCompanyMenuRoute: false, allowed: false };
    }

    const configuredTree = await this.getCompanyMenuTree(
      permissions,
      companyTypeKode,
      role,
      "company",
      companyId,
    );
    const allowed = (items: any[]): boolean => items.some((item) => {
      const itemRoute = String(item?.route ?? "").trim();
      const isConfigured = item?.is_company_type_menu_configured === true
        || item?.is_company_addon_active === true;
      return (isConfigured && itemRoute && routeMatches(itemRoute, requestedPath))
        || (Array.isArray(item?.children) && allowed(item.children));
    });

    return { isCompanyMenuRoute: true, allowed: allowed(configuredTree) };
  }

  async getUserUnitPermissions(userId: string, companyId: string, unitUuid: string) {
    return this.repo.manager.query(
      `
      SELECT DISTINCT p.feature_key, p.action
      FROM core.user_unit_permissions uup
      INNER JOIN core.permissions p ON p.id = uup.permission_id AND p.is_active = true
      INNER JOIN companies.company_units cu
        ON cu.unit_uuid = uup.unit_uuid AND cu.company_id = uup.company_id
      WHERE uup.user_id = $1::uuid
        AND uup.company_id = $2::uuid
        AND uup.unit_uuid = $3::uuid
      `,
      [userId, companyId, unitUuid],
    );
  }

  async getUserUnitPermissionsForCompany(userId: string, companyId: string) {
    return this.repo.manager.query(
      `
      SELECT DISTINCT p.feature_key, p.action
      FROM core.user_unit_permissions uup
      INNER JOIN core.permissions p ON p.id = uup.permission_id AND p.is_active = true
      WHERE uup.user_id = $1::uuid AND uup.company_id = $2::uuid
      `,
      [userId, companyId],
    );
  }

  async getAuthorizedUnitMenuTree(
    unitUuid: string,
    companyId: string,
    permissions: string[],
    companyTypeKode?: string,
    role?: string,
  ) {
    const unit = await this.companyUnitRepo.findOne({
      where: { unit_uuid: unitUuid, company_id: companyId },
    });
    if (!unit) return [];

    return this.getUnitMenuTree(
      permissions,
      companyTypeKode,
      unit.bidang_usaha_id ? String(unit.bidang_usaha_id) : undefined,
      role,
    );
  }

  async getSidebarUnits(
    userId: string,
    companyId: string,
    access: {
      includeAllCompanyUnits: boolean;
      directUnitUuid?: string | null;
    },
  ) {
    const units = await this.companyUnitRepo.find({
      where: { company_id: companyId },
      relations: ["bidang_usaha"],
      order: { unit_name: "ASC" },
    });
    let visibleUnits = units;

    if (!access.includeAllCompanyUnits) {
      const grants: Array<{ unit_uuid: string }> = await this.repo.manager.query(
        `
          SELECT DISTINCT cu.unit_uuid
          FROM core.user_unit_permissions uup
          INNER JOIN companies.company_units cu
            ON cu.unit_uuid = uup.unit_uuid
           AND cu.company_id = uup.company_id
          INNER JOIN core.permissions p
            ON p.id = uup.permission_id
           AND p.is_active = true
          WHERE uup.user_id = $1::uuid
            AND uup.company_id = $2::uuid
          ORDER BY cu.unit_uuid
        `,
        [userId, companyId],
      );
      const allowedIds = new Set(grants.map((grant) => String(grant.unit_uuid)));
      if (access.directUnitUuid) {
        allowedIds.add(String(access.directUnitUuid));
      }
      visibleUnits = units.filter((unit) => allowedIds.has(String(unit.unit_uuid)));
    }

    // The sidebar navigates with `id`; expose the dashboard context UUID there.
    return visibleUnits.map((unit) => ({
      ...unit,
      id: String(unit.unit_uuid),
    }));
  }

  //============================================================
  // FULL MENU TREE
  //============================================================

  async getFullMenuTree() {
    const menus = await this.repo.find({
      where: { is_active: true },
      order: { order_number: 'ASC' },
    });

    return this.buildMenuTree(
      menus,
      new Set<string>(),
      new Set<string>(),
    );
  }

  /**
   * System navigation is derived from the configured System menu tree and
   * the active user's System-scope role grants. Structural parents are kept
   * only to preserve hierarchy; a route is returned only when read is granted.
   */
  async getSystemSidebar(userId: string, isSuperAdmin: boolean) {
    const rows: Array<any> = await this.repo.manager.query(
      `
        WITH RECURSIVE configured_tree(menu_id) AS (
          SELECT ms.menu_id
          FROM core.menu_system ms
          UNION
          SELECT current_menu.parent_id
          FROM core.menus current_menu
          INNER JOIN configured_tree child ON child.menu_id = current_menu.id
          WHERE current_menu.parent_id IS NOT NULL
        )
        SELECT
          m.id,
          m.parent_id,
          m.label,
          m.description,
          m.key,
          m.permission_key,
          m.route,
          m.icon,
          m.level,
          m.module,
          m.group_name,
          m.order_number,
          CASE
            WHEN $2::boolean THEN TRUE
            WHEN m.route IS NULL OR BTRIM(m.route) = '' THEN TRUE
            ELSE EXISTS (
              SELECT 1
              FROM core.user_roles ur
              INNER JOIN core.roles r
                ON r.id = ur.role_id AND r.is_active = TRUE
              INNER JOIN core.role_scopes rs
                ON rs.id = r.scope_id AND rs.is_active = TRUE
              INNER JOIN core.role_permissions rp
                ON rp.role_id = r.id
              INNER JOIN core.permissions p
                ON p.id = rp.permission_id AND p.is_active = TRUE
              WHERE ur.user_id = $1::uuid
                AND LOWER(TRIM(rs.name)) = 'system'
                AND LOWER(TRIM(p.action)) = 'read'
                AND LOWER(TRIM(p.feature_key)) = LOWER(TRIM(m.permission_key))
            )
          END AS can_read
        FROM core.menus m
        WHERE m.is_active = TRUE
          AND m.is_visible = TRUE
          AND (
            (
              EXISTS (SELECT 1 FROM core.menu_system)
              AND m.id IN (SELECT menu_id FROM configured_tree)
            )
            OR (
              NOT EXISTS (SELECT 1 FROM core.menu_system)
              AND $2::boolean = TRUE
              AND COALESCE(m.route, '') LIKE '/admin/%'
            )
          )
        ORDER BY m.order_number ASC, m.label ASC
      `,
      [userId, isSuperAdmin],
    );

    const nodes = new Map<string, any>();
    for (const row of rows) {
      const rawRoute = String(row.route ?? '').trim();
      const route = rawRoute
        ? (rawRoute.startsWith('/') ? rawRoute : `/${rawRoute}`)
        : null;
      nodes.set(String(row.id), {
        id: String(row.id),
        parent_id: row.parent_id ? String(row.parent_id) : null,
        label: row.label,
        description: row.description || null,
        key: row.key,
        permission_key: row.permission_key,
        route,
        icon: row.icon || null,
        level: row.level,
        module: row.module,
        group_name: row.group_name || 'main',
        order_number: Number(row.order_number ?? 0),
        can_read: row.can_read === true,
        children: [],
      });
    }

    const roots: any[] = [];
    for (const node of nodes.values()) {
      const parent = node.parent_id ? nodes.get(node.parent_id) : null;
      if (parent) parent.children.push(node);
      else roots.push(node);
    }

    const prune = (items: any[]): any[] => items
      .map((node) => {
        node.children = prune(node.children);
        if (!node.can_read && node.children.length === 0) return null;
        // A parent without its own grant stays as a non-clickable hierarchy label.
        if (!node.can_read) node.route = null;
        delete node.can_read;
        return node;
      })
      .filter(Boolean);

    return prune(roots);
  }

  //============================================================
  // NORMALIZE PERMISSIONS
  //============================================================

  private normalizePermissions(
    permissions: string[],
  ): string[] {
    if (!Array.isArray(permissions)) {
      return [];
    }

    return permissions
      .filter(
        permission =>
          permission !== null &&
          permission !== undefined,
      )
      .map(permission =>
        String(permission)
          .trim()
          .toLowerCase(),
      )
      .filter(permission =>
        permission.length > 0,
      )
      .map(permission =>
        permission.endsWith('.read')
          ? permission
          : `${permission}.read`,
      );
  }

  //============================================================
  // MENU HAS PERMISSION
  //============================================================

  private menuHasPermission(
    menu: MenuEntity,
    normalizedPermissions: string[],
  ): boolean {
    if (!menu.permission_key) {
      return true;
    }

    if (normalizedPermissions.length === 0) {
      return true;
    }

    const permissionKey =
      String(menu.permission_key)
        .trim()
        .toLowerCase();

    if (!permissionKey) {
      return true;
    }

    return normalizedPermissions.some(
      permission =>
        permission === permissionKey ||
        permission.startsWith(
          `${permissionKey}.`,
        ),
    );
  }

  //============================================================
  // FILTER MENU BY PERMISSION
  //============================================================

  private filterMenusByPermission(
    menus: MenuEntity[],
    permissions: string[],
  ): MenuEntity[] {
    const normalizedPermissions =
      this.normalizePermissions(
        permissions,
      );

    if (
      normalizedPermissions.length === 0
    ) {
      return [...menus];
    }

    const menuMap =
      new Map<string, MenuEntity>();

    menus.forEach(menu => {
      menuMap.set(
        String(menu.id),
        menu,
      );
    });

    const allowedIds =
      new Set<string>();

    menus.forEach(menu => {
      if (
        this.menuHasPermission(
          menu,
          normalizedPermissions,
        )
      ) {
        allowedIds.add(
          String(menu.id),
        );
      }
    });

    let changed = true;

    while (changed) {
      changed = false;

      for (const menu of menus) {
        const menuId =
          String(menu.id);

        if (
          !allowedIds.has(menuId)
        ) {
          continue;
        }

        if (!menu.parent_id) {
          continue;
        }

        const parentId =
          String(menu.parent_id);

        if (
          !menuMap.has(parentId)
        ) {
          continue;
        }

        if (
          !allowedIds.has(parentId)
        ) {
          allowedIds.add(parentId);
          changed = true;
        }
      }
    }

    return menus.filter(menu =>
      allowedIds.has(
        String(menu.id),
      ),
    );
  }

  //============================================================
  // EXPAND DESCENDANTS
  //
  // KHUSUS COMPANY.
  //============================================================

  private expandDescendants(
    menus: MenuEntity[],
    configuredIds: Set<string>,
  ): Set<string> {
    const expanded =
      new Set<string>(
        configuredIds,
      );

    let changed = true;

    while (changed) {
      changed = false;

      for (const menu of menus) {
        const menuId =
          String(menu.id);

        if (
          expanded.has(menuId)
        ) {
          continue;
        }

        if (!menu.parent_id) {
          continue;
        }

        const parentId =
          String(menu.parent_id);

        if (
          expanded.has(parentId)
        ) {
          expanded.add(menuId);
          changed = true;
        }
      }
    }

    return expanded;
  }

  //============================================================
  // ADD ALL PARENTS
  //
  // KHUSUS inheritance ke atas.
  //============================================================

  private addAllParents(
    menus: MenuEntity[],
    menuIds: Set<string>,
  ): Set<string> {
    const result =
      new Set<string>(menuIds);

    let changed = true;

    while (changed) {
      changed = false;

      for (const menu of menus) {
        const menuId =
          String(menu.id);

        if (
          !result.has(menuId)
        ) {
          continue;
        }

        if (!menu.parent_id) {
          continue;
        }

        const parentId =
          String(menu.parent_id);

        if (
          result.has(parentId)
        ) {
          continue;
        }

        const parentExists =
          menus.some(
            candidate =>
              String(candidate.id) ===
              parentId,
          );

        if (parentExists) {
          result.add(parentId);
          changed = true;
        }
      }
    }

    return result;
  }

  //============================================================
  // BUILD MENU TREE
  //============================================================

  private buildMenuTree(
    menus: MenuEntity[],
    companyMenuIds: Set<string>,
    unitMenuIds: Set<string>,
  ): any[] {
    const map =
      new Map<string, any>();

    menus.forEach(menu => {
      const menuId =
        String(menu.id);

      let menuScope:
        | 'company'
        | 'unit'
        | 'base'
        | null = null;

      if (
        companyMenuIds.has(menuId)
      ) {
        menuScope = 'company';
      } else if (
        unitMenuIds.has(menuId)
      ) {
        menuScope = 'unit';
      } else if (
        menu.is_base_menu === true
      ) {
        menuScope = 'base';
      }

      map.set(
        menuId,
        {
          id: menu.id,
          parent_id: menu.parent_id,
          label: menu.label,
          key: menu.key,
          route: menu.route,
          icon: menu.icon,
          module: menu.module,
          level: menu.level,
          permission_key:
            menu.permission_key,
          company_type_kode:
            menu.company_type_kode,
          order_number:
            menu.order_number,
          is_base_menu:
            menu.is_base_menu,
          is_visible:
            menu.is_visible,
          description:
            (menu as any)
              .description ?? null,
          desc:
            (menu as any)
              .desc ?? null,
          menu_scope:
            menuScope,
          children: [],
        },
      );
    });

    menus.forEach(menu => {
      if (!menu.parent_id) {
        return;
      }

      const parent =
        map.get(
          String(menu.parent_id),
        );

      const child =
        map.get(
          String(menu.id),
        );

      if (parent && child) {
        parent.children.push(child);
      }
    });

    const tree =
      menus
        .filter(
          menu =>
            !menu.parent_id &&
            map.has(
              String(menu.id),
            ),
        )
        .map(menu =>
          map.get(
            String(menu.id),
          ),
        );

    const sortTree =
      (nodes: any[]) => {
        nodes.sort(
          (a, b) =>
            (a.order_number ?? 0) -
            (b.order_number ?? 0),
        );

        nodes.forEach(node => {
          if (
            Array.isArray(
              node.children,
            ) &&
            node.children.length > 0
          ) {
            sortTree(
              node.children,
            );
          }
        });
      };

    sortTree(tree);

    return tree;
  }

  //============================================================
  // GET COMPANY CONFIGURED IDS
  //============================================================

  private async getCompanyConfiguredIds(
    companyTypeKode: string,
  ): Promise<Set<string>> {
    const result =
      await this.repo.manager.query(
        `
          SELECT DISTINCT
            m.id AS menu_id
          FROM core.menus m
          INNER JOIN core.menu_company_types mct
            ON mct.menu_id = m.id
          WHERE
            m.is_active = true
            AND m.is_visible = true
            AND mct.company_type_kode = $1
        `,
        [companyTypeKode],
      );

    return new Set<string>(
      result.map(
        (row: any) =>
          String(row.menu_id),
      ),
    );
  }

  //============================================================
  // GET UNIT CONFIGURED IDS
  //============================================================

  private async getUnitConfiguredIds(
    bidangUsahaId: string,
    companyTypeKode?: string,
  ): Promise<Set<string>> {
    if (!bidangUsahaId) {
      return new Set<string>();
    }

    let result: any[];

    if (companyTypeKode) {
      result =
        await this.repo.manager.query(
          `
            SELECT DISTINCT
              m.id AS menu_id
            FROM core.menus m
            INNER JOIN core.menu_bidang_usaha mbu
              ON mbu.menu_id = m.id
            WHERE
              m.is_active = true
              AND m.is_visible = true
              AND mbu.bidang_usaha_id = $1
              AND (
                m.company_type_kode = $2
                OR m.company_type_kode IS NULL
              )
          `,
          [
            bidangUsahaId,
            companyTypeKode,
          ],
        );
    } else {
      result =
        await this.repo.manager.query(
          `
            SELECT DISTINCT
              m.id AS menu_id
            FROM core.menus m
            INNER JOIN core.menu_bidang_usaha mbu
              ON mbu.menu_id = m.id
            WHERE
              m.is_active = true
              AND m.is_visible = true
              AND mbu.bidang_usaha_id = $1
          `,
          [bidangUsahaId],
        );
    }

    return new Set<string>(
      result.map(
        (row: any) =>
          String(row.menu_id),
      ),
    );
  }


  /** Tenant navigation is the shared Tenant base menu plus the Tenant's business-field menus. */
  async getTenantMenuTree(tenantId: string) {
    const tenantRows = await this.repo.manager.query(
      `SELECT bidang_usaha_id FROM core.tenants WHERE id = $1::uuid LIMIT 1`,
      [tenantId],
    );
    const bidangUsahaId = tenantRows[0]?.bidang_usaha_id
      ? String(tenantRows[0].bidang_usaha_id)
      : undefined;

    const menus = await this.repo.find({
      where: { is_active: true, is_visible: true },
      order: { order_number: 'ASC' },
    });
    const globalRows = await this.repo.manager.query(
      `SELECT mt.menu_id
       FROM core.menu_tenant mt
       INNER JOIN core.menus m ON m.id = mt.menu_id
       WHERE m.is_active = true AND m.is_visible = true`,
    );
    const globalIds = new Set<string>(
      globalRows.map((row: { menu_id: string }) => String(row.menu_id)),
    );
    const businessIds = bidangUsahaId
      ? await this.getUnitConfiguredIds(bidangUsahaId)
      : new Set<string>();
    const configuredIds = new Set<string>([
      ...globalIds,
      ...businessIds,
    ]);
    const completeIds = this.addAllParents(menus, configuredIds);
    const filteredMenus = menus.filter((menu) =>
      completeIds.has(String(menu.id)),
    );

    const tree = this.buildMenuTree(
      filteredMenus,
      new Set<string>(),
      new Set<string>(),
    );

    const pruneToConfiguredIds = (nodes: any[]): any[] => nodes
      .filter((node) => completeIds.has(String(node.id)))
      .map((node) => ({
        ...node,
        children: pruneToConfiguredIds(node.children ?? []),
      }));
    const configuredTree = pruneToConfiguredIds(tree);

    // Keep the sidebar tree limited to the effective menu IDs. Also mark
    // omitted child routes so route access can block those exact subtrees.
    const annotateConfiguredTree = (nodes: any[]) => nodes.map((node) => {
      const configuredChildIds = new Set(
        (node.children ?? []).map((child: any) => String(child.id)),
      );
      const unconfiguredChildRoutes = menus
        .filter((candidate) => String(candidate.parent_id ?? "") === String(node.id)
          && !configuredChildIds.has(String(candidate.id)))
        .map((candidate) => String(candidate.route ?? "").trim())
        .filter(Boolean);
      return {
        ...node,
        unconfigured_child_routes: unconfiguredChildRoutes,
        children: annotateConfiguredTree(node.children ?? []),
      };
    });

    return annotateConfiguredTree(configuredTree);
  }

  //============================================================
  // GET ACTIVE ADDON MODULE KEYS
  //
  // Addon tidak dikonfigurasi melalui:
  // - company_types
  // - bidang_usaha
  //
  // Addon berdiri sendiri berdasarkan:
  // companies.company_addon_modules
  //        ↓
  // master.addon_modules
  //============================================================

  private async getCompanyAddonModuleKeys(
    companyId?: string,
  ): Promise<Set<string>> {

    if (!companyId) {
      return new Set<string>();
    }

    const result =
      await this.repo.manager.query(
        `
          SELECT DISTINCT
            LOWER(TRIM(am.module_key)) AS module_key
          FROM companies.company_addon_modules cam
          INNER JOIN master.addon_modules am
            ON am.id = cam.addon_module_id
          WHERE
            cam.company_id = $1::uuid
            AND cam.is_active = true
            AND am.is_active = true
            AND am.module_key IS NOT NULL
            AND TRIM(am.module_key) <> ''
        `,
        [companyId],
      );

    return new Set<string>(
      result
        .map(
          (row: any) =>
            String(
              row.module_key ?? '',
            )
              .trim()
              .toLowerCase(),
        )
        .filter(Boolean),
    );
  }


//============================================================
// GET ADDON MENU IDS
//
// Menu addon masuk ke COMPANY TREE berdasarkan:
//
// companies.company_addon_modules
//        ↓
// master.addon_modules.module_key
//        ↓
// core.menus.module
//
// Addon tidak menggunakan:
// - company_type
// - bidang_usaha
//============================================================

private async getCompanyAddonMenuIds(
  companyId?: string,
): Promise<Set<string>> {

  if (!companyId) {
    return new Set<string>();
  }

  const result =
    await this.repo.manager.query(
      `
        SELECT DISTINCT
          m.id AS menu_id
        FROM core.menus m
        INNER JOIN master.addon_modules am
          ON LOWER(TRIM(am.module_key))
             =
             LOWER(TRIM(m.module))
        LEFT JOIN companies.company_addon_modules cam
          ON cam.addon_module_id = am.id
         AND cam.company_id = $1::uuid
        WHERE
          am.is_active = true
          AND cam.is_active = true
          AND m.is_active = true
          AND m.is_visible = true
          AND m.module IS NOT NULL
          AND TRIM(m.module) <> ''
      `,
      [companyId],
    );

  return new Set<string>(
    result.map(
      (row: any) =>
        String(row.menu_id),
    ),
  );
}


  //============================================================
  // FILTER MENU BY ADDON MODULE
  //
  // Jika menu.module = "approvals-center"
  // maka company harus memiliki addon:
  //
  // master.addon_modules.module_key
  // = "approvals-center"
  //
  // Menu tanpa module / module "base" tetap tampil.
  //============================================================

  private filterMenusByAddon(
    menus: MenuEntity[],
    addonModuleKeys: Set<string>,
  ): MenuEntity[] {

    if (!Array.isArray(menus)) {
      return [];
    }

    /*
     * Jika tidak ada addon aktif,
     * hanya menu yang bukan addon yang boleh tampil.
     */
    const filtered =
      menus.filter(menu => {

        const moduleKey =
          String(
            menu.module ?? '',
          )
            .trim()
            .toLowerCase();

        /*
         * Menu base / kosong tidak membutuhkan addon.
         */
        if (
          !moduleKey ||
          moduleKey === 'base'
        ) {
          return true;
        }

        /*
         * Menu module hanya tampil jika
         * addon module tersebut aktif di company.
         */
        return addonModuleKeys.has(
          moduleKey,
        );
      });

    return filtered;
  }

  private async isApprovalAddonActive(companyId?: string): Promise<boolean> {
    if (!companyId) return false;
    const rows = await this.repo.manager.query(
      `SELECT EXISTS (
         SELECT 1
         FROM companies.company_addon_modules cam
         INNER JOIN master.addon_modules am ON am.id = cam.addon_module_id
         WHERE cam.company_id = $1::uuid
           AND cam.is_active = TRUE
           AND am.is_active = TRUE
           AND LOWER(TRIM(am.module_key)) = 'approvals-center'
       ) AS active`,
      [companyId],
    );
    return rows?.[0]?.active === true;
  }

  //============================================================
  // GET CROSS-LEVEL MENU IDS
  //
  // DINAMIS.
  //
  // Tidak hardcode Employee.
  //
  // Cross-level:
  //   level = 3
  //   parent_id = NULL
  //   is_base_menu = false
  //
  // Hanya digunakan untuk COMPANY scope.
  //============================================================

  private async getCrossLevelMenuIds(): Promise<Set<string>> {
    const result =
      await this.repo.manager.query(
        `
          SELECT
            id AS menu_id
          FROM core.menus
          WHERE
            is_active = true
            AND is_visible = true
            AND level = 3
            AND parent_id IS NULL
            AND is_base_menu = false
        `,
      );

    return new Set<string>(
      result.map(
        (row: any) =>
          String(row.menu_id),
      ),
    );
  }

  //============================================================
  // COMPANY MENU TREE
  //
  // COMPANY:
  //
  // menu_company_types
  //        ↓
  // cross-level jika scope company
  //        ↓
  // expand descendant
  //        ↓
  // add parent
  //        ↓
  // permission
  //============================================================

  async getCompanyMenuTree(
    permissions: string[],
    companyTypeKode?: string,
    role?: string,
    roleScope?: string,
    companyId?: string,
  ) {
    if (!companyTypeKode) {
      return [];
    }

    const menus =
      await this.repo.find({
        where: {
          is_active: true,
          is_visible: true,
        },
        order: {
          order_number: 'ASC',
        },
      });

    const configuredIds =
      await this.getCompanyConfiguredIds(
        companyTypeKode,
      );

    // Keep the exact company-type selection distinguishable from menus that
    // are added through cross-level access or company add-ons. Descendants of
    // a selected menu and their parent nodes remain part of that selection.
    const companyTypeMenuIds = this.addAllParents(
      menus,
      this.expandDescendants(menus, configuredIds),
    );

    const addonMenuIds =
      await this.getCompanyAddonMenuIds(
        companyId,
      );
    const companyAddonTreeIds = this.addAllParents(
      menus,
      this.expandDescendants(menus, addonMenuIds),
    );

    const normalizedRoleScope =
      roleScope
        ?.trim()
        .toLowerCase();

    //==========================================================
    // CROSS-LEVEL
    //
    // Hanya COMPANY scope.
    // Tidak hardcode nama menu.
    //==========================================================

    const crossLevelIds =
      normalizedRoleScope === 'company'
        ? await this.getCrossLevelMenuIds()
        : new Set<string>();



    //==========================================================
    // COMPANY SEED
    //==========================================================

    const companySeedIds =
      new Set<string>([
        ...configuredIds,
        ...crossLevelIds,
        ...addonMenuIds,
      ]);

    //==========================================================
    // EXPAND DESCENDANTS
    //==========================================================

    const expandedIds =
      this.expandDescendants(
        menus,
        companySeedIds,
      );

    //==========================================================
    // ADD PARENTS
    //==========================================================

    const completeIds =
      this.addAllParents(
        menus,
        expandedIds,
      );

    //==========================================================
    // FILTER
    //==========================================================

    let filtered =
      menus.filter(menu =>
        completeIds.has(
          String(menu.id),
        ),
      );

    //==========================================================
    // PERMISSION
    //==========================================================

    filtered =
      this.filterMenusByPermission(
        filtered,
        permissions,
      );

    //==========================================================
    // BUILD
    //==========================================================

    const filteredIds =
      new Set<string>(
        filtered.map(menu =>
          String(menu.id),
        ),
      );

    const tree = this.buildMenuTree(
      filtered,

      new Set<string>(
        Array.from(
          completeIds,
        ).filter(
          (id: string) =>
            filteredIds.has(id),
        ),
      ),

      new Set<string>(),
    );

    const approvalAddonActive = await this.isApprovalAddonActive(companyId);
    const markLockedApprovalConfig = (items: any[]): any[] => items.map((item) => {
      const moduleKey = String(item.module ?? '').trim().toLowerCase();
      const route = String(item.route ?? '').trim().toLowerCase();
      return {
        ...item,
        is_locked: moduleKey === 'approvals-center'
          && route.includes('/approval-config')
          && !approvalAddonActive,
        children: markLockedApprovalConfig(Array.isArray(item.children) ? item.children : []),
      };
    });

    const markCompanyTypeMenus = (items: any[]): any[] => items.map((item) => ({
      ...item,
      is_company_type_menu_configured: companyTypeMenuIds.has(String(item.id)),
      is_company_addon_active: companyAddonTreeIds.has(String(item.id)),
      children: markCompanyTypeMenus(Array.isArray(item.children) ? item.children : []),
    }));

    return markLockedApprovalConfig(markCompanyTypeMenus(tree));
  }

  //============================================================
  // UNIT MENU TREE
  //
  // UNIT:
  //
  // menu_bidang_usaha
  //       ↓
  // exact configured menu
  //       ↓
  // parent ke atas
  //       ↓
  // permission
  //
  // CROSS-LEVEL TIDAK MASUK.
  //============================================================

  async getUnitMenuTree(
    permissions: string[],
    companyTypeKode?: string,
    bidangUsahaId?: string,
    role?: string,
  ) {






    if (!bidangUsahaId) {
      return [];
    }

    const menus =
      await this.repo.find({
        where: {
          is_active: true,
          is_visible: true,
        },
        order: {
          order_number: 'ASC',
        },
      });

    const configuredUnitIds =
      await this.getUnitConfiguredIds(
        bidangUsahaId,
        companyTypeKode,
      );

    //==========================================================
    // UNIT:
    // hanya configured + parent.
    //
    // TIDAK cross-level.
    //==========================================================

    const completeUnitIds =
      this.addAllParents(
        menus,
        new Set<string>(
          configuredUnitIds,
        ),
      );

    let filtered =
      menus.filter(menu =>
        completeUnitIds.has(
          String(menu.id),
        ),
      );

    filtered =
      this.filterMenusByPermission(
        filtered,
        permissions,
      );

    const filteredIds =
      new Set<string>(
        filtered.map(menu =>
          String(menu.id),
        ),
      );

    return this.buildMenuTree(
      filtered,

      new Set<string>(),

      new Set<string>(
        Array.from(
          completeUnitIds,
        ).filter(
          (id: string) =>
            filteredIds.has(id),
        ),
      ),
    );
  }

  //============================================================
  // SIDEBAR ENGINE
  //
  // BASE + COMPANY + UNIT
  //============================================================

  async getMenuTree(
    permissions: string[],
    companyTypeKode?: string,
    bidangUsahaId?: string,
    role?: string,
    roleScope?: string,
    companyId?: string,
  ) {






    //==========================================================
    // LOAD ALL MENU
    //==========================================================

    const menus =
      await this.repo.find({
        where: {
          is_active: true,
          is_visible: true,
        },
        order: {
          order_number: 'ASC',
        },
      });

    //==========================================================
    // ROLE
    //==========================================================

    const normalizedRole =
      role
        ?.trim()
        .toLowerCase();

    const normalizedRoleScope =
      roleScope
        ?.trim()
        .toLowerCase();

    //==========================================================
    // COMPANY IDS
    //
    // WAJIB dideklarasikan.
    //==========================================================

    let companyIds =
      new Set<string>();
    let companyTypeMenuIds =
      new Set<string>();
    let companyAddonMenuIds =
      new Set<string>();

    if (companyTypeKode) {

      const companyConfigured =
        await this.getCompanyConfiguredIds(
          companyTypeKode,
        );

      companyTypeMenuIds = this.addAllParents(
        menus,
        this.expandDescendants(menus, companyConfigured),
      );

      const crossLevelIds =
        normalizedRoleScope === 'company'
          ? await this.getCrossLevelMenuIds()
          : new Set<string>();

      //========================================================
      // ADDON MENU
      //
      // Menu addon diambil berdasarkan companyId.
      // Contoh:
      // company memiliki addon "approvals-center"
      // maka menu dengan module "approvals-center"
      // masuk ke COMPANY menu.
      //========================================================

      const addonMenuIds =
        await this.getCompanyAddonMenuIds(
          companyId,
        );
      companyAddonMenuIds = this.addAllParents(
        menus,
        this.expandDescendants(menus, addonMenuIds),
      );

      //========================================================
      // COMPANY SEED
      //========================================================

      const companySeedIds =
        new Set<string>([
          ...companyConfigured,
          ...crossLevelIds,
          ...addonMenuIds,
        ]);

      //========================================================
      // COMPANY TREE
      //========================================================

      companyIds =
        this.addAllParents(
          menus,
          this.expandDescendants(
            menus,
            companySeedIds,
          ),
        );



    }

    //==========================================================
    // UNIT IDS
    //
    // UNIT TIDAK mengambil cross-level.
    //==========================================================

    let unitIds =
      new Set<string>();

    if (bidangUsahaId) {

      const unitConfigured =
        await this.getUnitConfiguredIds(
          bidangUsahaId,
          companyTypeKode,
        );

      unitIds =
        this.addAllParents(
          menus,
          unitConfigured,
        );
    }

    //==========================================================
    // BASE IDS
    //
    // OWNER / SUPER_ADMIN:
    // hanya base menu.
    //
    // Tidak disamakan dengan cross-level.
    //==========================================================

    const baseIds =
      new Set<string>();

    if (
      normalizedRole === 'super_admin' ||
      normalizedRole === 'owner'
    ) {
      menus.forEach(menu => {
        if (
          menu.is_base_menu === true
        ) {
          baseIds.add(
            String(menu.id),
          );
        }
      });
    }

    //==========================================================
    // FINAL IDS
    //==========================================================

    const finalIds =
      new Set<string>();

    companyIds.forEach(
      (id: string) =>
        finalIds.add(id),
    );

    unitIds.forEach(
      (id: string) =>
        finalIds.add(id),
    );

    baseIds.forEach(
      (id: string) =>
        finalIds.add(id),
    );

    //==========================================================
    // FILTER
    //==========================================================

    let filtered =
      menus.filter(menu =>
        finalIds.has(
          String(menu.id),
        ),
      );

    //==========================================================
    // PERMISSION
    //==========================================================

    filtered =
      this.filterMenusByPermission(
        filtered,
        permissions,
      );

    
    //==========================================================
    // FILTERED IDS
    //==========================================================

    const filteredIds =
      new Set<string>(
        filtered.map(menu =>
          String(menu.id),
        ),
      );

    //==========================================================
    // BUILD
    //==========================================================

    const tree =
      this.buildMenuTree(
        filtered,

        new Set<string>(
          Array.from(
            companyIds,
          ).filter(
            (id: string) =>
              filteredIds.has(id),
          ),
        ),

        new Set<string>(
          Array.from(
            unitIds,
          ).filter(
            (id: string) =>
              filteredIds.has(id),
          ),
        ),
      );


    const markCompanyTypeMenus = (items: any[]): any[] => items.map((item) => ({
      ...item,
      is_company_type_menu_configured: companyTypeMenuIds.has(String(item.id)),
      is_company_addon_active: companyAddonMenuIds.has(String(item.id)),
      children: markCompanyTypeMenus(Array.isArray(item.children) ? item.children : []),
    }));

    return markCompanyTypeMenus(tree);
  }

  //============================================================
  // SIDEBAR BY ACTIVE UNIT
  //
  // COMPANY + UNIT + BASE
  //============================================================

  async getMenuTreeByUnit(
    unitUuid: string,
    permissions: string[],
    companyTypeKode?: string,
    role?: string,
    roleScope?: string,
    unitPermissions?: string[],
  ) {






    //==========================================================
    // 1. ACTIVE UNIT
    //==========================================================

    const unit =
      await this.companyUnitRepo.findOne({
        where: {
          unit_uuid: unitUuid,
        },
      });

    if (!unit) {
      console.error(
        '[MENU] Company Unit tidak ditemukan:',
        unitUuid,
      );

      return {
        unit: null,
        menus: [],
      };
    }

    //==========================================================
    // 2. BIDANG USAHA
    //==========================================================

    const bidangUsahaId =
      unit.bidang_usaha_id
        ? String(
            unit.bidang_usaha_id,
          )
        : undefined;

    //==========================================================
    // 3. RESOLVE COMPANY TYPE
    //==========================================================

    let resolvedCompanyTypeKode =
      companyTypeKode;

    if (
      !resolvedCompanyTypeKode &&
      unit.company_id
    ) {
      resolvedCompanyTypeKode =
        await this.getCompanyTypeByCompany(
          String(
            unit.company_id,
          ),
        );
    }

    //==========================================================
    // 4. COMPANY TREE
    //
    // Cross-level akan diproses di sini jika
    // role scope = company.
    //==========================================================

    const companyMenus =
      await this.getCompanyMenuTree(
        permissions,
        resolvedCompanyTypeKode,
        role,
        roleScope,
        unit.company_id
          ? String(unit.company_id)
          : undefined,
      );

    //==========================================================
    // 5. UNIT TREE
    //
    // Cross-level TIDAK diproses di sini.
    //==========================================================

    const unitMenus =
      await this.getUnitMenuTree(
        unitPermissions ?? permissions,
        resolvedCompanyTypeKode,
        bidangUsahaId,
        role,
      );

    //==========================================================
    // 6. BASE MENU
    //
    // OWNER / SUPER_ADMIN hanya base menu.
    //==========================================================

    const normalizedRole =
      role
        ?.trim()
        .toLowerCase();

    let baseMenus: any[] = [];

    if (
      normalizedRole === 'super_admin' ||
      normalizedRole === 'owner'
    ) {
      const allMenus =
        await this.repo.find({
          where: {
            is_active: true,
            is_visible: true,
            is_base_menu: true,
          },
          order: {
            order_number: 'ASC',
          },
        });

      const filteredBase =
        this.filterMenusByPermission(
          allMenus,
          permissions,
        );

      baseMenus =
        this.buildMenuTree(
          filteredBase,
          new Set<string>(),
          new Set<string>(),
        );
    }

    //==========================================================
    // 7. MERGE TREE
    //==========================================================

    const mergeMenuTrees = (
      companyTree: any[],
      unitTree: any[],
      baseTree: any[],
    ): any[] => {

      const rootMap =
        new Map<string, any>();

      const cloneMenu =
        (menu: any): any => ({
          ...menu,

          children:
            Array.isArray(
              menu.children,
            )
              ? menu.children.map(
                  cloneMenu,
                )
              : [],
        });

      const mergeNode =
        (
          target: any,
          source: any,
        ) => {

          if (
            !Array.isArray(
              target.children,
            )
          ) {
            target.children = [];
          }

          if (
            !Array.isArray(
              source.children,
            )
          ) {
            return;
          }

          for (
            const sourceChild
            of source.children
          ) {

            const sourceChildId =
              String(
                sourceChild.id,
              );

            const existingChild =
              target.children.find(
                (child: any) =>
                  String(
                    child.id,
                  ) ===
                  sourceChildId,
              );

            if (existingChild) {

              if (
                existingChild.menu_scope ===
                  null &&
                sourceChild.menu_scope
              ) {
                existingChild.menu_scope =
                  sourceChild.menu_scope;
              }

              if (
                !existingChild.label &&
                sourceChild.label
              ) {
                existingChild.label =
                  sourceChild.label;
              }

              if (
                !existingChild.route &&
                sourceChild.route
              ) {
                existingChild.route =
                  sourceChild.route;
              }

              if (
                !existingChild.icon &&
                sourceChild.icon
              ) {
                existingChild.icon =
                  sourceChild.icon;
              }

              if (
                !existingChild.description &&
                sourceChild.description
              ) {
                existingChild.description =
                  sourceChild.description;
              }

              mergeNode(
                existingChild,
                sourceChild,
              );

            } else {

              target.children.push(
                cloneMenu(
                  sourceChild,
                ),
              );
            }
          }

          target.children.sort(
            (
              a: any,
              b: any,
            ) =>
              (a.order_number ?? 0) -
              (b.order_number ?? 0),
          );
        };

      const insertRoot =
        (menu: any) => {

          const menuId =
            String(menu.id);

          const existing =
            rootMap.get(
              menuId,
            );

          if (existing) {
            mergeNode(
              existing,
              menu,
            );
          } else {
            rootMap.set(
              menuId,
              cloneMenu(menu),
            );
          }
        };

      for (
        const menu
        of companyTree
      ) {
        insertRoot(menu);
      }

      for (
        const menu
        of unitTree
      ) {
        insertRoot(menu);
      }

      for (
        const menu
        of baseTree
      ) {
        insertRoot(menu);
      }

      const merged =
        Array.from(
          rootMap.values(),
        );

      const sortTree =
        (nodes: any[]) => {

          nodes.sort(
            (
              a: any,
              b: any,
            ) =>
              (a.order_number ?? 0) -
              (b.order_number ?? 0),
          );

          nodes.forEach(
            node => {
              if (
                Array.isArray(
                  node.children,
                ) &&
                node.children.length > 0
              ) {
                sortTree(
                  node.children,
                );
              }
            },
          );
        };

      sortTree(merged);

      return merged;
    };

    //==========================================================
    // 8. MERGE
    //==========================================================

    const menus =
      mergeMenuTrees(
        companyMenus,
        unitMenus,
        baseMenus,
      );

    //==========================================================
    // 9. RETURN
    //==========================================================

    return {
      unit,
      menus,
    };
  }

  //============================================================
  // GET COMPANY TYPE
  //============================================================

  async getCompanyTypeByCompany(
    companyId: string,
  ): Promise<string | undefined> {
    if (!companyId) {
      return undefined;
    }

    const result =
      await this.repo.manager.query(
        `
          SELECT
            company_type_kode
          FROM companies.company
          WHERE id = $1
          LIMIT 1
        `,
        [companyId],
      );

    const companyTypeKode =
      result?.[0]
        ?.company_type_kode;


    return companyTypeKode
      ? String(
          companyTypeKode,
        )
      : undefined;
  }
}
