//===========================================================================
// apps\web\app\admin\konfigurasi\konfigurasi-tenant\services\menu.service.ts
//===========================================================================

import axios from "@/lib/axios";
import type { MenuType } from "../types/menu.types";

const MENU_API = "/menus";
const CONFIG_API = "/menu-tenant";

export async function getMasterMenus(): Promise<MenuType[]> {
  const { data } = await axios.get<MenuType[]>(MENU_API);
  return data ?? [];
}

export async function getTenantConfiguration(): Promise<unknown> {
  const { data } = await axios.get<unknown>(`${CONFIG_API}/configuration`);
  return data ?? [];
}

export async function saveTenantConfiguration(menuIds: string[]): Promise<unknown> {
  const { data } = await axios.put<unknown>(CONFIG_API, { menu_ids: menuIds });
  return data;
}
