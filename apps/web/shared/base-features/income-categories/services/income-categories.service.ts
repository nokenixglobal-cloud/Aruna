//===================================================================================
// apps\web\shared\base-features\income-categories\services\income-categories.service.ts
//===================================================================================

import type {
  IncomeCategory,
  IncomeType,
  CreateIncomeCategoryPayload,
  UpdateIncomeCategoryPayload,
  CreateIncomeTypePayload,
  UpdateIncomeTypePayload,
  IncomeCategoriesMode,
} from "../types/income-categories.types";

import {
  INCOME_CATEGORIES_API,
  INCOME_TYPES_API,
  MASTER_INCOME_CATEGORIES_API,
  MASTER_INCOME_TYPES_API,
  INCOME_CATEGORIES_DEFAULT_STATUS_API,
  USE_DEFAULT_INCOME_CATEGORIES_API,
} from "../utils/income-categories.constants";


/* =====================================================
   RESPONSE
===================================================== */

type ApiResponse<T> =
  | T
  | {
      data?: T;
    };

export interface IncomeCategoryDefaultStatus {
  available: boolean;
  availableCategories: number;
}

export interface UseDefaultIncomeCategoriesResult {
  success: boolean;
  addedCategories: number;
  addedTypes: number;
  available: boolean;
  availableCategories: number;
}


/* =====================================================
   ERROR HELPER
===================================================== */

async function handleResponse<T>(
  res: Response,
): Promise<T> {

  if (!res.ok) {

    const text =
      await res.text();

    let message =
      text ||
      `Request failed with status ${res.status}`;

    try {

      const parsed =
        JSON.parse(text);

      message =
        parsed?.message ??
        message;

      if (
        Array.isArray(
          parsed?.message,
        )
      ) {
        message =
          parsed.message.join(
            ", ",
          );
      }

    } catch {
      // Response bukan JSON.
    }

    throw new Error(
      message,
    );
  }

  return res.json();
}


/* =====================================================
   API RESOLVER
===================================================== */

function getCategoryApi(
  mode: IncomeCategoriesMode,
) {

  return mode === "SYSTEM"
    ? MASTER_INCOME_CATEGORIES_API
    : INCOME_CATEGORIES_API;
}


function getTypeApi(
  mode: IncomeCategoriesMode,
) {

  return mode === "SYSTEM"
    ? MASTER_INCOME_TYPES_API
    : INCOME_TYPES_API;
}


/* =====================================================
   NORMALIZE TYPE
===================================================== */

function normalizeIncomeType(
  item: any,
): IncomeType {

  return {

    id:
      String(
        item?.id ?? "",
      ),

    categoryId:
      String(
        item?.category_id ??
        item?.categoryId ??
        "",
      ),

    masterTypeId:
      item?.master_type_id ??
      item?.masterTypeId ??
      null,

    name:
      item?.name ??
      "",

    description:
      item?.description ??
      undefined,

    isActive:
      Boolean(
        item?.is_active ??
        item?.isActive ??
        true,
      ),
  };
}


/* =====================================================
   NORMALIZE CATEGORY
===================================================== */

function normalizeIncomeCategory(
  item: any,
): IncomeCategory {

  const types =
    Array.isArray(
      item?.types,
    )
      ? item.types
      : [];

  return {

    id:
      String(
        item?.id ?? "",
      ),

    masterCategoryId:
      item?.master_category_id ??
      item?.masterCategoryId ??
      null,

    name:
      item?.name ??
      "",

    description:
      item?.description ??
      undefined,

    isActive:
      Boolean(
        item?.is_active ??
        item?.isActive ??
        true,
      ),

    types:
      types.map(
        normalizeIncomeType,
      ),
  };
}


/* =====================================================
   LIST CATEGORIES
===================================================== */

export async function getIncomeCategories(
  mode: IncomeCategoriesMode = "COMPANY",
): Promise<IncomeCategory[]> {

  const res =
    await fetch(
      getCategoryApi(
        mode,
      ),
      {
        method: "GET",

        credentials:
          "include",

        cache:
          "no-store",
      },
    );

  const json:
    ApiResponse<any[]> =
    await handleResponse(
      res,
    );

  const list =
    Array.isArray(
      json,
    )
      ? json
      : Array.isArray(
          json?.data,
        )
        ? json.data
        : [];

  return list.map(
    normalizeIncomeCategory,
  );
}

export async function getIncomeCategoryDefaultStatus(): Promise<IncomeCategoryDefaultStatus> {
  const res = await fetch(INCOME_CATEGORIES_DEFAULT_STATUS_API, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });
  const result = await handleResponse<IncomeCategoryDefaultStatus>(res);
  return {
    available: Boolean(result?.available),
    availableCategories: Number(result?.availableCategories ?? 0),
  };
}

export async function useDefaultIncomeCategories(): Promise<UseDefaultIncomeCategoriesResult> {
  const res = await fetch(USE_DEFAULT_INCOME_CATEGORIES_API, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
  });
  const result = await handleResponse<UseDefaultIncomeCategoriesResult>(res);
  return {
    success: Boolean(result?.success),
    addedCategories: Number(result?.addedCategories ?? 0),
    addedTypes: Number(result?.addedTypes ?? 0),
    available: Boolean(result?.available),
    availableCategories: Number(result?.availableCategories ?? 0),
  };
}


/* =====================================================
   CREATE CATEGORY
===================================================== */

export async function createIncomeCategory(
  payload:
    CreateIncomeCategoryPayload,

  mode:
    IncomeCategoriesMode = "COMPANY",
): Promise<IncomeCategory> {

  const res =
    await fetch(
      getCategoryApi(
        mode,
      ),
      {
        method: "POST",

        credentials:
          "include",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify({
            name:
              payload.name.trim(),

            description:
              payload.description?.trim() ||
              "",
          }),
      },
    );

  const result =
    await handleResponse<any>(
      res,
    );

  return normalizeIncomeCategory(
    result?.data ??
    result,
  );
}


/* =====================================================
   UPDATE CATEGORY
===================================================== */

export async function updateIncomeCategory(
  id: string,

  payload:
    UpdateIncomeCategoryPayload,

  mode:
    IncomeCategoriesMode = "COMPANY",
): Promise<IncomeCategory> {

  const res =
    await fetch(
      `${getCategoryApi(
        mode,
      )}/${id}`,
      {
        method: "PATCH",

        credentials:
          "include",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify({

            ...(payload.name !== undefined && {
              name:
                payload.name.trim(),
            }),

            ...(payload.description !== undefined && {
              description:
                payload.description.trim(),
            }),

            ...(payload.is_active !== undefined && {
              is_active:
                payload.is_active,
            }),
          }),
      },
    );

  const result =
    await handleResponse<any>(
      res,
    );

  return normalizeIncomeCategory(
    result?.data ??
    result,
  );
}


/* =====================================================
   DELETE CATEGORY
===================================================== */

export async function deleteIncomeCategory(
  id: string,

  mode:
    IncomeCategoriesMode = "COMPANY",
) {

  const res =
    await fetch(
      `${getCategoryApi(
        mode,
      )}/${id}`,
      {
        method: "DELETE",

        credentials:
          "include",

        headers: {
          "Content-Type":
            "application/json",
        },
      },
    );

  return handleResponse<any>(
    res,
  );
}


/* =====================================================
   TOGGLE CATEGORY
===================================================== */

export async function toggleIncomeCategory(
  id: string,

  isActive: boolean,

  mode:
    IncomeCategoriesMode = "COMPANY",
) {

  const res =
    await fetch(
      `${getCategoryApi(
        mode,
      )}/${id}`,
      {
        method: "PATCH",

        credentials:
          "include",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify({
            is_active:
              isActive,
          }),
      },
    );

  return handleResponse<any>(
    res,
  );
}


/* =====================================================
   CREATE TYPE
===================================================== */

export async function createIncomeType(
  payload:
    CreateIncomeTypePayload,

  mode:
    IncomeCategoriesMode = "COMPANY",
): Promise<IncomeType> {

  const res =
    await fetch(
      getTypeApi(
        mode,
      ),
      {
        method: "POST",

        credentials:
          "include",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify({
            categoryId:
              payload.categoryId,

            name:
              payload.name.trim(),

            description:
              payload.description?.trim() ||
              "",
          }),
      },
    );

  const result =
    await handleResponse<any>(
      res,
    );

  return normalizeIncomeType(
    result?.data ??
    result,
  );
}


/* =====================================================
   UPDATE TYPE
===================================================== */

export async function updateIncomeType(
  id: string,

  payload:
    UpdateIncomeTypePayload,

  mode:
    IncomeCategoriesMode = "COMPANY",
): Promise<IncomeType> {

  const res =
    await fetch(
      `${getTypeApi(
        mode,
      )}/${id}`,
      {
        method: "PATCH",

        credentials:
          "include",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify({

            ...(payload.categoryId !== undefined && {
              categoryId:
                payload.categoryId,
            }),

            ...(payload.name !== undefined && {
              name:
                payload.name.trim(),
            }),

            ...(payload.description !== undefined && {
              description:
                payload.description.trim(),
            }),

            ...(payload.is_active !== undefined && {
              is_active:
                payload.is_active,
            }),
          }),
      },
    );

  const result =
    await handleResponse<any>(
      res,
    );

  return normalizeIncomeType(
    result?.data ??
    result,
  );
}


/* =====================================================
   DELETE TYPE
===================================================== */

export async function deleteIncomeType(
  id: string,

  mode:
    IncomeCategoriesMode = "COMPANY",
) {

  const res =
    await fetch(
      `${getTypeApi(
        mode,
      )}/${id}`,
      {
        method: "DELETE",

        credentials:
          "include",

        headers: {
          "Content-Type":
            "application/json",
        },
      },
    );

  return handleResponse<any>(
    res,
  );
}


/* =====================================================
   TOGGLE TYPE
===================================================== */

export async function toggleIncomeType(
  id: string,

  isActive: boolean,

  mode:
    IncomeCategoriesMode = "COMPANY",
) {

  const res =
    await fetch(
      `${getTypeApi(
        mode,
      )}/${id}`,
      {
        method: "PATCH",

        credentials:
          "include",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify({
            is_active:
              isActive,
          }),
      },
    );

  return handleResponse<any>(
    res,
  );
}
