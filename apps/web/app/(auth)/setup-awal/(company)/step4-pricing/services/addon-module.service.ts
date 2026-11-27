//======================================================
// apps/web/app/(auth)/setup-awal/(company)/step4-pricing/services/addon-module.service.ts
//======================================================

import type {
  AddonModule,
  AddonModulePrice,
} from "../types/addon-module.types";

import type {
  BillingPeriod,
} from "../types/pricing.types";


/* =====================================================
   API
===================================================== */

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api";

const PRICING_API =
  `${API_URL}/master/pricing-addon`;


/* =====================================================
   RESPONSE
===================================================== */

type ApiResponse<T> =
  | T
  | {
      data?: T;
    };


/* =====================================================
   API RECORD
===================================================== */

type PricingAddonApiRecord = {

  id:
    string;

  addon_module_id:
    string;

  price:
    number;

  discount_rp?:
    number |
    null;

  discount_pct?:
    number |
    null;

  final_price?:
    number |
    null;

  billing_cycle:
    "MONTHLY" |
    "YEARLY";

  is_active:
    boolean;

  module_key?:
    string |
    null;

  module_kode?:
    string |
    null;

  module_nama?:
    string |
    null;

  module_description?:
    string |
    null;

  module_icon?:
    string |
    null;

  module_sort_order?:
    number |
    null;

  module_badge?:
    string |
    null;

  module_is_active?:
    boolean;
};


/* =====================================================
   PARSE RESPONSE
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

    throw new Error(
      message,
    );

  }


  const json =
    (await response.json()) as
      ApiResponse<T>;


  if (
    json &&
    typeof json === "object" &&
    !Array.isArray(json) &&
    "data" in json
  ) {

    return (
      (json as {
        data?: T;
      }).data ??
      ([] as T)
    );

  }


  return json as T;

}


/* =====================================================
   GET RAW PRICING
     
   SOURCE:

   master.pricing_addon_modules

   JOIN:

   master.addon_modules

   Tidak menggunakan:

   core.menus
===================================================== */

async function getPricingRecords(): Promise<
  PricingAddonApiRecord[]
> {

  const response =
    await fetch(
      PRICING_API,
      {
        method:
          "GET",

        credentials:
          "include",

        cache:
          "no-store",

        headers: {
          Accept:
            "application/json",
        },
      },
    );


  const data =
    await parseResponse<
      PricingAddonApiRecord[]
    >(
      response,
    );


  if (
    !Array.isArray(
      data,
    )
  ) {

    return [];

  }


  return data;

}


/* =====================================================
   GET ADD-ON MODULES
     
   Source:

   master.addon_modules
          +
   master.pricing_addon_modules

   Harga TIDAK berasal dari
   addon_modules.

   Harga berasal dari pricing.
===================================================== */

export async function getAddonModules(): Promise<
  AddonModule[]
> {

  const pricing =
    await getPricingRecords();


  const activePricing =
    pricing.filter(
      (
        item,
      ) =>
        item.is_active === true &&
        item.module_is_active !== false,
    );


  /*
   * Satu module dapat mempunyai:
   *
   * MONTHLY
   * YEARLY
   *
   * Kelompokkan berdasarkan
   * addon_module_id.
   */

  const grouped =
    new Map<
      string,
      PricingAddonApiRecord[]
    >();


  for (
    const item of activePricing
  ) {

    if (
      !item.addon_module_id
    ) {

      continue;

    }


    const records =
      grouped.get(
        item.addon_module_id,
      ) ?? [];


    records.push(
      item,
    );


    grouped.set(
      item.addon_module_id,
      records,
    );

  }


  return Array.from(
    grouped.entries(),
  )
    .map(
      (
        [
          moduleId,
          records,
        ],
      ) => {

        const first =
          records[0];


        const monthly =
          records.find(
            (
              item,
            ) =>
              item.billing_cycle ===
              "MONTHLY",
          );


        const yearly =
          records.find(
            (
              item,
            ) =>
              item.billing_cycle ===
              "YEARLY",
          );


        return {

          id:
            moduleId,

          kode:
            first.module_kode ??
            first.module_key ??
            "",

          nama:
            first.module_nama ??
            "",

          description:
            first.module_description ??
            null,

          icon:
            first.module_icon ??
            null,

          monthly_price:
            getFinalPrice(
              monthly,
            ),

          yearly_price:
            getFinalPrice(
              yearly,
            ),

          is_active:
            first.module_is_active !==
            false,

          sort_order:
            first.module_sort_order ??
            null,

          badge:
            first.module_badge ??
            null,

        };

      },
    )
    .filter(
      (
        module,
      ) =>
        module.is_active === true &&
        (
          module.monthly_price > 0 ||
          module.yearly_price > 0
        ),
    )
    .sort(
      (
        a,
        b,
      ) =>
        (
          a.sort_order ??
          9999
        ) -
        (
          b.sort_order ??
          9999
        ),
    );

}


/* =====================================================
   FINAL PRICE
     
   Prioritas:

   final_price
        ↓
   price

   Backend tetap menjadi
   sumber perhitungan final.
===================================================== */

function getFinalPrice(
  pricing:
    PricingAddonApiRecord |
    undefined,
): number {

  if (
    !pricing
  ) {

    return 0;

  }


  return Number(
    pricing.final_price ??
    pricing.price ??
    0,
  );

}


/* =====================================================
   GET ADD-ON PRICES
     
   Mengembalikan record pricing mentah.

   Source:
   master.pricing_addon_modules
===================================================== */

export async function getAddonPrices(): Promise<
  AddonModulePrice[]
> {

  const pricing =
    await getPricingRecords();


  return pricing
    .filter(
      (
        item,
      ) =>
        item.is_active === true &&
        item.module_is_active !== false,
    )
    .map(
      (
        item,
      ) => ({

        module_id:
          item.addon_module_id,

        billing_cycle:
          item.billing_cycle,

        price:
          Number(
            item.price ??
            0,
          ),

        final_price:
          item.final_price !=
            null
            ? Number(
                item.final_price,
              )
            : null,

        discount_rp:
          item.discount_rp !=
            null
            ? Number(
                item.discount_rp,
              )
            : null,

        discount_pct:
          item.discount_pct !=
            null
            ? Number(
                item.discount_pct,
              )
            : null,

        is_active:
          item.is_active,

      }),
    );

}


/* =====================================================
   GET MODULE PRICE
     
   Harga berasal dari pricing yang
   sudah digabung ke AddonModule.
===================================================== */

export function getAddonPrice(
  module:
    AddonModule,

  billingPeriod:
    BillingPeriod,
): number {

  if (
    billingPeriod ===
    "yearly"
  ) {

    return Number(
      module.yearly_price ??
      0,
    );

  }


  return Number(
    module.monthly_price ??
    0,
  );

}


/* =====================================================
   FIND MODULE
===================================================== */

export function findAddonModule(
  modules:
    AddonModule[],

  code:
    string,
): AddonModule | null {

  const normalizedCode =
    code
      .trim()
      .toUpperCase();


  return (
    modules.find(
      (
        module,
      ) =>
        module.kode
          .trim()
          .toUpperCase() ===
        normalizedCode,
    ) ??
    null
  );

}


/* =====================================================
   APPROVAL MODULE
     
   Tidak menentukan harga.

   Hanya mencari module berdasarkan
   kode yang berasal dari database.
===================================================== */

export function getApprovalModule(
  modules:
    AddonModule[],
): AddonModule | null {

  return findAddonModule(
    modules,
    "APPROVAL",
  );

}
