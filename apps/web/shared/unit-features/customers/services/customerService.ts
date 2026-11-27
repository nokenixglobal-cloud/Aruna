//========================================================
// apps\web\shared\unit-features\customers\services\customerService.ts
//========================================================

import type {
  Customer,
  CustomerListParams,
  CustomerResponse,
  CustomerSavePayload,
} from "../types/customer.types";

const API =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api";

const CUSTOMER_ENDPOINT =
  `${API}/companies/customers`;

/* =====================================================
   RESPONSE PARSER
===================================================== */

async function parseResponse<T>(
  response: Response,
): Promise<T> {
  const contentType =
    response.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    return response.json();
  }

  const text = await response.text();

  return text as T;
}

/* =====================================================
   REQUEST
===================================================== */

async function request<T>(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(input, {
    ...init,
    credentials: "include",
  });

  if (!response.ok) {
    const rawBody = await response.text();

    let message =
      "Terjadi kesalahan pada server.";

    try {
      const result = JSON.parse(rawBody);

      if (Array.isArray(result?.message)) {
        message = result.message.join(", ");
      } else if (
        typeof result?.message === "string"
      ) {
        message = result.message;
      } else if (
        typeof result?.error === "string"
      ) {
        message = result.error;
      }
    } catch {
      if (rawBody.trim()) {
        message = rawBody;
      }
    }

    console.error(
      `CUSTOMER API ERROR | status=${response.status} | statusText=${response.statusText} | url=${response.url} | body=${rawBody}`,
    );

    throw new Error(message);
  }

  return parseResponse<T>(response);
}

/* =====================================================
   RESPONSE NORMALIZER
===================================================== */

function extractCustomerList(
  result:
    | Customer[]
    | CustomerResponse,
): Customer[] {
  if (Array.isArray(result)) {
    return result;
  }

  if (Array.isArray(result?.data)) {
    return result.data;
  }

  return [];
}

function extractCustomer(
  result:
    | Customer
    | CustomerResponse,
): Customer {
  if (
    result &&
    typeof result === "object" &&
    "data" in result &&
    result.data &&
    !Array.isArray(result.data)
  ) {
    return result.data as Customer;
  }

  if (
    result &&
    typeof result === "object" &&
    "customer" in result &&
    result.customer
  ) {
    return result.customer;
  }

  return result as Customer;
}

/* =====================================================
   SCOPE QUERY
===================================================== */

function buildScopeParams(
  params: CustomerListParams = {},
) {
  const searchParams =
    new URLSearchParams();

  /* ================= TENANT ================= */

  if (params.tenantId) {
    searchParams.set(
      "tenant_id",
      params.tenantId,
    );
  }

  /* ================= COMPANY ================= */

  if (params.companyId) {
    searchParams.set(
      "company_id",
      params.companyId,
    );
  }

  /* ================= UNIT ================= */

  if (params.unitUuid) {
    searchParams.set(
      "unit_uuid",
      params.unitUuid,
    );
  }

  /* ================= SEARCH ================= */

  if (params.search?.trim()) {
    searchParams.set(
      "search",
      params.search.trim(),
    );
  }

  /* ================= ACTIVE ================= */

  if (typeof params.isActive === "boolean") {
    searchParams.set(
      "is_active",
      String(params.isActive),
    );
  }

  return searchParams;
}

/* =====================================================
   VALIDATE READ SCOPE
===================================================== */

/**
 * READ SCOPE
 *
 * TENANT:
 *   tenant_id
 *
 * COMPANY:
 *   company_id
 *   -> seluruh customer dari seluruh unit
 *
 * UNIT:
 *   company_id + unit_uuid
 */
function validateReadScope(
  params: {
    tenantId?: string | null;
    companyId?: string | null;
    unitUuid?: string | null;
  },
) {
  const tenantId =
    params.tenantId?.trim() || null;

  const companyId =
    params.companyId?.trim() || null;

  const unitUuid =
    params.unitUuid?.trim() || null;

  /* ================= TENANT ================= */

  if (tenantId) {
    if (companyId || unitUuid) {
      throw new Error(
        "Scope Tenant tidak valid.",
      );
    }

    return {
      tenantId,
      companyId: null,
      unitUuid: null,
      mode: "TENANT" as const,
    };
  }

  /* ================= COMPANY / UNIT ================= */

  if (companyId) {
    /* COMPANY */
    if (!unitUuid) {
      return {
        tenantId: null,
        companyId,
        unitUuid: null,
        mode: "COMPANY" as const,
      };
    }

    /* UNIT */
    return {
      tenantId: null,
      companyId,
      unitUuid,
      mode: "UNIT" as const,
    };
  }

  throw new Error(
    "Context customer belum tersedia.",
  );
}

/* =====================================================
   VALIDATE WRITE SCOPE
===================================================== */

/**
 * WRITE SCOPE
 *
 * TENANT:
 *   tenant_id
 *
 * COMPANY / UNIT CUSTOMER:
 *   company_id + unit_uuid
 *
 * COMPANY tidak boleh membuat customer
 * hanya dengan company_id tanpa unit_uuid.
 */
function validateWriteScope(
  params: {
    tenantId?: string | null;
    companyId?: string | null;
    unitUuid?: string | null;
  },
) {
  const scope =
    validateReadScope(params);

  /* ================= TENANT ================= */

  if (scope.mode === "TENANT") {
    return scope;
  }

  /* ================= COMPANY / UNIT ================= */

  if (
    !scope.companyId ||
    !scope.unitUuid
  ) {
    throw new Error(
      "unit_uuid wajib diisi untuk Customer Company.",
    );
  }

  return scope;
}

/* =====================================================
   GET CUSTOMERS
===================================================== */

export async function getCustomers(
  params: CustomerListParams = {},
): Promise<Customer[]> {
  validateReadScope(params);

  const searchParams =
    buildScopeParams(params);

  const query =
    searchParams.toString();

  const url =
    query
      ? `${CUSTOMER_ENDPOINT}?${query}`
      : CUSTOMER_ENDPOINT;

  const result =
    await request<
      Customer[] | CustomerResponse
    >(url);

  return extractCustomerList(result);
}

/* =====================================================
   GET CUSTOMER DETAIL
===================================================== */

export async function getCustomer(
  id: string,
  scope: CustomerListParams = {},
): Promise<Customer> {
  const customerId =
    id?.trim();

  if (!customerId) {
    throw new Error(
      "Customer ID wajib diisi.",
    );
  }

  validateReadScope(scope);

  const searchParams =
    buildScopeParams(scope);

  const query =
    searchParams.toString();

  const url =
    query
      ? `${CUSTOMER_ENDPOINT}/${customerId}?${query}`
      : `${CUSTOMER_ENDPOINT}/${customerId}`;

  const result =
    await request<
      Customer | CustomerResponse
    >(url);

  return extractCustomer(result);
}

/* =====================================================
   CREATE CUSTOMER
===================================================== */

export async function createCustomer(
  payload: CustomerSavePayload,
): Promise<Customer> {
  const tenantId =
    payload.tenant_id?.trim() || null;

  const companyId =
    payload.company_id?.trim() || null;

  const unitUuid =
    payload.unit_uuid?.trim() || null;

  /* ================= SCOPE ================= */

  validateWriteScope({
    tenantId,
    companyId,
    unitUuid,
  });

  /* ================= BASIC ================= */

  const name =
    payload.name?.trim();

  if (!name) {
    throw new Error(
      "Nama customer wajib diisi.",
    );
  }

  const phone =
    payload.phone?.trim();

  if (!phone) {
    throw new Error(
      "Nomor HP wajib diisi.",
    );
  }

  const customerTypeId =
    payload.customer_type_id?.trim();

  if (!customerTypeId) {
    throw new Error(
      "Customer Type wajib dipilih.",
    );
  }

  /* ================= BODY ================= */

  const body = {
    ...payload,

    tenant_id: tenantId,
    company_id: companyId,
    unit_uuid: unitUuid,

    name,
    phone,

    customer_type_id:
      customerTypeId,

    code:
      payload.code?.trim()
        .toUpperCase() ||
      undefined,

    legal_name:
      payload.legal_name?.trim() ||
      undefined,

    email:
      payload.email?.trim() ||
      undefined,

    address:
      payload.address?.trim() ||
      undefined,

    anggota_id:
      payload.anggota_id?.trim() ||
      undefined,

    birth_date:
      payload.birth_date ||
      undefined,

    established_date:
      payload.established_date ||
      undefined,

    last_transaction_date:
      undefined,

    npwp:
      payload.npwp?.trim() ||
      undefined,

    nib:
      payload.nib?.trim() ||
      undefined,

    pic_name:
      payload.pic_name?.trim() ||
      undefined,

    pic_phone:
      payload.pic_phone?.trim() ||
      undefined,

    bank_name:
      payload.bank_name?.trim() ||
      undefined,

    bank_account:
      payload.bank_account?.trim() ||
      undefined,

    bank_account_name:
      payload.bank_account_name?.trim() ||
      undefined,

    notes:
      payload.notes?.trim() ||
      undefined,

    source:
      payload.source?.trim() ||
      "manual",

    document_urls:
      Array.isArray(
        payload.document_urls,
      )
        ? payload.document_urls
        : [],

    tags:
      payload.tags ?? null,
  };

  const result =
    await request<
      Customer | CustomerResponse
    >(
      CUSTOMER_ENDPOINT,
      {
        method: "POST",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify(body),
      },
    );

  return extractCustomer(result);
}

/* =====================================================
   UPDATE CUSTOMER
===================================================== */

export async function updateCustomer(
  id: string,
  payload: CustomerSavePayload,
): Promise<Customer> {
  const customerId =
    id?.trim();

  if (!customerId) {
    throw new Error(
      "Customer ID wajib diisi.",
    );
  }

  const tenantId =
    payload.tenant_id?.trim() || null;

  const companyId =
    payload.company_id?.trim() || null;

  const unitUuid =
    payload.unit_uuid?.trim() || null;

  /* ================= SCOPE ================= */

  validateWriteScope({
    tenantId,
    companyId,
    unitUuid,
  });

  /* ================= BODY ================= */

  const body = {
    ...payload,

    id: customerId,

    tenant_id: tenantId,
    company_id: companyId,
    unit_uuid: unitUuid,

    name:
      payload.name?.trim(),

    phone:
      payload.phone?.trim(),

    customer_type_id:
      payload.customer_type_id?.trim() ||
      undefined,

    code:
      payload.code?.trim()
        .toUpperCase() ||
      undefined,

    legal_name:
      payload.legal_name?.trim() ||
      undefined,

    email:
      payload.email?.trim() ||
      undefined,

    address:
      payload.address?.trim() ||
      undefined,

    anggota_id:
      payload.anggota_id?.trim() ||
      undefined,

    birth_date:
      payload.birth_date ||
      undefined,

    established_date:
      payload.established_date ||
      undefined,

    npwp:
      payload.npwp?.trim() ||
      undefined,

    nib:
      payload.nib?.trim() ||
      undefined,

    pic_name:
      payload.pic_name?.trim() ||
      undefined,

    pic_phone:
      payload.pic_phone?.trim() ||
      undefined,

    bank_name:
      payload.bank_name?.trim() ||
      undefined,

    bank_account:
      payload.bank_account?.trim() ||
      undefined,

    bank_account_name:
      payload.bank_account_name?.trim() ||
      undefined,

    notes:
      payload.notes?.trim() ||
      undefined,

    source:
      payload.source?.trim() ||
      "manual",

    document_urls:
      Array.isArray(
        payload.document_urls,
      )
        ? payload.document_urls
        : [],

    tags:
      payload.tags ?? null,
  };

  const result =
    await request<
      Customer | CustomerResponse
    >(
      CUSTOMER_ENDPOINT,
      {
        method: "PUT",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify(body),
      },
    );

  return extractCustomer(result);
}

/* =====================================================
   TOGGLE CUSTOMER
===================================================== */

export async function toggleCustomer(
  id: string,
  isActive: boolean,
  scope: CustomerListParams = {},
): Promise<Customer> {
  const customerId =
    id?.trim();

  if (!customerId) {
    throw new Error(
      "Customer ID wajib diisi.",
    );
  }

  validateReadScope(scope);

  const searchParams =
    buildScopeParams(scope);

  const query =
    searchParams.toString();

  const url =
    query
      ? `${CUSTOMER_ENDPOINT}/${customerId}/toggle?${query}`
      : `${CUSTOMER_ENDPOINT}/${customerId}/toggle`;

  const result =
    await request<
      Customer | CustomerResponse
    >(
      url,
      {
        method: "PATCH",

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

  return extractCustomer(result);
}

/* =====================================================
   DELETE CUSTOMER
===================================================== */

export async function deleteCustomer(
  id: string,
  scope: CustomerListParams = {},
): Promise<void> {
  const customerId =
    id?.trim();

  if (!customerId) {
    throw new Error(
      "Customer ID wajib diisi.",
    );
  }

  validateReadScope(scope);

  const searchParams =
    buildScopeParams(scope);

  const query =
    searchParams.toString();

  const url =
    query
      ? `${CUSTOMER_ENDPOINT}/${customerId}?${query}`
      : `${CUSTOMER_ENDPOINT}/${customerId}`;

  await request<{
    success: boolean;
    id: string;
    deleted_at: string;
    message?: string;
  }>(
    url,
    {
      method: "DELETE",
    },
  );
}

/* =====================================================
   SERVICE
===================================================== */

const customerService = {
  getCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  toggleCustomer,
  deleteCustomer,
};

export default customerService;

