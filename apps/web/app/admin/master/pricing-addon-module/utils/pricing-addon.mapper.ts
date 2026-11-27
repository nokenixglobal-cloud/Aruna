//======================================================
// apps/web/app/admin/master/pricing-addon-module/utils/pricing-addon.mapper.ts
//======================================================

import type {
  AddonMenuType,
  AddonModuleRecord,
  PricingAddonRecord,
  PricingAddonRowType,
} from "../types/pricing-addon.types";


/* =====================================================
   HELPERS
===================================================== */

/**
 * Menu Add-on yang valid:
 *
 * - level 4
 * - parent_id NULL
 * - aktif
 * - visible
 * - memiliki module
 */
function isValidAddonMenu(
  menu: AddonMenuType,
): boolean {

  if (
    Number(menu.level) !== 4
  ) {
    return false;
  }


  if (
    menu.parent_id !== null &&
    menu.parent_id !== undefined &&
    menu.parent_id !== ""
  ) {
    return false;
  }


  if (
    menu.is_active !== true
  ) {
    return false;
  }


  if (
    menu.is_visible === false
  ) {
    return false;
  }


  return !!(
    menu.module?.trim()
  );

}


/**
 * Ambil module key dari menu.
 *
 * SOURCE:
 * core.menus.module
 */
function getModuleKey(
  menu: AddonMenuType,
): string | undefined {

  const moduleKey =
    menu.module
      ?.trim()
      .toLowerCase();


  if (!moduleKey) {
    return undefined;
  }


  return moduleKey;

}


/**
 * Cari Addon Module berdasarkan
 * core.menus.module.
 *
 * RELATION:
 *
 * core.menus.module
 *       =
 * master.addon_modules.module_key
 */
function findAddonModule(
  menu: AddonMenuType,
  addonModules: AddonModuleRecord[],
): AddonModuleRecord | undefined {

  const moduleKey =
    getModuleKey(
      menu,
    );


  if (!moduleKey) {
    return undefined;
  }


  return addonModules.find(
    (
      item,
    ) => {

      const addonModuleKey =
        item.module_key
          ?.trim()
          .toLowerCase();


      return (
        addonModuleKey ===
          moduleKey &&
        item.is_active ===
          true
      );

    },
  );

}


/* =====================================================
   BUILD TABLE
===================================================== */

export function buildPricingAddonRows(
  addonMenus: AddonMenuType[],
  addonModules: AddonModuleRecord[],
  pricing: PricingAddonRecord[],
): PricingAddonRowType[] {

  const rows:
    PricingAddonRowType[] = [];


  for (
    const menu of addonMenus
  ) {

    /* ===============================================
       VALID MENU
    =============================================== */

    if (
      !isValidAddonMenu(
        menu,
      )
    ) {
      continue;
    }


    /* ===============================================
       ADDON MODULE
    =============================================== */

    const addonModule =
      findAddonModule(
        menu,
        addonModules,
      );


    if (!addonModule) {
      continue;
    }


    /* ===============================================
       YEARLY
    =============================================== */

    const yearly =
      pricing.find(
        (
          item,
        ) =>
          item.addon_module_id ===
            addonModule.id &&
          item.billing_cycle ===
            "YEARLY",
      );


    /* ===============================================
       MONTHLY
    =============================================== */

    const monthly =
      pricing.find(
        (
          item,
        ) =>
          item.addon_module_id ===
            addonModule.id &&
          item.billing_cycle ===
            "MONTHLY",
      );


    /* ===============================================
       HANYA TAMPILKAN YANG SUDAH
       MEMILIKI PRICING
    =============================================== */

    if (
      !yearly &&
      !monthly
    ) {
      continue;
    }


    /* ===============================================
       ROW
    =============================================== */

    rows.push({

      addonModuleId:
        addonModule.id,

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
        menu.is_active === true &&
        addonModule.is_active === true,

    });

  }


  return rows;

}


/* =====================================================
   AVAILABLE MENUS
     
   Menu yang boleh dipilih untuk pricing baru.

   SYARAT:
   - level 4
   - parent_id NULL
   - aktif
   - visible
   - memiliki module
   - memiliki addon module
   - addon module aktif
   - belum memiliki pricing
===================================================== */

export function getAvailableAddonMenus(
  addonMenus: AddonMenuType[],
  addonModules: AddonModuleRecord[],
  rows: PricingAddonRowType[],
): AddonMenuType[] {

  return addonMenus.filter(
    (
      menu,
    ) => {

      /* ===============================================
         VALID MENU
      =============================================== */

      if (
        !isValidAddonMenu(
          menu,
        )
      ) {
        return false;
      }


      /* ===============================================
         ADDON MODULE
      =============================================== */

      const addonModule =
        findAddonModule(
          menu,
          addonModules,
        );


      if (!addonModule) {
        return false;
      }


      /* ===============================================
         SUDAH ADA PRICING?
      =============================================== */

      const alreadyHasPricing =
        rows.some(
          (
            row,
          ) =>
            row.addonModuleId ===
            addonModule.id,
        );


      if (
        alreadyHasPricing
      ) {
        return false;
      }


      return true;

    },
  );

}


/* =====================================================
   FIND ROW BY MODULE
===================================================== */

export function findPricingAddonRow(
  menu: AddonMenuType,
  addonModules: AddonModuleRecord[],
  rows: PricingAddonRowType[],
): PricingAddonRowType | undefined {

  const addonModule =
    findAddonModule(
      menu,
      addonModules,
    );


  if (!addonModule) {
    return undefined;
  }


  return rows.find(
    (
      row,
    ) =>
      row.addonModuleId ===
      addonModule.id,
  );

}