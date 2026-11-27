//======================================================
// apps/web/app/admin/master/bidang-usaha/services/business-field.service.ts
//======================================================

import axios from "@/lib/axios";
import type {
  BusinessFieldType,
  CreateBusinessFieldPayload,
  UpdateBusinessFieldPayload,
} from "../types/business-field.types";

/* =====================================================
   API
===================================================== */

const API =
  "/master/business-fields";

/* =====================================================
   GET
===================================================== */

export async function getBusinessFields() {

  const res =
    await axios.get<
      BusinessFieldType[]
    >(API);

  return res.data;

}

/* =====================================================
   CREATE
===================================================== */

export async function createBusinessField(

  payload:
  CreateBusinessFieldPayload,

) {

  const res =
    await axios.post<
      BusinessFieldType
    >(API, payload);

  return res.data;

}

/* =====================================================
   UPDATE
===================================================== */

export async function updateBusinessField(

  id: string,

  payload:
  UpdateBusinessFieldPayload,

) {

  const res =
    await axios.put<
      BusinessFieldType
    >(

      `${API}/${id}`,

      payload,

    );

  return res.data;

}

/* =====================================================
   DELETE
===================================================== */

export async function deleteBusinessField(

  id: string,

) {

  await axios.delete(

    `${API}/${id}`,

  );

}

/* =====================================================
   TOGGLE
===================================================== */

export async function toggleBusinessField(

  id: string,

  payload: {

    is_active: boolean;

  },

) {

  const res =
    await axios.patch<
      BusinessFieldType
    >(

      `${API}/${id}`,

      payload,

    );

  return res.data;

}