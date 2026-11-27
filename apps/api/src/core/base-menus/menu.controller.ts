//==============================================
// apps/api/src/core/base-menus/menu.controller.ts
//==============================================

import {
  Controller,
  ForbiddenException,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  Req,
  Query,
  ParseUUIDPipe,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";

import { MenuService } from "./menu.service";
import { CreateMenuDto } from "./dto/create-menu.dto";
import { UpdateMenuDto } from "./dto/update-menu.dto";

/**
 * Revenue entry was consolidated into the canonical income module. Keep the
 * menu database as the source for all active navigation, while suppressing a
 * legacy duplicate entry until that old row is retired from menu management.
 */
function withoutMergedPendapatanMenu(items: any[]): any[] {
  return items
    .filter((item) => {
      const key = String(item?.key ?? "").trim().toLowerCase().replace(/_/g, "-");
      const route = String(item?.route ?? "").trim().toLowerCase().replace(/\/+$/, "");
      return key !== "pendapatan" && !/\/keuangan\/pendapatan(?:\/|$)/i.test(route);
    })
    .map((item) => ({
      ...item,
      ...(Array.isArray(item?.children)
        ? { children: withoutMergedPendapatanMenu(item.children) }
        : {}),
    }));
}

function isRestrictedCompanyStaffUser(user: any): boolean {
  const roles = Array.isArray(user?.roles) ? user.roles : [];
  const isCompanyRole = (role: any, name: string) =>
    String(role?.name ?? role?.role_name ?? "").trim().toLowerCase() === name
    && String(role?.scope ?? role?.scope_code ?? "").trim().toLowerCase() === "company";
  const hasStaffRole = roles.some((role: any) => isCompanyRole(role, "staff"))
    || (String(user?.role ?? "").trim().toLowerCase() === "staff"
      && String(user?.scope ?? "").trim().toLowerCase() === "company");
  const hasOwnerRole = roles.some((role: any) => isCompanyRole(role, "owner"))
    || (String(user?.role ?? "").trim().toLowerCase() === "owner"
      && String(user?.scope ?? "").trim().toLowerCase() === "company");

  return hasStaffRole && !hasOwnerRole;
}

function isCompanyOwnerUser(user: any): boolean {
  const roles = Array.isArray(user?.roles) ? user.roles : [];
  return roles.some((role: any) =>
    String(role?.name ?? role?.role_name ?? "").trim().toLowerCase() === "owner"
      && String(role?.scope ?? role?.scope_code ?? "").trim().toLowerCase() === "company",
  ) || (
    String(user?.role ?? "").trim().toLowerCase() === "owner"
      && String(user?.scope ?? "").trim().toLowerCase() === "company"
  );
}

@Controller("menus")
export class MenuController {

  constructor(
    private readonly service: MenuService,
  ) {}

  /** Navigation entries allowed for the authenticated System administrator. */
  @Get("system-sidebar")
  @UseGuards(AuthGuard("jwt-admin"))
  async getSystemSidebar(@Req() req: any) {
    const user = req.user;
    const isSystemAdmin = Array.isArray(user?.roles)
      && user.roles.some((role: any) => String(role?.scope ?? "").trim().toLowerCase() === "system");

    if (!user?.id || !isSystemAdmin) {
      throw new ForbiddenException("Akses menu System tidak tersedia untuk akun ini.");
    }

    return this.service.getSystemSidebar(String(user.id), user.isSuperAdmin === true);
  }

  @Get("company-route-access")
  async checkCompanyRouteAccess(
    @Req() req: any,
    @Query("route") route = "",
  ) {
    const user = req.user ?? {};
    const companyId = String(user.company_id ?? user.company?.id ?? "").trim();
    const hasCompanyScope = String(user.scope ?? "").trim().toLowerCase() === "company"
      || (Array.isArray(user.roles) && user.roles.some((role: any) =>
        String(role?.scope ?? role?.scope_code ?? "").trim().toLowerCase() === "company",
      ));
    if (!hasCompanyScope || !companyId) {
      return { isCompanyMenuRoute: false, allowed: false };
    }

    const permissions = user.id
      ? (await this.service.getUserPermissions(String(user.id))).map(
          (permission: any) => `${permission.feature_key}.${permission.action}`,
        )
      : [];
    const companyTypeKode = await this.service.getCompanyTypeByCompany(companyId);
    return this.service.checkCompanyMenuRouteAccess(
      route,
      permissions,
      companyTypeKode,
      String(user.role ?? ""),
      companyId,
    );
  }

  /* ======================================================
     SIDEBAR
     - Berdasarkan konfigurasi:
       1. Company Type
       2. Bidang Usaha
       3. Base Menu
       4. Permission
       5. Role Scope
  ====================================================== */

  @Get("sidebar")
  async getSidebar(
    @Req() req: any,
  ) {

    const userId =
      req.user?.id;

    let userPermissions: string[] = [];

    if (userId) {

      const perms =
        await this.service.getUserPermissions(
          userId,
        );

      userPermissions =
        perms.map(
          (p) =>
            `${p.feature_key}.${p.action}`,
        );

    }

    /* ====================================================
       COMPANY TYPE
       Ambil langsung dari DB
    ==================================================== */

    const companyId =
      req.user?.company_id ??
      req.user?.company?.id;

    const companyTypeKode =
      companyId
        ? await this.service.getCompanyTypeByCompany(
            companyId,
          )
        : undefined;

    /* ====================================================
       ROLE SCOPE
       
       Jika user memiliki salah satu role dengan
       scope = company, maka sidebar company aktif.

       Tidak bergantung hanya pada primary scope.
    ==================================================== */

    const hasCompanyScope =
      Array.isArray(req.user?.roles) &&
      req.user.roles.some(
        (role: any) =>
          String(role?.scope ?? "")
            .trim()
            .toLowerCase() === "company",
      );

    const roleScope =
      hasCompanyScope
        ? "company"
        : String(
            req.user?.scope ?? "",
          )
            .trim()
            .toLowerCase();

    // A STAFF account only receives Company/Unit navigation after Team Access
    // grants at least one explicit permission. An empty permission list must
    // never be treated as unrestricted access for STAFF.
    // Unit access must not implicitly expose the Company's navigation. Unit
    // menus are loaded separately for the specific Unit the user can access.
    if (isRestrictedCompanyStaffUser(req.user) && userPermissions.length === 0) {
      return {
        companyMenus: [],
      };
    }
         
    /* ====================================================
       BIDANG USAHA USER
       Ambil semua bidang usaha dari seluruh unit user
    ==================================================== */

    const userUnits =
      Array.isArray(
        req.user?.units,
      )
        ? req.user.units
        : Array.isArray(
            req.user?.company?.units,
          )
          ? req.user.company.units
          : [];

    const bidangUsahaIds =
      userUnits
        .map(
          (unit: any) =>
            unit?.bidang_usaha_id ??
            unit?.bidang_usaha?.id,
        )
        .filter(
          (
            id: any,
          ): id is string =>
            !!id,
        );

    /* ====================================================
       MENU MAP

       Karena user dapat memiliki lebih dari satu
       bidang usaha, menu dari setiap bidang usaha
       digabung berdasarkan ID.
    ==================================================== */

    const menuMap =
      new Map<string, any>();

    /* ====================================================
       TANPA BIDANG USAHA
    ==================================================== */

    if (
      bidangUsahaIds.length === 0
    ) {

      const menus =
        await this.service.getMenuTree(
          userPermissions,
          companyTypeKode,
          undefined,
          req.user?.role,
          roleScope,
          companyId,
        );

      return {
        companyMenus: roleScope === "company"
          ? withoutMergedPendapatanMenu(menus)
          : menus,
      };
    }

    /* ====================================================
       MENU PER BIDANG USAHA
    ==================================================== */

    for (
      const bidangUsahaId
      of bidangUsahaIds
    ) {

        const menus =
          await this.service.getMenuTree(
            userPermissions,
            companyTypeKode,
            bidangUsahaId,
            req.user?.role,
            roleScope,
            companyId,
          );

      const mergeTree =
        (nodes: any[]) => {

          for (
            const menu
            of nodes
          ) {

            if (
              !menu?.id
            ) {
              continue;
            }

            const menuId =
              String(menu.id);

            /* ==========================================
               ROOT MENU
            ========================================== */

            if (
              !menuMap.has(
                menuId,
              )
            ) {

              menuMap.set(
                menuId,
                {
                  ...menu,
                  children: [],
                },
              );

            }

            const target =
              menuMap.get(
                menuId,
              );

            /* ==========================================
               CHILDREN
            ========================================== */

            if (
              Array.isArray(
                menu.children,
              )
            ) {

              const childMap =
                new Map<
                  string,
                  any
                >();

              for (
                const child
                of target.children ?? []
              ) {

                if (
                  !child?.id
                ) {
                  continue;
                }

                childMap.set(
                  String(child.id),
                  child,
                );
              }

              for (
                const child
                of menu.children
              ) {

                if (
                  !child?.id
                ) {
                  continue;
                }

                const childId =
                  String(child.id);

                if (
                  !childMap.has(
                    childId,
                  )
                ) {

                  childMap.set(
                    childId,
                    {
                      ...child,
                      children:
                        Array.isArray(
                          child.children,
                        )
                          ? child.children
                          : [],
                    },
                  );

                }

              }

              target.children =
                Array.from(
                  childMap.values(),
                );

            }
          }
        };

      mergeTree(
        menus,
      );
    }

    /* ====================================================
       RETURN
    ==================================================== */

    const mergedMenus = Array.from(menuMap.values());
    return {
      companyMenus: roleScope === "company"
        ? withoutMergedPendapatanMenu(mergedMenus)
        : mergedMenus,
    };
  }

  /** Sidebar Tenant: menu Tenant global + menu bidang usaha tenant aktif. */
  @Get("sidebar/tenant/:tenantId")
  async getTenantSidebar(
    @Param("tenantId", new ParseUUIDPipe()) tenantId: string,
    @Req() req: any,
  ) {
    const sessionTenantId = String(
      req.user?.tenant_id ?? req.user?.tenant?.id ?? "",
    );

    if (!sessionTenantId || sessionTenantId !== tenantId) {
      throw new ForbiddenException("Akses sidebar tenant tidak valid.");
    }

    return this.service.getTenantMenuTree(tenantId);
  }

  /* ======================================================
     SIDEBAR BY ACTIVE UNIT
     - Bidang usaha diambil dari unit aktif
  ====================================================== */

  @Get("sidebar/units")
  async getSidebarUnits(@Req() req: any) {
    const userId = req.user?.id;
    const companyId = req.user?.company_id ?? req.user?.company?.id;
    if (!userId || !companyId) return [];

    const restrictedStaff = isRestrictedCompanyStaffUser(req.user);
    const isCompanyPlacement = req.user?.is_company_placement === true;
    const isCompanyOwner = isCompanyOwnerUser(req.user);

    return this.service.getSidebarUnits(
      String(userId),
      String(companyId),
      {
        includeAllCompanyUnits: !restrictedStaff && (isCompanyPlacement || isCompanyOwner),
        directUnitUuid: req.user?.unit_uuid ?? null,
      },
    );
  }

  @Get("sidebar/:unitUuid/unit")
  async getUnitSidebar(
    @Param("unitUuid", new ParseUUIDPipe()) unitUuid: string,
    @Req() req: any,
  ) {
    const userId = req.user?.id;
    const companyId = req.user?.company_id ?? req.user?.company?.id;
    if (!userId || !companyId) return [];

    const isStaff = isRestrictedCompanyStaffUser(req.user);
    const unitPermissions = await this.service.getUserUnitPermissions(
      String(userId),
      String(companyId),
      unitUuid,
    );
    // A Unit is visible only when this STAFF account has explicit permissions
    // for that exact Unit. Owners and other privileged roles retain configured
    // Unit navigation.
    if (isStaff && unitPermissions.length === 0) return [];

    const companyTypeKode = await this.service.getCompanyTypeByCompany(String(companyId));
    return this.service.getAuthorizedUnitMenuTree(
      unitUuid,
      String(companyId),
      unitPermissions.map((permission: any) => `${permission.feature_key}.${permission.action}`),
      companyTypeKode,
      req.user?.role,
    );
  }

  @Get("sidebar/:unitUuid")
  async getSidebarByUnit(
    @Param(
      "unitUuid",
      new ParseUUIDPipe(),
    )
    unitUuid: string,

    @Req() req: any,
  ) {

    const userId =
      req.user?.id;

    let userPermissions: string[] = [];

    if (userId) {

      const perms =
        await this.service.getUserPermissions(
          userId,
        );

      userPermissions =
        perms.map(
          (p) =>
            `${p.feature_key}.${p.action}`,
        );
    }

    /* ====================================================
       COMPANY TYPE
    ==================================================== */

    const companyId =
      req.user?.company_id ??
      req.user?.company?.id;

    let scopedUnitPermissions: string[] = [];
    if (userId && companyId) {
      const unitPermissions = await this.service.getUserUnitPermissions(
        String(userId),
        String(companyId),
        unitUuid,
      );
      scopedUnitPermissions = unitPermissions.map((permission: any) => `${permission.feature_key}.${permission.action}`);
    }

    const companyTypeKode =
      companyId
        ? await this.service.getCompanyTypeByCompany(
            companyId,
          )
        : undefined;

    /* ====================================================
       ROLE SCOPE
       
       Jangan hanya menggunakan req.user.scope.
       Cek seluruh roles[] karena satu user bisa memiliki
       beberapa role dengan scope berbeda.
    ==================================================== */

    const hasCompanyScope =
      Array.isArray(req.user?.roles) &&
      req.user.roles.some(
        (role: any) =>
          String(role?.scope ?? "")
            .trim()
            .toLowerCase() === "company",
      );

    const roleScope =
      hasCompanyScope
        ? "company"
        : String(
            req.user?.scope ?? "",
          )
            .trim()
            .toLowerCase();

    if (isRestrictedCompanyStaffUser(req.user) && scopedUnitPermissions.length === 0) {
      return [];
    }

            
    /* ====================================================
       MENU ACTIVE UNIT
    ==================================================== */

    return this.service.getMenuTreeByUnit(
      unitUuid,
      userPermissions,
      companyTypeKode,
      req.user?.role,
      roleScope,
      scopedUnitPermissions,
    );
  }

  /* ======================================================
     BASIC CRUD
  ====================================================== */

  @Post()
  create(
    @Body()
    dto: CreateMenuDto,
  ) {

    return this.service.create(
      dto,
    );
  }

  @Get()
  findAll() {

    return this.service.findAll();
  }

  @Get("all")
  getAllMenus() {

    return this.service.getFullMenuTree();
  }

  @Get(":id")
  findOne(
    @Param(
      "id",
      new ParseUUIDPipe(),
    )
    id: string,
  ) {

    return this.service.findOne(
      id,
    );
  }

  @Put(":id")
  update(
    @Param(
      "id",
      new ParseUUIDPipe(),
    )
    id: string,

    @Body()
    dto: UpdateMenuDto,
  ) {

    return this.service.update(
      id,
      dto,
    );
  }

  @Delete(":id")
  remove(
    @Param(
      "id",
      new ParseUUIDPipe(),
    )
    id: string,
  ) {

    return this.service.remove(
      id,
    );
  }
}
