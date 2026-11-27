//======================================================
// apps\web\app\admin\konfigurasi\konfigurasi-system\types\menu.types.ts
//======================================================

import type {
  Dispatch,
  SetStateAction,
} from "react";

import type {
  LucideIcon,
} from "lucide-react";

/* =====================================================
   MASTER MENU
===================================================== */

export interface MenuType {
  id: string;

  label: string;

  key: string;

  level: number;

  parent_id: string | null;

  icon: string | null;

  order_number: number;

  is_base_menu: boolean;

  route: string;
}

/* =====================================================
   SYSTEM CONFIGURATION
===================================================== */

export interface SystemMenuConfig {
  menu_ids: string[];
}

/* =====================================================
   SELECT OPTION
===================================================== */

export interface SelectOption {
  value: string;

  label: string;

  icon?: LucideIcon;
}

/* =====================================================
   HOOK RESULT
===================================================== */

export interface UseMenusResult {
  /* ---------------- DATA ---------------- */

  loading: boolean;

  saving: boolean;

  errorMessage: string | null;

  masterMenus: MenuType[];

  config: SystemMenuConfig;

  savedConfig: SystemMenuConfig;

  /* ---------------- UI ---------------- */

  openNode: Record<
    string,
    boolean
  >;

  setOpenNode: Dispatch<
    SetStateAction<
      Record<
        string,
        boolean
      >
    >
  >;

  /* ---------------- HELPER ---------------- */

  getChildren: (
    parentId: string | null,
  ) => MenuType[];

  getAvailableMenus: (
    parentId: string | null,
  ) => SelectOption[];

  isDirty: () => boolean;

  /* ---------------- ACTION ---------------- */

  loadData: () => Promise<void>;

  addMenu: (
    parentId: string | null,
    menuId: string,
  ) => void;

  removeMenu: (
    menuId: string,
  ) => void;

  saveConfig: () => Promise<boolean>;
}

/* =====================================================
   SYSTEM MENU CARD
===================================================== */

export interface SystemMenuCardProps {
  menus: UseMenusResult;
}

/* =====================================================
   MENU NODE
===================================================== */

export interface MenuNodeProps {
  menu: MenuType;

  menus: UseMenusResult;

  onRequestAdd: (parentId: string | null) => void;

  onRequestDelete: (menuId: string, menuLabel: string) => void;
}

/* =====================================================
   MENU CHILDREN
===================================================== */

export interface MenuChildrenProps {
  parentId: string | null;

  menus: UseMenusResult;

  onRequestAdd: (parentId: string | null) => void;

  onRequestDelete: (menuId: string, menuLabel: string) => void;
}

/* =====================================================
   ADD MENU FORM
===================================================== */

export interface AddMenuFormProps {
  open: boolean;

  parentId: string | null;

  menus: UseMenusResult;

  onClose: () => void;
}

