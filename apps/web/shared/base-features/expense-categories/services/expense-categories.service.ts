//===================================================================================
// apps\web\shared\base-features\expense-categories\services\expense-categories.service.ts
//===================================================================================

import type {
  ExpenseCategory,
  ExpenseType,
  CreateExpenseCategoryPayload,
  UpdateExpenseCategoryPayload,
  CreateExpenseTypePayload,
  UpdateExpenseTypePayload,
  ExpenseCategoriesMode,
} from "../types/expense-categories.types";

import {
  EXPENSE_CATEGORIES_API,
  EXPENSE_TYPES_API,
  MASTER_EXPENSE_CATEGORIES_API,
  MASTER_EXPENSE_TYPES_API,
} from "../utils/expense-categories.constants";


/* =====================================================
   RESPONSE
===================================================== */

type ApiResponse<T> =
  | T
  | {
      data?: T;
    };


/* =====================================================
   DEFAULT STATUS
===================================================== */

export interface ExpenseCategoryDefaultStatus {
  available: boolean;
  availableCategories: number;
}


/* =====================================================
   DEFAULT RESULT
===================================================== */

export interface UseDefaultExpenseCategoriesResult {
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
  mode: ExpenseCategoriesMode,
) {

  return mode === "SYSTEM"
    ? MASTER_EXPENSE_CATEGORIES_API
    : EXPENSE_CATEGORIES_API;
}


function getTypeApi(
  mode: ExpenseCategoriesMode,
) {

  return mode === "SYSTEM"
    ? MASTER_EXPENSE_TYPES_API
    : EXPENSE_TYPES_API;
}


/* =====================================================
   NORMALIZE TYPE
===================================================== */

function normalizeExpenseType(
  item: any,
): ExpenseType {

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

function normalizeExpenseCategory(
  item: any,
): ExpenseCategory {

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
        normalizeExpenseType,
      ),
  };
}


/* =====================================================
   LIST CATEGORIES
===================================================== */

export async function getExpenseCategories(
  mode: ExpenseCategoriesMode = "COMPANY",
): Promise<ExpenseCategory[]> {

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
    normalizeExpenseCategory,
  );
}


/* =====================================================
   DEFAULT STATUS
===================================================== */

export async function getExpenseCategoryDefaultStatus(): Promise<
  ExpenseCategoryDefaultStatus
> {

  const res =
    await fetch(
      `${EXPENSE_CATEGORIES_API}/default-status`,
      {
        method: "GET",

        credentials:
          "include",

        cache:
          "no-store",
      },
    );

  const result =
    await handleResponse<
      ExpenseCategoryDefaultStatus
    >(
      res,
    );

  return {
    available:
      Boolean(
        result?.available,
      ),

    availableCategories:
      Number(
        result?.availableCategories ??
        0,
      ),
  };
}


/* =====================================================
   USE DEFAULT
===================================================== */

export async function useDefaultExpenseCategories(): Promise<
  UseDefaultExpenseCategoriesResult
> {

  const res =
    await fetch(
      `${EXPENSE_CATEGORIES_API}/use-default`,
      {
        method: "POST",

        credentials:
          "include",

        headers: {
          "Content-Type":
            "application/json",
        },

        cache:
          "no-store",
      },
    );

  const result =
    await handleResponse<
      UseDefaultExpenseCategoriesResult
    >(
      res,
    );

  return {
    success:
      Boolean(
        result?.success,
      ),

    addedCategories:
      Number(
        result?.addedCategories ??
        0,
      ),

    addedTypes:
      Number(
        result?.addedTypes ??
        0,
      ),

    available:
      Boolean(
        result?.available,
      ),

    availableCategories:
      Number(
        result?.availableCategories ??
        0,
      ),
  };
}


/* =====================================================
   CREATE CATEGORY
===================================================== */

export async function createExpenseCategory(
  payload:
    CreateExpenseCategoryPayload,

  mode:
    ExpenseCategoriesMode = "COMPANY",
): Promise<ExpenseCategory> {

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

  return normalizeExpenseCategory(
    result?.data ??
    result,
  );
}


/* =====================================================
   UPDATE CATEGORY
===================================================== */

export async function updateExpenseCategory(
  id: string,

  payload:
    UpdateExpenseCategoryPayload,

  mode:
    ExpenseCategoriesMode = "COMPANY",
): Promise<ExpenseCategory> {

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

  return normalizeExpenseCategory(
    result?.data ??
    result,
  );
}


/* =====================================================
   DELETE CATEGORY
===================================================== */

export async function deleteExpenseCategory(
  id: string,

  mode:
    ExpenseCategoriesMode = "COMPANY",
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

export async function toggleExpenseCategory(
  id: string,

  isActive: boolean,

  mode:
    ExpenseCategoriesMode = "COMPANY",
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

export async function createExpenseType(
  payload:
    CreateExpenseTypePayload,

  mode:
    ExpenseCategoriesMode = "COMPANY",
): Promise<ExpenseType> {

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

  return normalizeExpenseType(
    result?.data ??
    result,
  );
}


/* =====================================================
   UPDATE TYPE
===================================================== */

export async function updateExpenseType(
  id: string,

  payload:
    UpdateExpenseTypePayload,

  mode:
    ExpenseCategoriesMode = "COMPANY",
): Promise<ExpenseType> {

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

  return normalizeExpenseType(
    result?.data ??
    result,
  );
}


/* =====================================================
   DELETE TYPE
===================================================== */

export async function deleteExpenseType(
  id: string,

  mode:
    ExpenseCategoriesMode = "COMPANY",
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

export async function toggleExpenseType(
  id: string,

  isActive: boolean,

  mode:
    ExpenseCategoriesMode = "COMPANY",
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

