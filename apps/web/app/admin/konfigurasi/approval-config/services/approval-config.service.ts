// ==========================================================
// apps/web/app/admin/konfigurasi/approval-config/services/approval-config.service.ts
// ==========================================================

import axios from "@/lib/axios";

import type {
  ApprovalConfig,
  ApprovalMenu,
  ApprovalBidangUsaha,
  MenuBidangUsahaConfig,
  UpdateApprovalConfigPayload,
} from "../types/approval-config.types";


/* =====================================================
   API
===================================================== */

const MENU_API =
  "/menus";

const BIDANG_USAHA_API =
  "/master/business-fields";

const MENU_BIDANG_USAHA_API =
  "/menu-bidang-usaha";

const APPROVAL_CONFIG_API =
  "/system/approval-config";


/* =====================================================
   MASTER MENU
===================================================== */

export async function getMasterMenus() {

  const res =
    await axios.get<
      ApprovalMenu[]
    >(
      MENU_API,
    );

  return res.data ?? [];

}


/* =====================================================
   MASTER BIDANG USAHA
===================================================== */

export async function getBidangUsaha() {

  const res =
    await axios.get<
      ApprovalBidangUsaha[]
    >(
      BIDANG_USAHA_API,
    );

  return res.data ?? [];

}


/* =====================================================
   MENU BIDANG USAHA
   Mengambil daftar bidang usaha yang
   sudah memiliki konfigurasi menu.
===================================================== */

export async function getMenuBidangUsaha() {

  const res =
    await axios.get<
      MenuBidangUsahaConfig[]
    >(
      MENU_BIDANG_USAHA_API,
    );

  return res.data ?? [];

}


/* =====================================================
   DETAIL MENU BIDANG USAHA
===================================================== */

export async function getMenuBidangUsahaDetail(

  bidangUsahaId: string,

) {

  const res =
    await axios.get(
      `${MENU_BIDANG_USAHA_API}/${bidangUsahaId}`,
    );

  return res.data ?? [];

}


/* =====================================================
   GLOBAL APPROVAL CONFIG
===================================================== */

export async function getApprovalConfigs() {

  const res =
    await axios.get<
      ApprovalConfig[]
    >(
      APPROVAL_CONFIG_API,
    );

  return res.data ?? [];

}


/* =====================================================
   UPDATE GLOBAL APPROVAL
===================================================== */

export async function updateApprovalConfig(

  menuId: string,

  payload:
    UpdateApprovalConfigPayload,

) {

  const res =
    await axios.put<ApprovalConfig>(

      `${APPROVAL_CONFIG_API}/${menuId}`,

      payload,

    );

  return res.data;

}


/* =====================================================
   ENABLE GLOBAL APPROVAL SUPPORT
===================================================== */

export async function enableApproval(

  menuId: string,

) {

  const res =
    await axios.post<ApprovalConfig>(

      `${APPROVAL_CONFIG_API}/${menuId}/enable`,

    );

  return res.data;

}


/* =====================================================
   DISABLE GLOBAL APPROVAL SUPPORT
===================================================== */

export async function disableApproval(

  menuId: string,

) {

  const res =
    await axios.post<ApprovalConfig>(

      `${APPROVAL_CONFIG_API}/${menuId}/disable`,

    );

  return res.data;

}


