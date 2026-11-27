//======================================================
// apps/web/components/sidebar-tenant/SidebarTenantUtils.ts
//======================================================

import type {
  SidebarTenantMenuGroup,
  SidebarTenantMenuItem,
} from "./types";

/* =====================================================
   GROUP LABEL
===================================================== */

const SIDEBAR_OVERVIEW_GROUP = "Overview";

/* =====================================================
   HELPERS
===================================================== */

function normalizeId(
  value:
    | string
    | number
    | null
    | undefined,
): string {
  return String(value ?? "").trim();
}

function getOrderNumber(
  menu: SidebarTenantMenuItem,
): number {
  const orderNumber = Number(
    menu.order_number,
  );

  return Number.isFinite(orderNumber)
    ? orderNumber
    : 9999;
}

function isVisibleMenu(
  menu: SidebarTenantMenuItem,
): boolean {
  return (
    menu.is_visible !== false &&
    menu.is_active !== false
  );
}

/**
 * Root menu adalah menu yang tidak
 * memiliki parent.
 *
 * Nilai berikut dianggap root:
 *
 * - null
 * - undefined
 * - ""
 * - "0"
 */
function isRootMenu(
  menu: SidebarTenantMenuItem,
): boolean {
  const parentId =
    normalizeId(menu.parent_id);

  return (
    parentId === "" ||
    parentId === "0"
  );
}

function sortMenusByLabel(
  menus: SidebarTenantMenuItem[],
): SidebarTenantMenuItem[] {
  return [...menus].sort(
    (first, second) => {
      const labelDifference =
        first.label.localeCompare(
          second.label,
          "id",
          {
            sensitivity: "base",
          },
        );

      if (labelDifference !== 0) {
        return labelDifference;
      }

      return normalizeId(
        first.id,
      ).localeCompare(
        normalizeId(second.id),
      );
    },
  );
}

/* =====================================================
   TENANT ROOT MENUS
===================================================== */

/**
 * Mengambil menu root berdasarkan
 * parent_id.
 *
 * Tidak menggunakan field level.
 */
export function getSidebarTenantRootMenus(
  menus: SidebarTenantMenuItem[],
): SidebarTenantMenuItem[] {
  return sortMenusByLabel(
    menus.filter(
      (menu) =>
        isRootMenu(menu) &&
        isVisibleMenu(menu),
    ),
  );
}

/* =====================================================
   TENANT CHILD MENUS
===================================================== */

/**
 * Mengambil child berdasarkan:
 *
 * child.parent_id === parent.id
 *
 * Tidak menggunakan field level.
 */
export function getSidebarTenantChildMenus(
  menus: SidebarTenantMenuItem[],
  parentId:
    | string
    | number,
): SidebarTenantMenuItem[] {
  const normalizedParentId =
    normalizeId(parentId);

  return sortMenusByLabel(
    menus.filter(
      (menu) =>
        isVisibleMenu(menu) &&
        normalizeId(menu.parent_id) ===
          normalizedParentId,
    ),
  );
}

/* =====================================================
   BUILD TENANT MENU TREE
===================================================== */

/**
 * Membentuk tree menu secara recursive.
 *
 * Contoh:
 *
 * Menu level 2
 * ├── Menu level 3
 * ├── Menu level 3
 * └── Menu level 3
 *
 * Jika children tidak kosong, maka
 * SidebarTenantItem akan menampilkan chevron.
 */
export function buildSidebarTenantMenuTree(
  menus: SidebarTenantMenuItem[],
): SidebarTenantMenuItem[] {
  /**
   * DashboardProvider mengirim menu tenant
   * sebagai tree (root menu sudah berisi
   * children), sedangkan sebagian pemanggil
   * lain dapat memberikan daftar datar.
   * Ratakan dulu agar relasi parent_id tetap
   * bisa diproses dengan cara yang sama.
   */
  const flattenedMenus: SidebarTenantMenuItem[] = [];
  const visited = new Set<string>();

  const flatten = (
    items: SidebarTenantMenuItem[],
  ) => {
    for (const item of items) {
      const id = normalizeId(item.id);

      // Hindari duplikasi apabila data berisi
      // parent dan child sekaligus dalam input.
      if (!visited.has(id)) {
        visited.add(id);
        flattenedMenus.push({
          ...item,
          children: [],
        });
      }

      if (item.children?.length) {
        flatten(item.children);
      }
    }
  };

  flatten(menus);

  const visibleMenus = flattenedMenus.filter(
    isVisibleMenu,
  );

  const buildChildren = (
    parentId:
      | string
      | number,
    visitedIds: Set<string>,
  ): SidebarTenantMenuItem[] => {
    const normalizedParentId =
      normalizeId(parentId);

    /*
     * Mencegah infinite recursion
     * jika terdapat parent_id yang saling
     * menunjuk membentuk cycle.
     */
    if (
      visitedIds.has(
        normalizedParentId,
      )
    ) {
      return [];
    }

    const nextVisitedIds =
      new Set(visitedIds);

    nextVisitedIds.add(
      normalizedParentId,
    );

    const children =
      getSidebarTenantChildMenus(
        visibleMenus,
        parentId,
      );

    return children.map((child) => ({
      ...child,
      children: buildChildren(
        child.id,
        nextVisitedIds,
      ),
    }));
  };

  const rootMenus =
    getSidebarTenantRootMenus(
      visibleMenus,
    );

  return rootMenus.map((rootMenu) => ({
    ...rootMenu,
    children: buildChildren(
      rootMenu.id,
      new Set<string>(),
    ),
  }));
}

/* =====================================================
   BUILD SIDEBAR MENU GROUPS
===================================================== */

/**
 * Menu root dengan order_number 1 masuk grup Overview.
 * Root menu lain tetap tampil tanpa judul grup.
 * Child tetap berada di bawah menu parent masing-masing.
 */
export function buildSidebarTenantMenuGroups(
  menus: SidebarTenantMenuItem[],
): SidebarTenantMenuGroup[] {
  const menuTree = buildSidebarTenantMenuTree(menus);
  if (!menuTree.length) return [];

  const orderedMenus = [...menuTree].sort((first, second) => {
    const orderDifference = getOrderNumber(first) - getOrderNumber(second);
    if (orderDifference !== 0) return orderDifference;

    const labelDifference = first.label.localeCompare(second.label, "id", {
      sensitivity: "base",
    });
    return labelDifference || normalizeId(first.id).localeCompare(normalizeId(second.id));
  });

  const overviewMenus = orderedMenus.filter((menu) => getOrderNumber(menu) === 1);
  const otherMenus = orderedMenus.filter((menu) => getOrderNumber(menu) !== 1);
  const groups: SidebarTenantMenuGroup[] = [];

  if (overviewMenus.length) {
    groups.push({
      key: "sidebar-group-overview",
      label: SIDEBAR_OVERVIEW_GROUP,
      order: 1,
      menus: overviewMenus,
    });
  }

  if (otherMenus.length) {
    groups.push({
      key: "sidebar-menus-ungrouped",
      label: null,
      order: 2,
      menus: otherMenus,
    });
  }

  return groups;
}

/* =====================================================
   FIND MENU
===================================================== */

export function findSidebarTenantMenu(
  menus: SidebarTenantMenuItem[],
  menuId:
    | string
    | number,
): SidebarTenantMenuItem | null {
  const targetId =
    normalizeId(menuId);

  for (const menu of menus) {
    if (
      normalizeId(menu.id) === targetId
    ) {
      return menu;
    }

    const foundChild =
      findSidebarTenantMenu(
        menu.children ?? [],
        menuId,
      );

    if (foundChild) {
      return foundChild;
    }
  }

  return null;
}

/* =====================================================
   BUILD ROUTE
===================================================== */

export function buildTenantRoute(
  route:
    | string
    | null
    | undefined,
  contextUuid?: string,
): string {
  if (!route) {
    return "/";
  }

  const contextPlaceholders = [":contextUuid", ":contexUuid"];
  if (!contextPlaceholders.some((placeholder) => route.includes(placeholder))) {
    return route;
  }

  if (!contextUuid) {
    return route;
  }

  return contextPlaceholders.reduce(
    (result, placeholder) => result.replaceAll(placeholder, contextUuid),
    route,
  );
}
