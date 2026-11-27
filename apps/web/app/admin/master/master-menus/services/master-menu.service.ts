//=========================================================================
// apps\web\app\admin\master\master-menus\services\master-menu.service.ts
//=========================================================================

import axios from "@/lib/axios";

import type {
  MasterLevelType,
  MasterMenuType,
  CreateLevelPayload,
  CreateMenuPayload,
  UpdateMenuPayload,
} from "../types/master-menu.types";

/* =====================================================
   API
===================================================== */

const MENU_API =
  "/menus";

const LEVEL_API =
  "/core/level-menus";

/* =====================================================
   LEVEL
===================================================== */

export async function getLevels() {
  const res =
    await axios.get<
      MasterLevelType[]
    >(LEVEL_API);
  return res.data;
}

export async function createLevel(
  payload: CreateLevelPayload,
) {

  const res =
    await axios.post<
      MasterLevelType
    >(LEVEL_API, payload);
  return res.data;
}


export async function deleteLevel(
  level: number,
) {

  const res =
    await axios.delete(
      `${LEVEL_API}/${level}`,
    );
  return res.data;
}

/* =====================================================
   MASTER MENU
===================================================== */

export async function getMasterMenus() {
  const res =
    await axios.get<
      MasterMenuType[]
    >(MENU_API);
  return res.data;
}

export async function createMenu(
  payload: CreateMenuPayload,
) {

  const res =
    await axios.post<
      MasterMenuType
    >(MENU_API, payload);
  return res.data;
}

export async function updateMenu(
  id: string,
  payload: UpdateMenuPayload,
) {
  const res =
    await axios.put<
      MasterMenuType
    >(
      `${MENU_API}/${id}`,
      payload,
    );
  return res.data;
}

export async function deleteMenu(
  id: string,
) {
  await axios.delete(
    `${MENU_API}/${id}`,
  );
}

export async function toggleMenu(
  id: string,
  payload: {
    is_active: boolean;
  },
) {
  const res =
    await axios.patch<
      MasterMenuType
    >(
      `${MENU_API}/${id}`,
      payload,
    );
  return res.data;
}


