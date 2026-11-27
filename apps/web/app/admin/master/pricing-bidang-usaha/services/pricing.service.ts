//======================================================
// apps/web/app/admin/master/pricing/services/pricing.service.ts
//======================================================

import axios from "@/lib/axios";

import type {
  PricingRecord,
  CreatePricingPayload,
  UpdatePricingPayload,
} from "../types/pricing.types";

/* =====================================================
   API
===================================================== */

const API =
  "/master/pricing-bidang-usaha";

/* =====================================================
   GET ALL
===================================================== */

export async function getPricing() {
  const res =
    await axios.get<
      PricingRecord[]
    >(API);
  return res.data;
}

/* =====================================================
   CREATE
===================================================== */

export async function createPricing(
  payload: CreatePricingPayload,
) {
  const res =
    await axios.post<
      PricingRecord
    >(API, payload);
  return res.data;
}

/* =====================================================
   UPDATE
===================================================== */

export async function updatePricing(
  id: string,
  payload: UpdatePricingPayload,
) {

  const res =
    await axios.patch<
      PricingRecord
    >(
      `${API}/${id}`,
      payload,
    );
  return res.data;
}

/* =====================================================
   DELETE
===================================================== */

export async function deletePricing(
  id: string,
) {
  await axios.delete(
    `${API}/${id}`,
  );
}