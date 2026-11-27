// ==========================================================
// apps/web/app/admin/konfigurasi/approval-config/types/approval-config.types.ts
// ==========================================================

import type {
  Dispatch,
  SetStateAction,
} from "react";

/* =====================================================
   MASTER MENU
===================================================== */

export interface ApprovalMenu {
  id: string;
  parent_id: string | null;
  label: string;
  key: string;
  icon: string | null;
  route: string | null;
  module: string | null;
  is_base_menu: boolean;
  order_number: number;
  is_active: boolean;
  is_visible: boolean;
  level: number;
  permission_key: string;
  group_name: string | null;
  company_type_kode: string | null;
  description: string | null;
}


/* =====================================================
   BIDANG USAHA
===================================================== */

export interface ApprovalBidangUsaha {
  id: string;
  kode: string;
  nama: string;
  icon: string | null;
  sort_order: number;
  keterangan: string | null;
}


/* =====================================================
   MENU BIDANG USAHA
===================================================== */

export interface MenuBidangUsahaConfig {
  bidang_usaha_id: string;
  menu_ids: string[];
}


/* =====================================================
   GLOBAL APPROVAL CONFIG
===================================================== */

export interface ApprovalConfig {
  id: string;
  company_id: string | null;
  menu_id: string;
  support_approval: boolean;
  created_at: string;
  updated_at: string;
}


/* =====================================================
   UPDATE CONFIG
===================================================== */

export interface UpdateApprovalConfigPayload {
  support_approval: boolean;
}


/* =====================================================
   MENU ITEM
===================================================== */

export interface ApprovalMenuItem {
  menu: ApprovalMenu;
  config: ApprovalConfig | null;
  supportApproval: boolean;
}


/* =====================================================
   GROUP TYPE
===================================================== */

export type ApprovalGroupType =
  | "company"
  | "addon"
  | "bidang_usaha";


/* =====================================================
   GROUP
===================================================== */

export interface ApprovalMenuGroup {
  key: string;

  type:
    ApprovalGroupType;

  bidangUsaha:
    ApprovalBidangUsaha | null;

  menus:
    ApprovalMenuItem[];
}


/* =====================================================
   PENDING GROUP CHANGES
===================================================== */

export type ApprovalGroupChanges =
  Record<string, boolean>;


/* =====================================================
   SUMMARY
===================================================== */

export interface ApprovalConfigSummary {
  totalMenus: number;
  supportedMenus: number;
  normalMenus: number;
  companyMenus: number;
  bidangUsahaCount: number;
}


/* =====================================================
   HOOK RESULT
===================================================== */

export interface UseApprovalConfigResult {
  loading: boolean;

  saving: boolean;

  savingMenuId:
    string | null;

  savingGroupKey:
    string | null;

  masterMenus:
    ApprovalMenu[];

  bidangUsaha:
    ApprovalBidangUsaha[];

  menuBidangUsaha:
    MenuBidangUsahaConfig[];

  configs:
    ApprovalConfig[];

  groups:
    ApprovalMenuGroup[];

  summary:
    ApprovalConfigSummary;

  search:
    string;

  setSearch:
    Dispatch<
      SetStateAction<string>
    >;

  openGroup:
    Record<string, boolean>;

  setOpenGroup:
    Dispatch<
      SetStateAction<
        Record<string, boolean>
      >
    >;

  pendingChanges:
    Record<
      string,
      ApprovalGroupChanges
    >;

  hasGroupChanges: (
    groupKey: string,
  ) => boolean;

  toggleGroup: (
    key: string,
  ) => void;

  toggleApproval: (
    groupKey: string,
    menuId: string,
    enabled: boolean,
  ) => void;

  saveGroup: (
    groupKey: string,
  ) => Promise<void>;

  loadData: () =>
    Promise<void>;
}

