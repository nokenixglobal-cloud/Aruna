//======================================================
// apps/web/app/(auth)/setup-awal/(company)/step4-pricing/services/pricing.service.ts
//======================================================

import type {
  BidangUsaha,
  Pricing,
} from "../types/pricing.types";


const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api";


/* =====================================================
   RESPONSE HELPERS
===================================================== */

async function parseResponse<T>(
  response: Response,
): Promise<T> {

  if (!response.ok) {

    let message =
      `Request gagal (${response.status})`;

    try {

      const error =
        await response.json();

      message =
        error?.message ??
        error?.error ??
        message;

    } catch {
      // Gunakan message default.
    }

    throw new Error(message);
  }

  return response.json();
}


/* =====================================================
   GET BIDANG USAHA
===================================================== */

export async function getBidangUsaha(): Promise<
  BidangUsaha[]
> {

  const response =
    await fetch(
      `${API_URL}/master/public/business-fields`,
      {
        credentials: "include",
        cache: "no-store",
      },
    );

  const data =
    await parseResponse<
      BidangUsaha[] | {
        data?: BidangUsaha[];
      }
    >(response);

  if (Array.isArray(data)) {
    return data;
  }

  return Array.isArray(data?.data)
    ? data.data
    : [];
}


/* =====================================================
   GET PRICING BIDANG USAHA
===================================================== */

export async function getPricingBidangUsaha(): Promise<
  Pricing[]
> {

  const response =
    await fetch(
      `${API_URL}/master/pricing-bidang-usaha`,
      {
        credentials: "include",
        cache: "no-store",
      },
    );

  const data =
    await parseResponse<
      Pricing[] | {
        data?: Pricing[];
      }
    >(response);

  if (Array.isArray(data)) {
    return data;
  }

  return Array.isArray(data?.data)
    ? data.data
    : [];
}


/* =====================================================
   LOAD MASTER PRICING
===================================================== */

export async function loadPricingMaster(): Promise<{
  bidang: BidangUsaha[];
  pricing: Pricing[];
}> {

  const [
    bidang,
    pricing,
  ] = await Promise.all([
    getBidangUsaha(),
    getPricingBidangUsaha(),
  ]);

  return {
    bidang,
    pricing,
  };
}


/* =====================================================
   PRICING MAP
===================================================== */

export function createPricingMap(
  pricingList: Pricing[],
): Record<string, Pricing[]> {

  const map:
    Record<string, Pricing[]> = {};

  pricingList.forEach(
    (item) => {

      const bidangId =
        item.bidang_usaha_id;

      if (!bidangId) {
        return;
      }

      if (!map[bidangId]) {
        map[bidangId] = [];
      }

      map[bidangId].push(item);
    },
  );

  return map;
}


/* =====================================================
   MERGE BIDANG + PRICING
===================================================== */

export function mergeBidangPricing(
  bidangList: BidangUsaha[],
  pricingMap: Record<
    string,
    Pricing[]
  >,
): BidangUsaha[] {

  return bidangList.map(
    (bidang) => ({
      ...bidang,

      pricing:
        pricingMap[bidang.id] ??
        [],

      menus:
        Array.isArray(
          bidang.menus,
        )
          ? bidang.menus
          : [],
    }),
  );
}


/* =====================================================
   GET PRICE
===================================================== */

export function getBidangPrice(
  bidang: BidangUsaha,
  billingPeriod:
    | "monthly"
    | "yearly",
): number {

  const cycle =
    billingPeriod === "yearly"
      ? "YEARLY"
      : "MONTHLY";

  const pricing =
    bidang.pricing?.find(
      (item) =>
        String(
          item.billing_cycle ??
          "",
        ).toUpperCase() ===
        cycle &&
        item.is_active !== false,
    );

  return (
    pricing?.final_price ??
    pricing?.price ??
    0
  );
}


/* =====================================================
   GET PRICING DETAIL
===================================================== */

export function getBidangPricing(
  bidang: BidangUsaha,
  billingPeriod:
    | "monthly"
    | "yearly",
): Pricing | null {

  const cycle =
    billingPeriod === "yearly"
      ? "YEARLY"
      : "MONTHLY";

  return (
    bidang.pricing?.find(
      (item) =>
        String(
          item.billing_cycle ??
          "",
        ).toUpperCase() ===
        cycle &&
        item.is_active !== false,
    ) ?? null
  );
}


/* =====================================================
   FORMAT RUPIAH
===================================================== */

export function formatRupiah(
  value: number,
): string {

  return `Rp ${Number(
    value || 0,
  ).toLocaleString(
    "id-ID",
  )}`;
}
