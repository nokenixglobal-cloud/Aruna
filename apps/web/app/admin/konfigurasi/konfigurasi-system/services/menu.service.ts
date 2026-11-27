//======================================================
// apps\web\app\admin\konfigurasi\konfigurasi-system\services\menu.service.ts
//======================================================

import axios from "@/lib/axios";

import type {
  MenuType,
  SystemMenuConfig,
} from "../types/menu.types";

/* =====================================================
   API
===================================================== */

const MENU_API =
  "/menus";

const CONFIG_API =
  "/menu-system";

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
   SYSTEM CONFIGURATION
===================================================== */

export async function getSystemConfiguration() {

  const res =
    await axios.get(
      CONFIG_API,
    );

  return res.data ?? [];

}

/* =====================================================
   SAVE SYSTEM CONFIGURATION
===================================================== */

export async function saveSystemConfiguration(
  menuIds: string[],
) {

  const res =
    await axios.put(
      CONFIG_API,
      {
        menu_ids:
          menuIds,
      },
    );

  return res.data;

}