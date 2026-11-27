//======================================================
// apps/web/app/admin/master/pricing-addon-module/hooks/use-pricing-addon.ts
//======================================================

"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import type {
  AddonMenuType,
  AddonModuleRecord,
  BillingCycle,
  PricingAddonFormData,
  PricingAddonRecord,
  PricingAddonRowType,
} from "../types/pricing-addon.types";

import {
  createPricingAddon,
  deletePricingAddon,
  getAddonMenus,
  getAddonModules,
  getPricingAddon,
  resolveAddonModuleId,
  updatePricingAddon,
} from "../services/pricing-addon.service";


/* =====================================================
   DEFAULT FORM
===================================================== */

const DEFAULT_FORM:
  PricingAddonFormData = {

  /*
   * SOURCE PILIHAN UI
   *
   * core.menus.id
   */
  menuId:
    "",

  /*
   * RESOLVED VALUE
   *
   * master.addon_modules.id
   *
   * Tidak dipilih langsung oleh
   * dropdown.
   */
  addonModuleId:
    undefined,

  hargaTahunan:
    0,

  hargaBulanan:
    0,

};


/* =====================================================
   HOOK
===================================================== */

export default function usePricingAddon() {

  /* ===================================================
     STATE
  =================================================== */

  const [
    loading,
    setLoading,
  ] = useState(false);


  const [
    menus,
    setMenus,
  ] = useState<
    AddonMenuType[]
  >([]);


  const [
    addonModules,
    setAddonModules,
  ] = useState<
    AddonModuleRecord[]
  >([]);


  const [
    pricing,
    setPricing,
  ] = useState<
    PricingAddonRecord[]
  >([]);


  const [
    form,
    setForm,
  ] = useState<
    PricingAddonFormData
  >(
    DEFAULT_FORM,
  );


  const [
    selectedRow,
    setSelectedRow,
  ] = useState<
    PricingAddonRowType | null
  >(null);


  const [
    openForm,
    setOpenForm,
  ] = useState(false);


  /* ===================================================
     LOAD
  =================================================== */

  const load =
    useCallback(
      async () => {

        try {

          setLoading(
            true,
          );


          const [
            menuData,
            moduleData,
            pricingData,
          ] =
            await Promise.all([

              getAddonMenus(),

              getAddonModules(),

              getPricingAddon(),

            ]);


          setMenus(
            menuData,
          );


          setAddonModules(
            moduleData,
          );


          setPricing(
            pricingData,
          );

        } catch (
          error
        ) {

          console.error(
            "[PRICING ADDON] Gagal memuat data:",
            error,
          );

        } finally {

          setLoading(
            false,
          );

        }

      },
      [],
    );


  /* ===================================================
     INITIAL LOAD
  =================================================== */

  useEffect(
    () => {

      void load();

    },
    [
      load,
    ],
  );


  /* ===================================================
     TABLE ROWS
     
     SOURCE:

     core.menus
          ↓
     level 4
          ↓
     parent_id NULL
          ↓
     menu.module
          ↓
     addon_modules.module_key
          ↓
     addon_modules.id
          ↓
     pricing_addon_modules.addon_module_id
  =================================================== */

  const rows =
    useMemo(
      (): PricingAddonRowType[] => {

        const result:
          PricingAddonRowType[] = [];


        for (
          const menu of menus
        ) {

          /* =========================================
             LEVEL 4
          ========================================= */

          if (
            Number(
              menu.level,
            ) !== 4
          ) {

            continue;

          }


          /* =========================================
             ROOT MENU
          ========================================= */

          const hasNoParent =
            menu.parent_id ===
              null ||
            menu.parent_id ===
              undefined ||
            menu.parent_id ===
              "";


          if (
            !hasNoParent
          ) {

            continue;

          }


          /* =========================================
             ACTIVE
          ========================================= */

          if (
            menu.is_active !==
            true
          ) {

            continue;

          }


          /* =========================================
             VISIBLE
          ========================================= */

          if (
            menu.is_visible ===
            false
          ) {

            continue;

          }


          /* =========================================
             MODULE KEY
          ========================================= */

          const moduleKey =
            menu.module
              ?.trim()
              .toLowerCase();


          if (
            !moduleKey
          ) {

            continue;

          }


          /* =========================================
             RESOLVE ADDON MODULE
             
             JANGAN memakai menu.id
             sebagai addonModuleId.
             
             Cocokkan:

             core.menus.module
                    =
             addon_modules.module_key
          ========================================= */

          const addonModule =
            addonModules.find(
              (
                item,
              ) =>
                item.module_key
                  ?.trim()
                  .toLowerCase() ===
                moduleKey,
            );


          if (
            !addonModule
          ) {

            continue;

          }


          const addonModuleId =
            addonModule.id;


          if (
            !addonModuleId
          ) {

            continue;

          }


          /* =========================================
             YEARLY
          ========================================= */

          const yearly =
            pricing.find(
              (
                item,
              ) =>

                String(
                  item.addon_module_id,
                ) ===
                  String(
                    addonModuleId,
                  ) &&

                String(
                  item.billing_cycle,
                ).toUpperCase() ===
                  "YEARLY",

            );


          /* =========================================
             MONTHLY
          ========================================= */

          const monthly =
            pricing.find(
              (
                item,
              ) =>

                String(
                  item.addon_module_id,
                ) ===
                  String(
                    addonModuleId,
                  ) &&

                String(
                  item.billing_cycle,
                ).toUpperCase() ===
                  "MONTHLY",

            );


          /* =========================================
             TIDAK ADA PRICING
          ========================================= */

          if (
            !yearly &&
            !monthly
          ) {

            continue;

          }


          /* =========================================
             PUSH ROW
          ========================================= */

          result.push({

            addonModuleId,

            menuId:
              menu.id,

            menuNama:
              menu.label,

            menuKey:
              menu.key,

            menuIcon:
              menu.icon ??
              undefined,

            menuRoute:
              menu.route ??
              undefined,

            menuDescription:
              menu.description ??
              undefined,

            parentId:
              menu.parent_id ??
              undefined,

            moduleKey,

            yearlyId:
              yearly?.id,

            monthlyId:
              monthly?.id,

            hargaTahunan:
              yearly?.final_price ??
              yearly?.price,

            hargaBulanan:
              monthly?.final_price ??
              monthly?.price,

            isActive:
              menu.is_active ===
                true &&

              addonModule.is_active ===
                true,

          });

        }


        return result;

      },
      [
        menus,
        addonModules,
        pricing,
      ],
    );


  /* ===================================================
     AVAILABLE ADDON MENUS

     SOURCE UTAMA:
     core.menus

     SYARAT:

     - level = 4
     - parent_id IS NULL
     - aktif
     - visible
     - module tersedia

     Tidak wajib sudah mempunyai
     pricing.

     Jika addon_modules sudah ada
     tetapi belum mempunyai pricing,
     menu tetap tersedia.

     Jika addon_modules belum ada,
     menu juga tetap tersedia.
  =================================================== */

  const availableAddonMenus =
    useMemo(
      () => {

        return menus.filter(
          (
            menu,
          ) => {

            /* =======================================
               LEVEL 4
            ======================================= */

            if (
              Number(
                menu.level,
              ) !== 4
            ) {

              return false;

            }


            /* =======================================
               ROOT
            ======================================= */

            const hasNoParent =
              menu.parent_id ===
                null ||
              menu.parent_id ===
                undefined ||
              menu.parent_id ===
                "";


            if (
              !hasNoParent
            ) {

              return false;

            }


            /* =======================================
               ACTIVE
            ======================================= */

            if (
              menu.is_active !==
                true
            ) {

              return false;

            }


            /* =======================================
               VISIBLE
            ======================================= */

            if (
              menu.is_visible ===
                false
            ) {

              return false;

            }


            /* =======================================
               MODULE KEY
            ======================================= */

            const moduleKey =
              menu.module
                ?.trim()
                .toLowerCase();


            if (
              !moduleKey
            ) {

              return false;

            }


            /* =======================================
               EDIT
               
               Menu yang sedang diedit
               selalu boleh tampil.
            ======================================= */

            if (
              selectedRow &&
              selectedRow.menuId ===
                menu.id
            ) {

              return true;

            }


            /* =======================================
               RESOLVE EXISTING MODULE
            ======================================= */

            const addonModule =
              addonModules.find(
                (
                  item,
                ) =>
                  item.module_key
                    ?.trim()
                    .toLowerCase() ===
                  moduleKey,
              );


            /*
             * Belum ada addon module:
             *
             * Tetap tampil.
             *
             * Resolver backend nantinya
             * akan membuat addon module.
             */

            if (
              !addonModule
            ) {

              return true;

            }


            /* =======================================
               CHECK EXISTING PRICING
            ======================================= */

            const alreadyPriced =
              pricing.some(
                (
                  item,
                ) =>

                  String(
                    item.addon_module_id,
                  ) ===
                    String(
                      addonModule.id,
                    ) &&

                  item.is_active ===
                    true,

              );


            return !alreadyPriced;

          },
        );

      },
      [
        menus,
        addonModules,
        pricing,
        selectedRow,
      ],
    );


  /* ===================================================
     UPDATE FIELD
  =================================================== */

  const updateField =
    useCallback(
      <
        K extends keyof
        PricingAddonFormData
      >(
        field: K,
        value:
          PricingAddonFormData[K],
      ) => {

        setForm(
          (
            previous,
          ) => ({

            ...previous,

            [field]:
              value,

          }),
        );

      },
      [],
    );


  /* ===================================================
     RESET
  =================================================== */

  const resetForm =
    useCallback(
      () => {

        setForm({
          ...DEFAULT_FORM,
        });


        setSelectedRow(
          null,
        );

      },
      [],
    );


  /* ===================================================
     OPEN CREATE
  =================================================== */

  const openCreate =
    useCallback(
      () => {

        resetForm();


        setOpenForm(
          true,
        );

      },
      [
        resetForm,
      ],
    );


  /* ===================================================
     OPEN EDIT
  =================================================== */

  const openEdit =
    useCallback(
      (
        row:
          PricingAddonRowType,
      ) => {

        setSelectedRow(
          row,
        );


        setForm({

          /*
           * Dropdown memilih
           * core.menus.id.
           */

          menuId:
            row.menuId,


          /*
           * Pricing sudah mempunyai
           * addon_modules.id.
           */

          addonModuleId:
            row.addonModuleId,


          hargaTahunan:
            row.hargaTahunan ??
            0,


          hargaBulanan:
            row.hargaBulanan ??
            0,

        });


        setOpenForm(
          true,
        );

      },
      [],
    );


  /* ===================================================
     CLOSE
  =================================================== */

  const closeForm =
    useCallback(
      () => {

        setOpenForm(
          false,
        );


        resetForm();

      },
      [
        resetForm,
      ],
    );


  /* ===================================================
     RESOLVE CURRENT ADDON MODULE
     
     core.menus.id
          ↓
     core.menus.module
          ↓
     addon_modules.module_key
          ↓
     addon_modules.id
  =================================================== */

  const resolveCurrentAddonModuleId =
    useCallback(
      (
        menuId:
          string,
      ): string | undefined => {

        const menu =
          menus.find(
            (
              item,
            ) =>
              item.id ===
              menuId,
          );


        if (
          !menu
        ) {

          return undefined;

        }


        const moduleKey =
          menu.module
            ?.trim()
            .toLowerCase();


        if (
          !moduleKey
        ) {

          return undefined;

        }


        const addonModule =
          addonModules.find(
            (
              item,
            ) =>
              item.module_key
                ?.trim()
                .toLowerCase() ===
              moduleKey,
          );


        return addonModule?.id;

      },
      [
        menus,
        addonModules,
      ],
    );


  /* ===================================================
     SAVE ONE BILLING CYCLE
  =================================================== */

  const savePricing =
    useCallback(
      async (
        addonModuleId:
          string,

        billingCycle:
          BillingCycle,

        price:
          number,

        existingId?:
          string,
      ) => {

        /*
         * Harga 0 tidak dibuat.
         *
         * Untuk update existing pricing,
         * harga 0 juga tidak mengubah data.
         */

        if (
          price <= 0
        ) {

          return;

        }


        const payload = {

          addon_module_id:
            addonModuleId,

          billing_cycle:
            billingCycle,

          price,

          discount_rp:
            0,

          discount_pct:
            0,

          final_price:
            price,

        };


        if (
          existingId
        ) {

          await updatePricingAddon(
            existingId,
            payload,
          );

        } else {

          await createPricingAddon(
            payload,
          );

        }

      },
      [],
    );


  /* ===================================================
     SUBMIT
     
     FLOW:

     core.menus.id
          ↓
     core.menus.module
          ↓
     addon_modules.module_key
          ↓
     addon_modules.id
          ↓
     pricing_addon_modules
  =================================================== */

  const submit =
    useCallback(
      async () => {

        /* =========================================
           MENU WAJIB DIPILIH
        ========================================= */

        if (
          !form.menuId
        ) {

          console.error(
            "[PRICING ADDON] Menu Add-on wajib dipilih.",
          );

          return;

        }


        /* =========================================
           MINIMAL SATU HARGA
        ========================================= */

        if (
          form.hargaTahunan <= 0 &&
          form.hargaBulanan <= 0
        ) {

          console.error(
            "[PRICING ADDON] Minimal satu harga harus diisi.",
          );

          return;

        }


        /* =========================================
           CARI MENU
        ========================================= */

        const menu =
          menus.find(
            (
              item,
            ) =>
              item.id ===
              form.menuId,
          );


        if (
          !menu
        ) {

          console.error(
            "[PRICING ADDON] Menu tidak ditemukan:",
            form.menuId,
          );

          return;

        }


        /* =========================================
           VALIDASI LEVEL
        ========================================= */

        if (
          Number(
            menu.level,
          ) !== 4
        ) {

          console.error(
            "[PRICING ADDON] Menu harus berada pada Level 4:",
            form.menuId,
          );

          return;

        }


        /* =========================================
           VALIDASI ROOT
        ========================================= */

        const hasNoParent =
          menu.parent_id ===
            null ||
          menu.parent_id ===
            undefined ||
          menu.parent_id ===
            "";


        if (
          !hasNoParent
        ) {

          console.error(
            "[PRICING ADDON] Menu Add-on harus merupakan root menu:",
            form.menuId,
          );

          return;

        }


        /* =========================================
           VALIDASI ACTIVE
        ========================================= */

        if (
          menu.is_active !==
          true
        ) {

          console.error(
            "[PRICING ADDON] Menu Add-on tidak aktif:",
            form.menuId,
          );

          return;

        }


        /* =========================================
           VALIDASI VISIBLE
        ========================================= */

        if (
          menu.is_visible ===
          false
        ) {

          console.error(
            "[PRICING ADDON] Menu Add-on tidak visible:",
            form.menuId,
          );

          return;

        }


        /* =========================================
           MODULE KEY
        ========================================= */

        const moduleKey =
          menu.module
            ?.trim()
            .toLowerCase();


        if (
          !moduleKey
        ) {

          console.error(
            "[PRICING ADDON] Menu tidak mempunyai module key:",
            form.menuId,
          );

          return;

        }


        try {

          setLoading(
            true,
          );


          /* =======================================
             RESOLVE ADDON MODULE
             
             PRIORITAS:

             1. addonModuleId dari edit
             2. resolve dari core.menus
          ======================================= */

          const addonModuleId =
            form.addonModuleId ??
            resolveCurrentAddonModuleId(
              form.menuId,
            );


          /* =======================================
             ADDON MODULE BELUM ADA
             
             Untuk saat ini jangan membuat UUID
             dari frontend.
             
             Backend resolver harus menyediakan
             addon_modules berdasarkan module_key.
          ======================================= */

          if (
            !addonModuleId
          ) {

            throw new Error(
              `Addon module untuk module key "${moduleKey}" belum tersedia. Backend resolver diperlukan untuk membuat addon module dari core.menus.module.`,
            );

          }


          /* =======================================
             YEARLY
          ======================================= */

          await savePricing(

            addonModuleId,

            "YEARLY",

            form.hargaTahunan,

            selectedRow?.yearlyId,

          );


          /* =======================================
             MONTHLY
          ======================================= */

          await savePricing(

            addonModuleId,

            "MONTHLY",

            form.hargaBulanan,

            selectedRow?.monthlyId,

          );


          /* =======================================
             CLOSE
          ======================================= */

          closeForm();


          /* =======================================
             REFRESH
          ======================================= */

          await load();

        } catch (
          error
        ) {

          console.error(
            "[PRICING ADDON] Gagal menyimpan:",
            error,
          );

          throw error;

        } finally {

          setLoading(
            false,
          );

        }

      },
      [
        form,
        menus,
        selectedRow,
        resolveCurrentAddonModuleId,
        savePricing,
        closeForm,
        load,
      ],
    );


  /* ===================================================
     REMOVE
     
     Soft delete pricing.
     
     Tidak menghapus:
       - master.addon_modules
       - core.menus
  =================================================== */

  const remove =
    useCallback(
      async (
        row:
          PricingAddonRowType,
      ) => {

        try {

          setLoading(
            true,
          );


          /* =======================================
             YEARLY
          ======================================= */

          if (
            row.yearlyId
          ) {

            await deletePricingAddon(
              row.yearlyId,
            );

          }


          /* =======================================
             MONTHLY
          ======================================= */

          if (
            row.monthlyId
          ) {

            await deletePricingAddon(
              row.monthlyId,
            );

          }


          /* =======================================
             REFRESH
          ======================================= */

          await load();

        } catch (
          error
        ) {

          console.error(
            "[PRICING ADDON] Gagal menghapus pricing:",
            error,
          );

          throw error;

        } finally {

          setLoading(
            false,
          );

        }

      },
      [
        load,
      ],
    );


  /* ===================================================
     RETURN
  =================================================== */

  return {

    loading,

    menus,

    addonModules,

    pricing,

    rows,

    form,

    openForm,

    selectedRow,

    availableAddonMenus,

    load,

    updateField,

    openCreate,

    openEdit,

    closeForm,

    submit,

    remove,

  };

}