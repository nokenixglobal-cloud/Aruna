//======================================================
// apps/web/app/admin/master/bidang-usaha/utils/business-field.mapper.ts
//======================================================

import type {

  BusinessFieldType,

  BusinessFieldFormData,

  CreateBusinessFieldPayload,

  UpdateBusinessFieldPayload,

} from "../types/business-field.types";

/* =====================================================
   FORM
===================================================== */

export function buildFormFromBusinessField(

  item: BusinessFieldType,

): BusinessFieldFormData {

  return {

    kode:
      item.kode,

    nama:
      item.nama,

    keterangan:
      item.keterangan ?? "",

    icon:
      item.icon ?? "",

    sort_order:
      item.sort_order,

    is_active:
      item.is_active,

  };

}

/* =====================================================
   CREATE PAYLOAD
===================================================== */

export function buildCreateBusinessFieldPayload(

  form: BusinessFieldFormData,

): CreateBusinessFieldPayload {

  return {

    kode:
      form.kode.trim(),

    nama:
      form.nama.trim(),

    keterangan:
      form.keterangan.trim(),

    icon:
      form.icon || "",

    sort_order:
      form.sort_order,

    is_active:
      form.is_active,

  };

}

/* =====================================================
   UPDATE PAYLOAD
===================================================== */

export function buildUpdateBusinessFieldPayload(

  form: BusinessFieldFormData,

): UpdateBusinessFieldPayload {

  return {

    kode:
      form.kode.trim(),

    nama:
      form.nama.trim(),

    keterangan:
      form.keterangan.trim(),

    icon:
      form.icon || "",

    sort_order:
      form.sort_order,

    is_active:
      form.is_active,

  };

}