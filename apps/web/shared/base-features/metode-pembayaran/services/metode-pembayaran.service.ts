//===============================================================================
// apps\web\shared\base-features\metode-pembayaran\services\metode-pembayaran.service.ts
//===============================================================================

import type {
  MetodePembayaran,
  MetodePembayaranFormData,
  CreateMetodePembayaranPayload,
  UpdateMetodePembayaranPayload,
  MetodePembayaranMode,
} from "../types/metode-pembayaran.types";

/* =====================================================
   API
===================================================== */

const API =
  "/api/company/accounting/payment-methods";

const TYPES_API =
  "/api/master/constants/payment-method-types";

/* =====================================================
   RESPONSE MAPPER
===================================================== */

function mapItem(
  item: any,
): MetodePembayaran {
  return {
    id:
      String(item.id),

    companyId:
      item.company_id ??
      item.companyId ??
      null,

    tenantId:
      item.tenant_id ??
      item.tenantId ??
      null,

    name:
      item.name ??
      "",

    type:
      item.type ??
      "",

    description:
      item.description ??
      "",

    isActive:
      item.is_active ??
      item.isActive ??
      true,

    unitUuids:
      item.unit_uuids ??
      item.unitUuids ??
      [],
  };
}

/* =====================================================
   PAYLOAD MAPPER
===================================================== */

function mapPayload(
  payload:
    | MetodePembayaranFormData
    | CreateMetodePembayaranPayload
    | UpdateMetodePembayaranPayload,
  mode: MetodePembayaranMode,
) {
  const data = {
    name:
      payload.name?.trim(),

    type:
      payload.type?.trim(),

    description:
      payload.description?.trim() ||
      undefined,
  };

  /* ===================================================
     COMPANY
  =================================================== */

  if (
    mode === "COMPANY"
  ) {
    return {
      ...data,

      unit_uuids:
        payload.unitUuids ??
        [],
    };
  }

  /* ===================================================
     TENANT / SYSTEM
  =================================================== */

  return data;
}

/* =====================================================
   RESPONSE LIST
===================================================== */

async function parseList(
  res: Response,
): Promise<MetodePembayaran[]> {
  if (!res.ok) {
    let message =
      "Gagal memuat metode pembayaran.";

    try {
      const error =
        await res.json();

      message =
        error?.message ||
        error?.error ||
        message;
    } catch {
      const text =
        await res.text();

      if (text) {
        message = text;
      }
    }

    throw new Error(
      message,
    );
  }

  const json =
    await res.json();

  const list =
    Array.isArray(json)
      ? json
      : Array.isArray(json?.data)
        ? json.data
        : [];

  return list.map(
    mapItem,
  );
}

/* =====================================================
   LIST PAYMENT METHODS
   SYSTEM / COMPANY / TENANT
===================================================== */

export async function getMetodePembayaran(
  mode: MetodePembayaranMode,
): Promise<
  MetodePembayaran[]
> {
  void mode;

  const res =
    await fetch(
      API,
      {
        credentials:
          "include",

        cache:
          "no-store",
      },
    );

  return parseList(
    res,
  );
}

/* =====================================================
   GET PAYMENT METHOD DETAIL
===================================================== */

export async function getMetodePembayaranById(
  id: string,
): Promise<MetodePembayaran> {
  const res =
    await fetch(
      `${API}/${id}`,
      {
        credentials:
          "include",

        cache:
          "no-store",
      },
    );

  if (!res.ok) {
    throw new Error(
      await res.text(),
    );
  }

  const json =
    await res.json();

  return mapItem(
    json?.data ??
    json,
  );
}

/* =====================================================
   CREATE
===================================================== */

export async function createMetodePembayaran(
  mode: MetodePembayaranMode,
  payload: MetodePembayaranFormData,
) {
  const res =
    await fetch(
      API,
      {
        method:
          "POST",

        credentials:
          "include",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify(
            mapPayload(
              payload,
              mode,
            ),
          ),
      },
    );

  if (!res.ok) {
    throw new Error(
      await res.text(),
    );
  }

  return res.json();
}

/* =====================================================
   UPDATE
===================================================== */

export async function updateMetodePembayaran(
  mode: MetodePembayaranMode,
  id: string,
  payload: MetodePembayaranFormData,
) {
  const res =
    await fetch(
      `${API}/${id}`,
      {
        method:
          "PUT",

        credentials:
          "include",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify(
            mapPayload(
              payload,
              mode,
            ),
          ),
      },
    );

  if (!res.ok) {
    throw new Error(
      await res.text(),
    );
  }

  return res.json();
}

/* =====================================================
   DELETE
===================================================== */

export async function deleteMetodePembayaran(
  mode: MetodePembayaranMode,
  id: string,
) {
  void mode;

  const res =
    await fetch(
      `${API}/${id}`,
      {
        method:
          "DELETE",

        credentials:
          "include",
      },
    );

  if (!res.ok) {
    throw new Error(
      await res.text(),
    );
  }

  return res.json();
}

/* =====================================================
   TOGGLE ACTIVE / INACTIVE
===================================================== */

export async function toggleMetodePembayaran(
  mode: MetodePembayaranMode,
  id: string,
  isActive: boolean,
) {
  void mode;

  const res =
    await fetch(
      `${API}/${id}`,
      {
        method:
          "PATCH",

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

  if (!res.ok) {
    throw new Error(
      await res.text(),
    );
  }

  return res.json();
}

/* =====================================================
   PAYMENT METHOD TYPES
===================================================== */

export async function getMetodePembayaranTypes(): Promise<
  {
    value: string;
    label: string;
  }[]
> {
  const res =
    await fetch(
      TYPES_API,
      {
        credentials:
          "include",

        cache:
          "no-store",
      },
    );

  if (!res.ok) {
    throw new Error(
      await res.text(),
    );
  }

  const json =
    await res.json();

  const list =
    Array.isArray(json)
      ? json
      : json?.data ?? [];

  return list.map(
    (item: any) => ({
      value:
        String(
          item.value ??
          item.code ??
          "",
        ),

      label:
        String(
          item.label ??
          item.name ??
          "",
        ),
    }),
  );
}

/* =====================================================
   AVAILABLE PAYMENT METHODS
===================================================== */

export async function getAvailableMetodePembayaran(): Promise<
  {
    value: string;
    label: string;
  }[]
> {
  const res =
    await fetch(
      `${API}/available`,
      {
        credentials:
          "include",

        cache:
          "no-store",
      },
    );

  if (!res.ok) {
    throw new Error(
      await res.text(),
    );
  }

  const json =
    await res.json();

  const list =
    Array.isArray(json)
      ? json
      : json?.data ?? [];

  return list.map(
    (item: any) => ({
      value:
        String(
          item.value ??
          item.code ??
          "",
        ),

      label:
        String(
          item.label ??
          item.name ??
          "",
        ),
    }),
  );
}