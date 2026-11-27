//=======================================================================================================
// apps\web\app\dashboard\(company)\keuangan\pengaturan\limit-approval\services\limit-approval.service.ts
//=======================================================================================================

import type {
  LimitApproval,
  CompanyRoleOption,
  CreateLimitApprovalPayload,
  UpdateLimitApprovalPayload,
} from "../types/limit-approval.types";

import {
  LIMIT_APPROVAL_API,
  COMPANY_ROLES_API,
} from "../utils/limit-approval.constants";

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
    let message = text || `Request failed with status ${res.status}`;

    try {
      const parsed = JSON.parse(text);
      message = Array.isArray(parsed?.message)
        ? parsed.message.join(", ")
        : parsed?.message ?? parsed?.error ?? message;
    } catch {
      // Keep the raw response text when it is not JSON.
    }

    throw new Error(message);
  }

  return res.json();
}

/* =====================================================
   NORMALIZE LIMIT APPROVAL
===================================================== */

function normalizeLimitApproval(
  item: any,
): LimitApproval {
  return {
    id: String(item.id),

    role_id: String(
      item.role_id ??
        item.roleId ??
        item.role?.id ??
        "",
    ),

    role_name:
      item.role_name ??
      item.roleName ??
      item.role?.name ??
      "-",

    nominal: Number(
      item.nominal ?? 0,
    ),

    keterangan:
      item.keterangan ??
      item.description ??
      undefined,

    isActive: Boolean(
      item.is_active ??
        item.isActive ??
        true,
    ),
  };
}

/* =====================================================
   NORMALIZE COMPANY ROLE
===================================================== */

function normalizeCompanyRole(
  item: any,
): CompanyRoleOption {
  return {
    id: String(item.id),

    name: String(
      item.name ?? "",
    ),

    is_active: Boolean(
      item.is_active ??
        item.isActive ??
        true,
    ),

    description:
      item.description ??
      null,

    scope_id: String(
      item.scope_id ?? "",
    ),

    role_id:
      item.role_id
        ? String(item.role_id)
        : null,
  };
}

/* =====================================================
   LIST LIMIT APPROVAL
===================================================== */

export async function getLimitApprovals(): Promise<
  LimitApproval[]
> {
  const res = await fetch(
    LIMIT_APPROVAL_API,
    {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    },
  );

  const json =
    await handleResponse<
      ApiResponse<any[]>
    >(res);

  const list =
    Array.isArray(json)
      ? json
      : Array.isArray(json?.data)
        ? json.data
        : [];

  return list
    .map(normalizeLimitApproval)
    .sort(
      (a, b) =>
        a.role_name.localeCompare(
          b.role_name,
          "id-ID",
        ),
    );
}

/* =====================================================
   LIST COMPANY ROLES
===================================================== */

export async function getCompanyRoleOptions(
  companyId: string,
): Promise<CompanyRoleOption[]> {
  if (!companyId) {
    return [];
  }

  const res = await fetch(
    `${COMPANY_ROLES_API}/${companyId}`,
    {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    },
  );

  const json =
    await handleResponse<
      ApiResponse<any[]>
    >(res);

  const list =
    Array.isArray(json)
      ? json
      : Array.isArray(json?.data)
        ? json.data
        : [];

  return list
    .map(normalizeCompanyRole)
    .filter(
      (role) =>
        role.is_active,
    )
    .sort(
      (a, b) =>
        a.name.localeCompare(
          b.name,
          "id-ID",
        ),
    );
}

/* =====================================================
   CREATE
===================================================== */

export async function createLimitApproval(
  payload: CreateLimitApprovalPayload,
): Promise<LimitApproval> {
  const res = await fetch(
    LIMIT_APPROVAL_API,
    {
      method: "POST",

      credentials: "include",

      headers: {
        "Content-Type":
          "application/json",
      },

      body: JSON.stringify({
        role_id:
          payload.role_id,

        nominal:
          payload.nominal,

        keterangan:
          payload.keterangan?.trim() ||
          "",
      }),
    },
  );

  const data =
    await handleResponse<any>(res);

  return normalizeLimitApproval(
    data?.data ?? data,
  );
}

/* =====================================================
   UPDATE
===================================================== */

export async function updateLimitApproval(
  id: string,
  payload: UpdateLimitApprovalPayload,
): Promise<LimitApproval> {
  const res = await fetch(
    `${LIMIT_APPROVAL_API}/${id}`,
    {
      method: "PUT",

      credentials: "include",

      headers: {
        "Content-Type":
          "application/json",
      },

      body: JSON.stringify({
        ...(payload.role_id !==
          undefined && {
          role_id:
            payload.role_id,
        }),

        ...(payload.nominal !==
          undefined && {
          nominal:
            payload.nominal,
        }),

        ...(payload.keterangan !==
          undefined && {
          keterangan:
            payload.keterangan.trim(),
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
    await handleResponse<any>(res);

  return normalizeLimitApproval(
    data?.data ?? data,
  );
}

/* =====================================================
   DELETE
===================================================== */

export async function deleteLimitApproval(
  id: string,
) {
  const res = await fetch(
    `${LIMIT_APPROVAL_API}/${id}`,
    {
      method: "DELETE",

      credentials: "include",

      headers: {
        "Content-Type":
          "application/json",
      },
    },
  );

  return handleResponse<any>(res);
}

/* =====================================================
   TOGGLE
===================================================== */

export async function toggleLimitApproval(
  id: string,
  isActive: boolean,
) {
  const res = await fetch(
    `${LIMIT_APPROVAL_API}/${id}`,
    {
      method: "PUT",

      credentials: "include",

      headers: {
        "Content-Type":
          "application/json",
      },

      body: JSON.stringify({
        is_active: isActive,
      }),
    },
  );

  return handleResponse<any>(res);
}
