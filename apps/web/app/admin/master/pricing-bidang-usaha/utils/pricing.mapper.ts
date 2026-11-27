//======================================================
// apps/web/app/admin/master/pricing/utils/pricing.mapper.ts
//======================================================

import type {
  BusinessFieldType,
  PricingRecord,
  PricingRowType,
  CreatePricingPayload,
} from "../types/pricing.types";

/* =====================================================
   BUILD TABLE
===================================================== */

export function buildPricingRows(
  bidangUsaha: BusinessFieldType[],
  pricing: PricingRecord[],
): PricingRowType[] {

return bidangUsaha

  .map(
    (bidang) => {
      const yearly = pricing.find(
          (item) =>
            item.bidang_usaha_id ===
            bidang.id &&
            item.billing_cycle ===
            "YEARLY",
        );

      const monthly = pricing.find(
          (item) =>
            item.bidang_usaha_id ===
            bidang.id &&
            item.billing_cycle ===
            "MONTHLY",
        );

      return {
        bidangUsahaId: bidang.id,
        bidangNama: bidang.nama,
        bidangKode: bidang.kode,
        bidangIcon: bidang.icon,
        bidangDescription: bidang.keterangan,
        yearlyId: yearly?.id,
        monthlyId: monthly?.id,
        hargaTahunan: yearly?.price,
        hargaBulanan: monthly?.price,
        isActive: bidang.is_active,
      };
    },
  )

  .filter(
    (row) =>
      row.hargaTahunan !==
        undefined ||
      row.hargaBulanan !==
        undefined,
  );
}

/* =====================================================
   CREATE PAYLOAD
===================================================== */

export function buildCreatePayload(

  bidangUsahaId: string,
  billingCycle:
    "MONTHLY" |
    "YEARLY",
  price: number,
): CreatePricingPayload {

  return {
    bidang_usaha_id: bidangUsahaId,
    billing_cycle: billingCycle,
    price,
  };
}