//======================================================
// apps/web/components/sidebar/types.ts
//======================================================

import type {
  LucideIcon,
} from "lucide-react";

import type {
  DashboardCompany,
  DashboardBusinessSector,
  DashboardUnit,
  DashboardUser,
  DashboardMenu,
} from "@/app/dashboard/_core/types";

/* =====================================================
   SHARED TYPES
===================================================== */

export type SidebarCompany =
  DashboardCompany;

export type SidebarBusinessSector =
  DashboardBusinessSector;

export type SidebarUnit =
  DashboardUnit;

export type SidebarUser =
  DashboardUser;

export type SidebarMenuItem =
  DashboardMenu;

/* =====================================================
   HEADER
===================================================== */

export interface SidebarHeaderProps {

  isAdminMode: boolean | null;

  company: SidebarCompany | null;

  systemBranding?: {
    name?: string | null;
    logo_url?: string | null;
  } | null;

  onClose: () => void;

}

/* =====================================================
   FOOTER
===================================================== */

export interface SidebarFooterProps {

  version?: string;
  compact?: boolean;
  minimal?: boolean;

}

/* =====================================================
   MENU COMPONENT
===================================================== */

export interface SidebarMenuProps {

  menus: SidebarMenuItem[];

  units: SidebarUnit[];

  activeUnit: SidebarUnit | null;

  user: SidebarUser | null;

  isAdminMode: boolean;

  onNavigate: (
    href: string,
  ) => void;

}

/* =====================================================
   ICON MAP
===================================================== */

export type SidebarIconMap = Record<
  string,
  LucideIcon
>;
