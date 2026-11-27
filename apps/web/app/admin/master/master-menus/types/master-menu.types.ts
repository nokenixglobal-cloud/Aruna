//====================================================================
// apps\web\app\admin\master\master-menus\types\master-menu.types.ts
//====================================================================

import type { ReactNode } from "react";

/* =====================================================
   MASTER LEVEL
===================================================== */

export interface MasterLevelType {
  id: string;
  name: string;
  level: number;
  description?: string;
  is_active: boolean;
  order_number: number;
}

/* =====================================================
   MASTER MENU
===================================================== */

export interface MasterMenuType {
  id: string;
  parent_id: string | null;

  /*
   * Menu Level:
   *   level = 0 / 1 / 2 / dst.
   *
   * Menu Child:
   *   level = null
   */
  level: number | null;
  label: string;
  key: string;
  permission_key: string;
  route: string;
  module: string;
  icon: string | null;
  description: string | null;
  order_number: number;
  is_base_menu: boolean;
  is_visible: boolean;
  is_active: boolean;
}

/* =====================================================
   MENU FORM
===================================================== */

export interface MenuFormData {
  label: string;
  key: string;
  permissionKey: string;
  route: string;
  moduleName: string;
  icon: string;
  description: string;
  orderNumber: number;
  isVisible: boolean;
  isActive: boolean;
}

/* =====================================================
   LEVEL FORM
===================================================== */

export interface LevelFormData {
  name: string;
  level: number;
  description: string;
  orderNumber: number;
}

/* =====================================================
   PAYLOAD
===================================================== */

export interface CreateLevelPayload {
  name: string;
  level: number;
  description?: string;
  order_number: number;
}

export interface UpdateLevelPayload
  extends CreateLevelPayload {}

/* =====================================================
   MENU PAYLOAD
===================================================== */

export interface CreateMenuPayload {
  parent_id?: string | null;
  /*
   * Menu Level  -> number
   * Menu Child  -> null
   */
  level: number | null;
  label: string;
  key: string;
  permission_key: string;
  route: string;
  module: string;
  icon?: string | null;
  description?: string | null;
  order_number: number;
  is_visible: boolean;
  is_active: boolean;
}

export interface UpdateMenuPayload
  extends CreateMenuPayload {}

/* =====================================================
   CARD
===================================================== */

export interface LevelCardProps {
  level: MasterLevelType;
  menus: MasterMenuType[];
  children?: ReactNode;
}

/* =====================================================
   MENU ROW
===================================================== */

export interface MenuRowProps {
  menu: MasterMenuType;
  children?: MasterMenuType[];
  onAddChild: (menu: MasterMenuType,) => void;
  onEdit: (menu: MasterMenuType,) => void;
  onDelete: (id: string,) => void;
  onToggle: (id: string, active: boolean,) => void;
}

/* =====================================================
   MENU FORM
===================================================== */

export interface MenuFormProps {
  level: MasterLevelType;
  parentMenu?: MasterMenuType | null;
  form: MenuFormData;
  loading?: boolean;
  onChange: <
    K extends keyof MenuFormData
  >(
    field: K,
    value: MenuFormData[K],
  ) => void;
  onSubmit: () => void;
  onCancel: () => void;
}

/* =====================================================
   LEVEL FORM
===================================================== */

export interface LevelFormProps {
  form: LevelFormData;
  loading?: boolean;
  onChange: <
    K extends keyof LevelFormData
  >(
    field: K,
    value: LevelFormData[K],
  ) => void;
  onSubmit: () => void;
  onCancel: () => void;
}

/* =====================================================
   HOOK
===================================================== */

export interface UseMasterMenusResult {
  loading: boolean;
  menus: MasterMenuType[];
  levels: MasterLevelType[];
  menuForm: MenuFormData;
  levelForm: LevelFormData;
  openMenuForm: number | null;
  openLevelForm: boolean;
  editMenu: MasterMenuType | null;
  editLevel: MasterLevelType | null;
  loadMenus: () => Promise<void>;
  loadLevels: () => Promise<void>;
  updateMenuField: <
    K extends keyof MenuFormData
  >(
    field: K,
    value: MenuFormData[K],
  ) => void;

  updateLevelField: <
    K extends keyof LevelFormData
  >(
    field: K,
    value: LevelFormData[K],
  ) => void;

  openCreateMenu: (
    level: MasterLevelType,
  ) => void;
  openCreateLevel: () => void;
  openEditMenu: (
    menu: MasterMenuType,
  ) => void;

  openEditLevel: (
    level: MasterLevelType,
  ) => void;

  closeMenuForm: () => void;
  closeLevelForm: () => void;
  submitMenu: () => Promise<void>;
  submitLevel: () => Promise<void>;
  deleteMenu: (
    id: string,
  ) => Promise<void>;

  deleteLevel: (
    id: string,
  ) => Promise<void>;

  toggleMenu: (
    id: string,
    active: boolean,
  ) => Promise<void>;
}