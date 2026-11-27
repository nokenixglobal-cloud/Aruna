//============================================
// apps\web\workspace\types\workspace.types.ts
//============================================

import type {
  DashboardMenu,
  DashboardUnit,
  DashboardCompany,
} from "@/app/dashboard/_core/types";

/* =====================================================
   QUICK MENU
===================================================== */

export interface WorkspaceMenu extends DashboardMenu {
  iconName?: string;
  color?: string;
}

/* =====================================================
   HERO
===================================================== */

export interface WorkspaceHero {
  title: string;
  subtitle?: string;
  logo?: string | null;
}

/* =====================================================
   KPI / STAT
===================================================== */

export interface WorkspaceStat {
  id: string;
  label: string;
  value: string | number;
  icon?: string;
  color?: string;
  currency?: boolean;
}

/* =====================================================
   ACTIVITY
===================================================== */

export interface WorkspaceActivity {
  id: string;
  title: string;
  description?: string;
  time?: string;
  type?: string;
}

/* =====================================================
   FAVORITE
===================================================== */

export interface WorkspaceFavorite {
  id: string;
  label: string;
  route: string;
  icon?: string;
}

/* =====================================================
   WORKSPACE
===================================================== */

export interface WorkspaceData {
  company: DashboardCompany | null;
  unit: DashboardUnit | null;
  menus: WorkspaceMenu[];
}
