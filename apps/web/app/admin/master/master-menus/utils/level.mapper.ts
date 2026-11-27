//======================================================
// apps\web\app\admin\master\master-menus\utils\level.mapper.ts
//======================================================

import type {
  MasterLevelType,
  LevelFormData,
  CreateLevelPayload,
  UpdateLevelPayload,
} from "../types/master-menu.types";

/* =====================================================
   FORM
===================================================== */

export function buildFormFromLevel(
  level: MasterLevelType,
): LevelFormData {

  return {
    name: level.name,
    level: level.level,
    description: level.description ?? "",
    orderNumber: level.order_number,
  };
}

/* =====================================================
   CREATE PAYLOAD
===================================================== */

export function buildCreateLevelPayload(
  form: LevelFormData,
): CreateLevelPayload {

  return {
    name: form.name,
    level: form.level,
    description: form.description,
    order_number: form.orderNumber,
  };
}

/* =====================================================
   UPDATE PAYLOAD
===================================================== */

export function buildUpdateLevelPayload(
  form: LevelFormData,
): UpdateLevelPayload {

  return {
    name: form.name,
    level: form.level,
    description: form.description,
    order_number: form.orderNumber,
  };
}