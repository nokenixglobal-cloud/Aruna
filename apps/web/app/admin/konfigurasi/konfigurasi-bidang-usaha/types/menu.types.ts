//======================================================
// apps\web\app\admin\konfigurasi\konfigurasi-bidang-usaha\types\menu.types.ts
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
   BIDANG USAHA
===================================================== */

export interface BidangUsaha {
  id: string;

  kode: string;

  nama: string;

  sort_order: number;
}

/* =====================================================
   KONFIGURASI
===================================================== */

export interface BidangUsahaMenu {
  bidang_usaha_id: string;

  menu_ids: string[];
}

/* =====================================================
   OPTION
===================================================== */

export interface SelectOption {
  value: string;

  label: string;

  icon?: LucideIcon;
}

/* =====================================================
   CONFIRM ACTION
===================================================== */

export type BidangUsahaConfirmAction =
  | "delete-menu"
  | "delete-bidang-usaha"
  | "save-config";

/* =====================================================
   HOOK
===================================================== */

export interface UseMenusResult {
  /* ---------------- DATA ---------------- */

  loading: boolean;

  saving: boolean;

  savingBidangUsahaId:
    string | null;

  masterMenus:
    MenuType[];

  bidangUsaha:
    BidangUsaha[];

  configs:
    BidangUsahaMenu[];

  availableBidangUsaha:
    BidangUsaha[];

  /* ---------------- UI ---------------- */

  openNode:
    Record<
      string,
      boolean
    >;

  /* ---------------- SETTER ---------------- */

  setOpenNode:
    Dispatch<
      SetStateAction<
        Record<
          string,
          boolean
        >
      >
    >;

  /* ---------------- CONFIRMATION ---------------- */

  confirmOpen: boolean;

  confirmAction:
    | BidangUsahaConfirmAction
    | null;

  confirmBidangUsahaId:
    string | null;

  confirmMenuId:
    string | null;

  requestDeleteMenu: (
    bidangUsahaId: string,
    menuId: string,
  ) => void;

  requestDeleteBidangUsaha: (
    bidangUsahaId: string,
  ) => void;

  requestSaveConfig: (
    bidangUsahaId: string,
  ) => void;

  cancelConfirm: () => void;

  confirmActionHandler:
    () => Promise<void>;

  /* ---------------- HELPER ---------------- */

  getChildren: (
    bidangUsahaId:
      string,

    parentId:
      string | null,
  ) => MenuType[];

  getAvailableMenus: (
    bidangUsahaId:
      string,

    parentId:
      string | null,
  ) => SelectOption[];

  isConfigDirty: (
    bidangUsahaId:
      string,
  ) => boolean;

  /* ---------------- ACTION ---------------- */

  loadData: () =>
    Promise<void>;

  addBidangUsaha: (
    bidangUsahaId:
      string,
  ) => void;

  removeBidangUsaha: (
    bidangUsahaId:
      string,
  ) => Promise<void>;

  addMenu: (
    bidangUsahaId:
      string,

    parentId:
      string | null,

    menuId:
      string,
  ) => void;

  removeMenu: (
    bidangUsahaId:
      string,

    menuId:
      string,
  ) => void;

  saveConfig: (
    bidangUsahaId:
      string,
  ) => Promise<void>;

  createConfiguration: (
    bidangUsahaId:
      string,

    menuId:
      string,
  ) => Promise<void>;
}

/* =====================================================
   KONFIGURASI FORM
===================================================== */

export interface KonfigurasiFormProps {
  menus:
    UseMenusResult;

  onClose:
    () => void;
}

/* =====================================================
   ADD MENU FORM
===================================================== */

export interface AddMenuFormProps {
  bidangUsahaId:
    string;

  parentId:
    string | null;

  menus:
    UseMenusResult;

  onClose:
    () => void;
}

/* =====================================================
   MENU NODE
===================================================== */

export interface MenuNodeProps {
  bidangUsahaId:
    string;

  menu:
    MenuType;

  menus:
    UseMenusResult;
}

/* =====================================================
   MENU CHILDREN
===================================================== */

export interface MenuChildrenProps {
  bidangUsahaId:
    string;

  parentId:
    string | null;

  menus:
    UseMenusResult;
}

/* =====================================================
   CARD
===================================================== */

export interface BidangUsahaCardProps {
  bidang:
    BidangUsaha;

  menus:
    UseMenusResult;
}