//======================================================
// apps/web/app/dashboard/(company)/keuangan/pengaturan/tax-types/services/tax-types.service.ts
//======================================================

import type {
  TaxType,
  CreateTaxTypePayload,
  UpdateTaxTypePayload,
  TaxTypeMode,
} from "../types/tax-types.types";

import {
  TAX_TYPES_API,
} from "../utils/tax-types.constants";


/* =====================================================
   RESPONSE
===================================================== */

type ApiResponse<T> =
  | T
  | {
      data?: T;
    };


/* =====================================================
   ERROR HELPER
===================================================== */

async function handleResponse<T>(
  res: Response,
): Promise<T> {
  if (!res.ok) {
    const text = await res.text();

    throw new Error(
      text ||
        `Request failed with status ${res.status}`,
    );
  }

  return res.json();
}


/* =====================================================
   NORMALIZE RATE
===================================================== */

/**
 * UI dapat menerima:
 * 11
 * 11.
 * 11,5
 * 11.5
 *
 * API menerima:
 * 11
 * 11.5
 */
function normalizeRate(
  value: string | number,
): number {
  if (
    typeof value === "number"
  ) {
    return Number.isFinite(value)
      ? value
      : 0;
  }

  const normalized =
    String(value)
      .trim()
      .replace(",", ".");

  if (!normalized) {
    return 0;
  }

  const rate =
    Number(normalized);

  return Number.isFinite(rate)
    ? rate
    : 0;
}


/* =====================================================
   NORMALIZE TAX TYPE
===================================================== */

function normalizeTaxType(
  item: any,
): TaxType {
  return {
    id: String(
      item.id,
    ),

    company_id: item.company_id ?? item.companyId ?? null,

    code: String(
      item.code ?? "",
    ),

    category:
      item.category === "PPh"
        ? "PPh"
        : "PPN",

    type: String(
      item.type ?? "",
    ),

    rate: Number(
      item.rate ?? 0,
    ),

    name: String(
      item.name ?? "",
    ),

    description:
      item.description ??
      null,

    isActive: Boolean(
      item.is_active ??
        item.isActive ??
        true,
    ),
  };
}


/* =====================================================
   LIST TAX TYPES
===================================================== */

function getEndpoint(mode: TaxTypeMode) {
  return TAX_TYPES_API[mode];
}

export async function getTaxTypes(mode: TaxTypeMode): Promise<
  TaxType[]
> {
  const res =
    await fetch(
      getEndpoint(mode),
      {
        method: "GET",

        credentials:
          "include",

        cache:
          "no-store",
      },
    );

  const json =
    await handleResponse<
      ApiResponse<any[]>
    >(res);

  const list =
    Array.isArray(json)
      ? json
      : Array.isArray(
          json?.data,
        )
        ? json.data
        : [];

  return list
    .map(
      normalizeTaxType,
    )
    .sort(
      (a, b) =>
        a.category.localeCompare(
          b.category,
        ) ||
        a.name.localeCompare(
          b.name,
          "id-ID",
        ),
    );
}


/* =====================================================
   CREATE
===================================================== */

export async function createTaxType(
  payload: CreateTaxTypePayload,
  mode: TaxTypeMode,
): Promise<TaxType> {
  const res =
    await fetch(
      getEndpoint(mode),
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
            code:
              payload.code.trim(),

            category:
              payload.category,

            type:
              payload.type.trim(),

            rate:
              normalizeRate(
                payload.rate,
              ),

            name:
              payload.name.trim(),

            description:
              payload.description?.trim() ||
              "",

            ...(payload.is_active !==
              undefined && {
              is_active:
                payload.is_active,
            }),
          }),
      },
    );

  const data =
    await handleResponse<any>(
      res,
    );

  return normalizeTaxType(
    data?.data ??
      data,
  );
}


/* =====================================================
   UPDATE
===================================================== */

export async function updateTaxType(
  id: string,
  payload: UpdateTaxTypePayload,
  mode: TaxTypeMode,
): Promise<TaxType> {
  const res =
    await fetch(
      `${getEndpoint(mode)}/${id}`,
      {
        method: "PUT",

        credentials:
          "include",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify({
            ...(payload.code !==
              undefined && {
              code:
                payload.code.trim(),
            }),

            ...(payload.category !==
              undefined && {
              category:
                payload.category,
            }),

            ...(payload.type !==
              undefined && {
              type:
                payload.type.trim(),
            }),

            ...(payload.rate !==
              undefined && {
              rate:
                normalizeRate(
                  payload.rate,
                ),
            }),

            ...(payload.name !==
              undefined && {
              name:
                payload.name.trim(),
            }),

            ...(payload.description !==
              undefined && {
              description:
                payload.description.trim(),
            }),

            ...(payload.is_active !==
              undefined && {
              is_active:
                payload.is_active,
            }),
          }),
      },
    );

  const data =
    await handleResponse<any>(
      res,
    );

  return normalizeTaxType(
    data?.data ??
      data,
  );
}


/* =====================================================
   DELETE
===================================================== */

export async function deleteTaxType(
  id: string,
  password: string,
  mode: TaxTypeMode,
) {
  const res =
    await fetch(
      `${getEndpoint(mode)}/${id}`,
      {
        method: "DELETE",

        credentials:
          "include",

        headers: {
          "Content-Type":
            "application/json",

          ...(mode === "COMPANY" ? { Authorization: `Tenant ${password}` } : {}),
        },
      },
    );

  return handleResponse<any>(
    res,
  );
}


/* =====================================================
   TOGGLE
===================================================== */

export async function toggleTaxType(
  id: string,
  isActive: boolean,
  password: string,
  mode: TaxTypeMode,
) {
  const res =
    await fetch(
      `${getEndpoint(mode)}/${id}`,
      {
        method: "PUT",

        credentials:
          "include",

        headers: {
          "Content-Type":
            "application/json",

          ...(mode === "COMPANY" ? { Authorization: `Tenant ${password}` } : {}),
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
