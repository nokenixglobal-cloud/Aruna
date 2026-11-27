//======================================================
// apps/web/components/sidebar-tenant/types.ts
//======================================================

import type {
  DashboardTenant,
  DashboardMenu,
} from "@/app/dashboard/_core/types";

/* =====================================================
   SHARED TYPES
===================================================== */

export type SidebarTenant =
  DashboardTenant;

/**
 * Tipe menu sidebar tenant. Hanya root dengan order_number 1
 * ditampilkan di grup Overview; submenu mengikuti parent_id.
 */
export type SidebarTenantMenuItem =
  DashboardMenu & {
    /** Nilai 1 menandai menu root yang masuk ke grup Overview. */
    order_number?: number | null;

    /**
     * ID parent menu.
     *
     * null atau kosong berarti menu root.
     */
    parent_id?: string | null;

    /**
     * Child menu yang dibentuk oleh
     * buildSidebarTenantMenuTree().
     */
    children?: SidebarTenantMenuItem[];
  };

/* =====================================================
   HEADER
===================================================== */

export interface SidebarTenantHeaderProps {
  tenant: SidebarTenant | null;
  onClose: () => void;
}

/* =====================================================
   FOOTER
===================================================== */

export interface SidebarTenantFooterProps {
  version?: string;
}

/* =====================================================
   MENU
===================================================== */

export interface SidebarTenantMenuProps {
  menus: SidebarTenantMenuItem[];
  actionCount?: number;

  onNavigate: (
    href: string,
  ) => void;

  isOpen: boolean;
}

/* =====================================================
   ITEM
===================================================== */

export interface SidebarTenantItemProps {
  menu: SidebarTenantMenuItem;
  actionCount?: number;

  onNavigate: (
    href: string,
  ) => void;

  isOpen?: boolean;

  /**
   * Kedalaman visual menu.
   *
   * Digunakan untuk indentasi dan
   * recursive child menu.
   *
   * Tidak menggunakan field `level`
   * dari database.
   */
  depth?: number;
}

/* =====================================================
   MENU GROUP
===================================================== */

export interface SidebarTenantMenuGroup {
  /**
   * Identifier group berdasarkan
   * order_number.
   */
  key: string;

  /**
   * Nama group yang ditampilkan
   * pada sidebar.
   */
  label: string | null;

  /**
   * Nomor group dari order_number.
   */
  order: number;

  /**
   * Daftar menu root dalam group.
   */
  menus: SidebarTenantMenuItem[];
}
