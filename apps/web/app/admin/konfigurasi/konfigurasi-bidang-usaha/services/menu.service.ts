//======================================================
// apps\web\app\admin\konfigurasi\konfigurasi-bidang-usaha\services\menu.service.ts
//======================================================

import axios from "@/lib/axios";

import type {
  MenuType,
  BidangUsaha,
  BidangUsahaMenu,
} from "../types/menu.types";

/* =====================================================
   API
===================================================== */

const MENU_API =
  "/menus";

const BIDANG_USAHA_API =
  "/master/business-fields";

const CONFIG_API =
  "/menu-bidang-usaha";

/* =====================================================
   MASTER MENU
===================================================== */

export async function getMasterMenus() {

  const res =
    await axios.get<MenuType[]>(
      MENU_API,
    );

  return res.data ?? [];

}

/* =====================================================
   BIDANG USAHA
===================================================== */

export async function getBidangUsaha() {

  const res =
    await axios.get<BidangUsaha[]>(
      BIDANG_USAHA_API,
    );

  return res.data ?? [];

}

/* =====================================================
   LIST KONFIGURASI
===================================================== */

export async function getConfigurations() {

  const res =
    await axios.get<
      BidangUsahaMenu[]
    >(
      CONFIG_API,
    );

  return res.data ?? [];

}

/* =====================================================
   DETAIL KONFIGURASI
===================================================== */

export async function getConfiguration(

  bidangUsahaId: string,

) {

  const res =
    await axios.get(

      `${CONFIG_API}/${bidangUsahaId}`,

    );

  return res.data ?? [];

}

/* =====================================================
   SIMPAN KONFIGURASI
===================================================== */

export async function saveConfiguration(

  bidangUsahaId: string,

  menuIds: string[],

) {

  const res =
    await axios.put(

      `${CONFIG_API}/${bidangUsahaId}`,

      {

        bidang_usaha_id:
          bidangUsahaId,

        menu_ids:
          menuIds,

      },

    );

  return res.data;

}

/* =====================================================
   HAPUS SATU MENU
===================================================== */

export async function removeConfigurationMenu(

  bidangUsahaId: string,

  menuId: string,

) {

  const res =
    await axios.delete(

      `${CONFIG_API}/${bidangUsahaId}/${menuId}`,

    );

  return res.data;

}