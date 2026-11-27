//======================================================
// apps\web\app\admin\konfigurasi\konfigurasi-tenant\types\menu.types.ts
//======================================================

import type { Dispatch, SetStateAction } from "react";
import type { LucideIcon } from "lucide-react";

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
  is_visible?: boolean;
}

export interface TenantMenuConfig {
  menu_ids: string[];
}

export interface SelectOption {
  value: string;
  label: string;
  icon?: LucideIcon;
}

export type TenantMenuConfirmAction = "delete" | "save";

export interface UseMenusResult {
  loading: boolean;
  saving: boolean;
  errorMessage: string | null;
  masterMenus: MenuType[];
  config: TenantMenuConfig;
  savedConfig: TenantMenuConfig;
  openNode: Record<string, boolean>;
  setOpenNode: Dispatch<SetStateAction<Record<string, boolean>>>;
  confirmOpen: boolean;
  confirmAction: TenantMenuConfirmAction | null;
  confirmMenuId: string | null;
  requestDelete: (menuId: string) => void;
  requestSave: () => void;
  cancelConfirm: () => void;
  confirmActionHandler: () => Promise<void>;
  getChildren: (parentId: string | null) => MenuType[];
  getAvailableMenus: (parentId: string | null) => SelectOption[];
  isDirty: () => boolean;
  loadData: () => Promise<void>;
  addMenu: (parentId: string | null, menuId: string) => void;
  removeMenu: (menuId: string) => void;
  saveConfig: () => Promise<void>;
}

export interface TenantMenuCardProps {
  menus: UseMenusResult;
}

export interface MenuNodeProps {
  menu: MenuType;
  menus: UseMenusResult;
}

export interface MenuChildrenProps {
  parentId: string | null;
  menus: UseMenusResult;
}

export interface AddMenuFormProps {
  parentId: string | null;
  menus: UseMenusResult;
  onClose: () => void;
}
