//==============================================================
// apps\web\app\admin\master\master-menus\utils\menu.mapper.ts
//==============================================================

import type {
  MasterMenuType,
  MenuFormData,
  CreateMenuPayload,
  UpdateMenuPayload,
} from "../types/master-menu.types";

/* =====================================================
   FORM
===================================================== */

export function buildFormFromMenu(
  menu: MasterMenuType,
): MenuFormData {

  return {

    label:
      menu.label,

    key:
      menu.key,

    permissionKey:
      menu.permission_key,

    route:
      menu.route ?? "",

    moduleName:
      menu.module ?? "",

    icon:
      menu.icon ?? "",

    description:
      menu.description ?? "",

    orderNumber:
      menu.order_number,

    isVisible:
      menu.is_visible,

    isActive:
      menu.is_active,

  };

}

/* =====================================================
   CREATE PAYLOAD
===================================================== */

export function buildCreateMenuPayload(
  level: number | null,
  form: MenuFormData,
  parentId: string | null = null,
): CreateMenuPayload {

  return {

    parent_id:
      parentId,

    level,

    label:
      form.label,

    key:
      form.key,

    permission_key:
      form.permissionKey,

    route:
      form.route,

    module:
      form.moduleName,

    icon:
      form.icon || null,

    description:
      form.description.trim() || null,

    order_number:
      form.orderNumber,

    is_visible:
      form.isVisible,

    is_active:
      form.isActive,

  };

}

/* =====================================================
   UPDATE PAYLOAD
===================================================== */

export function buildUpdateMenuPayload(
  level: number | null,
  form: MenuFormData,
  parentId: string | null = null,
): UpdateMenuPayload {

  return {

    parent_id:
      parentId,

    level,

    label:
      form.label,

    key:
      form.key,

    permission_key:
      form.permissionKey,

    route:
      form.route,

    module:
      form.moduleName,

    icon:
      form.icon || null,

    description:
      form.description.trim() || null,

    order_number:
      form.orderNumber,

    is_visible:
      form.isVisible,

    is_active:
      form.isActive,

  };

}