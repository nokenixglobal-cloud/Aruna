//======================================================
// apps/web/app/admin/master/pricing-addon-module/services/pricing-addon.service.ts
//======================================================

import axios from "@/lib/axios";

import type {
  AddonMenuType,
  AddonModuleRecord,
  PricingAddonRecord,
  CreatePricingAddonPayload,
  UpdatePricingAddonPayload,
} from "../types/pricing-addon.types";


/* =====================================================
   API
===================================================== */

const PRICING_API =
  "/master/pricing-addon";

const MENU_API =
  "/menus";

const ADDON_MODULE_API =
  "/master/addon-modules";


/* =====================================================
   RESPONSE HELPER

   Backend NestJS controller menggunakan:

   return {
     data,
   };

   Sehingga Axios menerima:

   res.data = {
     data: [...]
   }

   Helper ini mengambil payload array
   secara konsisten.

   Tetap mendukung response array langsung
   apabila endpoint tertentu memang
   mengembalikan array tanpa wrapper.
===================================================== */

function extractArray<T>(
  value: unknown,
): T[] {

  /* ===============================================
     RESPONSE LANGSUNG ARRAY
  =============================================== */

  if (
    Array.isArray(
      value,
    )
  ) {

    return value as T[];

  }


  /* ===============================================
     RESPONSE WRAPPER

     {
       data: [...]
     }
  =============================================== */

  if (
    value &&
    typeof value === "object" &&
    "data" in value
  ) {

    const data =
      (
        value as {
          data?: unknown;
        }
      ).data;


    if (
      Array.isArray(
        data,
      )
    ) {

      return data as T[];

    }

  }


  return [];

}


/* =====================================================
   RESPONSE OBJECT HELPER

   Dipakai untuk endpoint resolver:

   {
     data: {
       id: "...",
       ...
     }
   }
===================================================== */

function extractData<T>(
  value: unknown,
): T | null {

  /* ===============================================
     WRAPPED RESPONSE
  =============================================== */

  if (
    value &&
    typeof value === "object" &&
    "data" in value
  ) {

    const data =
      (
        value as {
          data?: unknown;
        }
      ).data;


    if (
      data &&
      typeof data === "object"
    ) {

      return data as T;

    }

  }


  /* ===============================================
     DIRECT OBJECT
  =============================================== */

  if (
    value &&
    typeof value === "object"
  ) {

    return value as T;

  }


  return null;

}


/* =====================================================
   GET ADDON MENU

   SOURCE:
   core.menus

   ATURAN:

   Level 4
   +
   parent_id IS NULL
   +
   aktif
   +
   visible

   IMPORTANT:

   Dropdown berasal dari core.menus.

   Tidak bergantung pada:
     master.addon_modules

   Karena addon_modules dapat dibuat
   otomatis berdasarkan menu.module.
===================================================== */

export async function getAddonMenus(): Promise<
  AddonMenuType[]
> {

  const res =
    await axios.get(
      MENU_API,
    );


  /*
   * Backend endpoint menu dapat
   * mengembalikan:
   *
   * [
   *   ...
   * ]
   *
   * atau:
   *
   * {
   *   data: [...]
   * }
   */

  const menus =
    extractArray<AddonMenuType>(
      res.data,
    );


  return menus
    .filter(
      (
        menu,
      ) => {

        /* =======================================
           LEVEL 4
        ======================================= */

        const level =
          Number(
            menu.level,
          );


        if (
          level !== 4
        ) {

          return false;

        }


        /* =======================================
           ROOT MENU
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

           undefined dianggap visible.
        ======================================= */

        if (
          menu.is_visible ===
          false
        ) {

          return false;

        }


        /* =======================================
           MODULE KEY

           Add-on harus mempunyai
           module identifier.
        ======================================= */

        const moduleKey =
          menu.module
            ?.trim();


        if (
          !moduleKey
        ) {

          return false;

        }


        return true;

      },
    )
    .sort(
      (
        a,
        b,
      ) =>
        a.label.localeCompare(
          b.label,
          "id",
        ),
    );

}


/* =====================================================
   GET ADDON MODULES

   SOURCE:
   master.addon_modules

   Digunakan untuk:

   - resolve module
   - mendapatkan addon_module_id
   - mapping module_key
   - menentukan module aktif

   Dropdown TETAP berasal dari core.menus.
===================================================== */

export async function getAddonModules(): Promise<
  AddonModuleRecord[]
> {

  const res =
    await axios.get(
      ADDON_MODULE_API,
    );


  const modules =
    extractArray<AddonModuleRecord>(
      res.data,
    );


  return modules.filter(
    (
      item,
    ) =>
      item.is_active === true,
  );

}


/* =====================================================
   GET PRICING

   SOURCE:
   master.pricing_addon_modules

   Backend:

   GET /master/pricing-addon

   Response:

   {
     data: [...]
   }
===================================================== */

export async function getPricingAddon(): Promise<
  PricingAddonRecord[]
> {

  const res =
    await axios.get(
      PRICING_API,
    );


  return extractArray<PricingAddonRecord>(
    res.data,
  );

}


/* =====================================================
   CREATE PRICING
===================================================== */

export async function createPricingAddon(
  payload:
    CreatePricingAddonPayload,
): Promise<PricingAddonRecord> {

  const res =
    await axios.post(
      PRICING_API,
      payload,
    );


  const data =
    extractData<PricingAddonRecord>(
      res.data,
    );


  if (
    !data
  ) {

    throw new Error(
      "Response create pricing addon tidak valid.",
    );

  }


  return data;

}


/* =====================================================
   UPDATE PRICING

   Backend:

   PUT
   /master/pricing-addon/:id
===================================================== */

export async function updatePricingAddon(
  id: string,
  payload:
    UpdatePricingAddonPayload,
): Promise<PricingAddonRecord> {

  const res =
    await axios.put(
      `${PRICING_API}/${id}`,
      payload,
    );


  const data =
    extractData<PricingAddonRecord>(
      res.data,
    );


  if (
    !data
  ) {

    throw new Error(
      "Response update pricing addon tidak valid.",
    );

  }


  return data;

}


/* =====================================================
   DELETE / DEACTIVATE

   Backend tidak menggunakan DELETE.

   Backend:

   PATCH
   /master/pricing-addon/:id/deactivate
===================================================== */

export async function deletePricingAddon(
  id: string,
): Promise<PricingAddonRecord> {

  const res =
    await axios.patch(
      `${PRICING_API}/${id}/deactivate`,
    );


  const data =
    extractData<PricingAddonRecord>(
      res.data,
    );


  if (
    !data
  ) {

    throw new Error(
      "Response deactivate pricing addon tidak valid.",
    );

  }


  return data;

}


/* =====================================================
   RESOLVE ADDON MODULE ID

   RELATION:

   core.menus.module
          ↓
   master.addon_modules.module_key
          ↓
   master.addon_modules.id

   Contoh:

   core.menus.module
     approvals-center

          ↓

   addon_modules.module_key
     approvals-center

          ↓

   addon_modules.id
     88af2e9b-...
===================================================== */

export function resolveAddonModuleId(
  menu: AddonMenuType,
  addonModules:
    AddonModuleRecord[],
): string | undefined {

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
      ) => {

        const addonModuleKey =
          item.module_key
            ?.trim()
            .toLowerCase();


        return (
          addonModuleKey ===
            moduleKey &&
          item.is_active === true
        );

      },
    );


  return addonModule?.id;

}


/* =====================================================
   GET OR CREATE ADDON MODULE BY MENU

   SOURCE UTAMA:

   core.menus

   Flow:

   core.menus.module
        ↓
   POST /master/addon-modules/resolve
        ↓
   AddonModuleService
        ↓
   master.addon_modules
        ↓
   addon_modules.id

   Frontend TIDAK membuat UUID.
===================================================== */

export async function getOrCreateAddonModuleByMenu(
  menu: AddonMenuType,
): Promise<AddonModuleRecord> {

  const moduleKey =
    menu.module
      ?.trim()
      .toLowerCase();


  if (
    !moduleKey
  ) {

    throw new Error(
      "Menu tidak mempunyai module key.",
    );

  }


  const res =
    await axios.post(
      `${ADDON_MODULE_API}/resolve`,
      {
        module_key:
          moduleKey,

        nama:
          menu.label,

        description:
          menu.description ??
          null,

        icon:
          menu.icon ??
          null,
      },
    );


  const data =
    extractData<AddonModuleRecord>(
      res.data,
    );


  if (
    !data?.id
  ) {

    throw new Error(
      `Addon module gagal di-resolve untuk module key "${moduleKey}".`,
    );

  }


  return data;

}


/* =====================================================
   FIND ADDON MODULE BY MENU
===================================================== */

export function findAddonModuleByMenu(
  menu: AddonMenuType,
  addonModules:
    AddonModuleRecord[],
): AddonModuleRecord | undefined {

  const moduleKey =
    menu.module
      ?.trim()
      .toLowerCase();


  if (
    !moduleKey
  ) {

    return undefined;

  }


  return addonModules.find(
    (
      item,
    ) => {

      const itemModuleKey =
        item.module_key
          ?.trim()
          .toLowerCase();


      return (
        itemModuleKey ===
          moduleKey &&
        item.is_active === true
      );

    },
  );

}