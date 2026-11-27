//======================================================
// apps/web/app/(auth)/setup-awal/(company)/step4-pricing/hooks/use-pricing.ts
//======================================================

"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  createPricingMap,
  getPricingBidangUsaha,
  getBidangUsaha,
  mergeBidangPricing,
} from "../services/pricing.service";

import {
  getAddonModules,
  getAddonPrice,
} from "../services/addon-module.service";

import type {
  AddonModule,
  SelectedAddonModule,
} from "../types/addon-module.types";

import type {
  BillingPeriod,
  BidangUsaha,
  PricingRow,
  UnitForm,
} from "../types/pricing.types";


/* =====================================================
   TYPES
===================================================== */

type UsePricingOptions = {
  initialBidangIds?: string[];

  initialBillingPeriod?:
    BillingPeriod;

  initialUnitMap?:
    Record<
      string,
      UnitForm[]
    >;

  initialAddons?:
    SelectedAddonModule[];

  isEO?:
    boolean;
};


type UsePricingReturn = {

  loading:
    boolean;

  addonLoading:
    boolean;

  error:
    string | null;

  bidangList:
    BidangUsaha[];

  addonModules:
    AddonModule[];

  selectedBidang:
    string[];

  billingPeriod:
    BillingPeriod;

  unitMap:
    Record<
      string,
      UnitForm[]
    >;

  selectedAddons:
    SelectedAddonModule[];

  rows:
    PricingRow[];

  bidangSubtotal:
    number;

  addonSubtotal:
    number;

  totalPrice:
    number;

  setBillingPeriod:
    (
      value: BillingPeriod,
    ) => void;

  setUnitMap:
    React.Dispatch<
      React.SetStateAction<
        Record<
          string,
          UnitForm[]
        >
      >
    >;

  toggleAddon:
    (
      module: AddonModule,
    ) => void;

  removeAddon:
    (
      moduleId: string,
    ) => void;

  reload:
    () => Promise<void>;
};


/* =====================================================
   HOOK
===================================================== */

export function usePricing(
  options:
    UsePricingOptions = {},
): UsePricingReturn {

  const {
    initialBidangIds = [],
    initialBillingPeriod = "monthly",
    initialUnitMap = {},
    initialAddons = [],
    isEO = false,
  } = options;


  /* ===================================================
     STATE
  =================================================== */

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    addonLoading,
    setAddonLoading,
  ] = useState(true);

  const [
    error,
    setError,
  ] = useState<
    string | null
  >(null);

  const [
    bidangList,
    setBidangList,
  ] = useState<
    BidangUsaha[]
  >([]);

  const [
    addonModules,
    setAddonModules,
  ] = useState<
    AddonModule[]
  >([]);

  const [
    selectedBidang,
    setSelectedBidang,
  ] = useState<
    string[]
  >(initialBidangIds);

  const [
    billingPeriod,
    setBillingPeriod,
  ] = useState<
    BillingPeriod
  >(
    initialBillingPeriod,
  );

  const [
    unitMap,
    setUnitMap,
  ] = useState<
    Record<
      string,
      UnitForm[]
    >
  >(
    initialUnitMap,
  );

  const [
    selectedAddons,
    setSelectedAddons,
  ] = useState<
    SelectedAddonModule[]
  >(
    initialAddons,
  );


  /* ===================================================
     SYNC INITIAL DATA
     
     Penting:
     Data initial berasal dari page setelah
     localStorage selesai dibaca.

     useState(initialValue) hanya membaca
     initialValue pada render pertama.

     Karena itu data dari parent harus
     disinkronkan ketika berubah.
  =================================================== */

  useEffect(() => {

    setSelectedBidang(
      initialBidangIds,
    );

  }, [
    initialBidangIds,
  ]);


  useEffect(() => {

    setBillingPeriod(
      initialBillingPeriod,
    );

  }, [
    initialBillingPeriod,
  ]);


  useEffect(() => {

    setUnitMap(
      initialUnitMap,
    );

  }, [
    initialUnitMap,
  ]);


  useEffect(() => {

    setSelectedAddons(
      initialAddons,
    );

  }, [
    initialAddons,
  ]);


  /* ===================================================
     LOAD MASTER + PRICING
     
     BIDANG:
       master/public/business-fields
       +
       master/pricing-bidang-usaha

     ADDON:
       master/pricing-addon

     Tidak menggunakan core.menus.
  =================================================== */

  const load =
    useCallback(
      async () => {

        setLoading(true);
        setAddonLoading(true);
        setError(null);

        try {

          const [
            bidang,
            pricing,
            addons,
          ] =
            await Promise.all([
              getBidangUsaha(),
              getPricingBidangUsaha(),
              getAddonModules(),
            ]);


          /* ===========================================
             MERGE BIDANG + PRICING
          =========================================== */

          const pricingMap =
            createPricingMap(
              pricing,
            );


          const merged =
            mergeBidangPricing(
              bidang,
              pricingMap,
            );


          setBidangList(
            merged,
          );


          setAddonModules(
            addons,
          );

        } catch (
          err: unknown
        ) {

          console.error(
            "LOAD STEP 4 PRICING ERROR:",
            err,
          );

          setError(
            err instanceof Error
              ? err.message
              : "Gagal memuat pricing.",
          );

        } finally {

          setLoading(false);
          setAddonLoading(false);

        }

      },
      [],
    );


  /* ===================================================
     INITIAL LOAD
  =================================================== */

  useEffect(() => {

    void load();

  }, [
    load,
  ]);



  /* ===================================================
     EFFECTIVE BIDANG
     
     Normal:
       menggunakan bidang yang dipilih Step 2.

     EO:
       menggunakan bidang dengan kode EO.
  =================================================== */

  const effectiveBidangIds =
    useMemo(
      () => {

        if (!isEO) {

          return selectedBidang;

        }


        return bidangList
          .filter(
            (bidang) =>
              String(
                bidang.kode ??
                "",
              )
                .trim()
                .toUpperCase() ===
              "EO",
          )
          .map(
            (bidang) =>
              bidang.id,
          );

      },
      [
        isEO,
        selectedBidang,
        bidangList,
      ],
    );


  /* ===================================================
     PRICING ROWS
     
     PERHITUNGAN:

       harga bidang
       ×
       jumlah unit Step 3
       =
       subtotal bidang
  =================================================== */

  const rows =
    useMemo<
      PricingRow[]
    >(
      () => {

        return effectiveBidangIds
          .map(
            (id) => {

              const bidang =
                bidangList.find(
                  (item) =>
                    item.id ===
                    id,
                );


              if (!bidang) {
                return null;
              }


              /* =======================================
                 JUMLAH UNIT
                 
                 Sumber:
                   onboarding_setup.step3_units[id]

                 Untuk EO:
                   selalu 1.
              ======================================= */

              const unitCount =
                isEO
                  ? 1
                  : (
                      unitMap[id]
                        ?.length ??
                      0
                    );


              /* =======================================
                 PRICING SESUAI BILLING PERIOD
              ======================================= */

              const billingCycle =
                billingPeriod ===
                "yearly"
                  ? "YEARLY"
                  : "MONTHLY";


              const pricing =
                bidang.pricing?.find(
                  (item) =>
                    String(
                      item.billing_cycle ??
                      "",
                    )
                      .trim()
                      .toUpperCase() ===
                      billingCycle &&
                    item.is_active !==
                      false,
                );


              /*
               * Prioritas:
               *
               * final_price
               * ↓
               * price
               * ↓
               * 0
               */

              const price =
                Number(
                  pricing?.final_price ??
                  pricing?.price ??
                  0,
                );


              const discountRp =
                Number(
                  pricing?.discount_rp ??
                  0,
                );


              const discountPct =
                Number(
                  pricing?.discount_pct ??
                  0,
                );


              /*
               * INI PERHITUNGAN UTAMA BIDANG.
               *
               * Contoh:
               *
               * harga = Rp 500.000
               * unit  = 3
               *
               * subtotal =
               * 500.000 × 3
               * = 1.500.000
               */

              const subtotal =
                price *
                unitCount;


              return {

                id,

                nama:
                  bidang.nama,

                unitCount,

                price_per_unit:
                  price,

                discount_rp:
                  discountRp,

                discount_pct:
                  discountPct,

                subtotal,

              };

            },
          )
          .filter(
            (
              row,
            ): row is PricingRow =>
              row !== null,
          );

      },
      [
        effectiveBidangIds,
        bidangList,
        unitMap,
        billingPeriod,
        isEO,
      ],
    );


  /* ===================================================
     BIDANG SUBTOTAL
  =================================================== */

  const bidangSubtotal =
    useMemo(
      () =>
        rows.reduce(
          (
            total,
            row,
          ) =>
            total +
            Number(
              row.subtotal ||
              0,
            ),
          0,
        ),
      [
        rows,
      ],
    );


  /* ===================================================
     ADDON SUBTOTAL
     
     Harga addon sudah disimpan
     sesuai billing period aktif.
  =================================================== */

  const addonSubtotal =
    useMemo(
      () =>
        selectedAddons.reduce(
          (
            total,
            addon,
          ) =>
            total +
            Number(
              addon.price ??
              0,
            ),
          0,
        ),
      [
        selectedAddons,
      ],
    );


  /* ===================================================
     TOTAL
  =================================================== */

  const totalPrice =
    useMemo(
      () =>
        bidangSubtotal +
        addonSubtotal,
      [
        bidangSubtotal,
        addonSubtotal,
      ],
    );


  /* ===================================================
     TOGGLE ADDON
  =================================================== */

  const toggleAddon =
    useCallback(
      (
        module:
          AddonModule,
      ) => {

        setSelectedAddons(
          (previous) => {

            const exists =
              previous.some(
                (item) =>
                  item.module_id ===
                  module.id,
              );


            /* =========================================
               REMOVE
            ========================================= */

            if (exists) {

              return previous.filter(
                (item) =>
                  item.module_id !==
                  module.id,
              );

            }


            /* =========================================
               ADD
               
               Harga diambil dari:
                 master.pricing_addon_modules
               
               melalui AddonModule mapping.
            ========================================= */

            const price =
              getAddonPrice(
                module,
                billingPeriod,
              );


            return [
              ...previous,

              {
                module_id:
                  module.id,

                module_code:
                  module.kode,

                module_name:
                  module.nama,

                billing_period:
                  billingPeriod,

                price,

              },

            ];

          },
        );

      },
      [
        billingPeriod,
      ],
    );


  /* ===================================================
     REMOVE ADDON
  =================================================== */

  const removeAddon =
    useCallback(
      (
        moduleId:
          string,
      ) => {

        setSelectedAddons(
          (previous) =>
            previous.filter(
              (item) =>
                item.module_id !==
                moduleId,
            ),
        );

      },
      [],
    );


  /* ===================================================
     UPDATE ADDON PRICE
     
     Ketika billing berubah:
     
       MONTHLY → YEARLY
       YEARLY  → MONTHLY
     
     harga addon yang sudah dipilih
     harus ikut berubah.
  =================================================== */

  useEffect(() => {

    if (
      addonModules.length === 0
    ) {
      return;
    }


    setSelectedAddons(
      (previous) =>
        previous.map(
          (selected) => {

            const module =
              addonModules.find(
                (item) =>
                  item.id ===
                  selected.module_id,
              );


            if (!module) {
              return selected;
            }


            return {

              ...selected,

              billing_period:
                billingPeriod,

              price:
                getAddonPrice(
                  module,
                  billingPeriod,
                ),

            };

          },
        ),
    );

  }, [
    billingPeriod,
    addonModules,
  ]);


  /* ===================================================
     RETURN
  =================================================== */

  return {

    loading,

    addonLoading,

    error,

    bidangList,

    addonModules,

    selectedBidang,

    billingPeriod,

    unitMap,

    selectedAddons,

    rows,

    bidangSubtotal,

    addonSubtotal,

    totalPrice,

    setBillingPeriod,

    setUnitMap,

    toggleAddon,

    removeAddon,

    reload:
      load,

  };

}
