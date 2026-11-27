//================================================================
// apps\web\shared\base-features\customer-types\services\customerTypeService.ts
//================================================================

import type {
  CustomerType,
  CustomerTypeListParams,
  CustomerTypeResponse,
  CustomerTypeSavePayload,
} from "../types/customerType.types";


/* =====================================================
   API
===================================================== */

const API =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api";

const CUSTOMER_TYPE_ENDPOINT =
  `${API}/customer-types`;


/* =====================================================
   RESPONSE PARSER
===================================================== */

async function parseResponse<T>(
  response: Response,
): Promise<T> {
  const contentType =
    response.headers.get(
      "content-type",
    ) || "";

  if (
    contentType.includes(
      "application/json",
    )
  ) {
    return response.json();
  }

  const text =
    await response.text();

  return text as T;
}


/* =====================================================
   REQUEST
===================================================== */

async function request<T>(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<T> {
  const response =
    await fetch(
      input,
      {
        ...init,
        credentials: "include",
      },
    );

  if (!response.ok) {
    let message =
      "Terjadi kesalahan pada server.";

    try {
      const result =
        await parseResponse<{
          success?: boolean;
          message?: string;
          error?: string;
        }>(response);

      if (
        typeof result?.message ===
        "string"
      ) {
        message =
          result.message;
      } else if (
        typeof result?.error ===
        "string"
      ) {
        message =
          result.error;
      }
    } catch {
      // Ignore parsing error.
    }

    throw new Error(message);
  }

  return parseResponse<T>(
    response,
  );
}


/* =====================================================
   NORMALIZE LIST
===================================================== */

function extractCustomerTypeList(
  result:
    | CustomerType[]
    | CustomerTypeResponse,
): CustomerType[] {
  if (
    Array.isArray(result)
  ) {
    return result;
  }

  if (
    Array.isArray(result?.data)
  ) {
    return result.data;
  }

  return [];
}


/* =====================================================
   NORMALIZE DETAIL
===================================================== */

function extractCustomerType(
  result:
    | CustomerType
    | CustomerTypeResponse,
): CustomerType {
  if (
    result &&
    typeof result === "object" &&
    "data" in result &&
    result.data &&
    !Array.isArray(result.data)
  ) {
    return result.data as CustomerType;
  }

  if (
    result &&
    typeof result === "object" &&
    "customerType" in result &&
    result.customerType
  ) {
    return result.customerType;
  }

  return result as CustomerType;
}


/* =====================================================
   GET CUSTOMER TYPES

   COMPANY:
     GET /customer-types?company_id=xxx

   COMPANY + UNIT:
     GET /customer-types
       ?company_id=xxx
       &unit_uuid=xxx

   TENANT:
     GET /customer-types?tenant_id=xxx
===================================================== */

export async function getCustomerTypes(
  params: CustomerTypeListParams = {},
): Promise<CustomerType[]> {
  const hasCompany =
    Boolean(params.companyId);

  const hasTenant =
    Boolean(params.tenantId);

  if (
    (!hasCompany && !hasTenant) ||
    (hasCompany && hasTenant)
  ) {
    throw new Error(
      "company_id atau tenant_id wajib diisi, tetapi tidak boleh keduanya.",
    );
  }

  if (
    hasTenant &&
    params.unitUuid
  ) {
    throw new Error(
      "Tenant tidak memiliki unit. unit_uuid tidak boleh digunakan.",
    );
  }

  const searchParams =
    new URLSearchParams();

  if (hasCompany) {
    searchParams.set(
      "company_id",
      params.companyId!,
    );

    if (
      params.unitUuid
    ) {
      searchParams.set(
        "unit_uuid",
        params.unitUuid,
      );
    }
  }

  if (hasTenant) {
    searchParams.set(
      "tenant_id",
      params.tenantId!,
    );
  }

  const url =
    `${CUSTOMER_TYPE_ENDPOINT}?${searchParams.toString()}`;

  const result =
    await request<
      CustomerType[] |
      CustomerTypeResponse
    >(url);

  return extractCustomerTypeList(
    result,
  );
}


/* =====================================================
   GET CUSTOMER TYPE DETAIL

   COMPANY:
     GET /customer-types/:id?company_id=xxx

   TENANT:
     GET /customer-types/:id?tenant_id=xxx
===================================================== */

export async function getCustomerType(
  id: string,
  owner: {
    companyId?: string | null;
    tenantId?: string | null;
  },
): Promise<CustomerType> {
  if (!id?.trim()) {
    throw new Error(
      "Customer Type ID wajib diisi.",
    );
  }

  const hasCompany =
    Boolean(owner.companyId);

  const hasTenant =
    Boolean(owner.tenantId);

  if (
    (!hasCompany && !hasTenant) ||
    (hasCompany && hasTenant)
  ) {
    throw new Error(
      "company_id atau tenant_id wajib diisi, tetapi tidak boleh keduanya.",
    );
  }

  const searchParams =
    new URLSearchParams();

  if (hasCompany) {
    searchParams.set(
      "company_id",
      owner.companyId!,
    );
  }

  if (hasTenant) {
    searchParams.set(
      "tenant_id",
      owner.tenantId!,
    );
  }

  const result =
    await request<
      CustomerType |
      CustomerTypeResponse
    >(
      `${CUSTOMER_TYPE_ENDPOINT}/${id.trim()}?${searchParams.toString()}`,
    );

  return extractCustomerType(
    result,
  );
}


/* =====================================================
   CREATE CUSTOMER TYPE

   COMPANY:
     company_id wajib
     tenant_id harus kosong
     unit_uuid optional

   TENANT:
     tenant_id wajib
     company_id harus kosong
     unit_uuid harus kosong
===================================================== */

export async function createCustomerType(
  payload: CustomerTypeSavePayload,
): Promise<CustomerType> {
  const hasCompany =
    Boolean(payload.company_id);

  const hasTenant =
    Boolean(payload.tenant_id);

  if (
    (!hasCompany && !hasTenant) ||
    (hasCompany && hasTenant)
  ) {
    throw new Error(
      "company_id atau tenant_id wajib diisi, tetapi tidak boleh keduanya.",
    );
  }

  if (
    hasTenant &&
    payload.unit_uuid
  ) {
    throw new Error(
      "Tenant tidak memiliki unit. unit_uuid tidak boleh digunakan.",
    );
  }

  if (!payload.name?.trim()) {
    throw new Error(
      "Nama customer type wajib diisi.",
    );
  }

  const body = {
    ...payload,

    id:
      undefined,

    company_id:
      hasCompany
        ? payload.company_id
        : null,

    tenant_id:
      hasTenant
        ? payload.tenant_id
        : null,

    unit_uuid:
      hasCompany &&
      payload.unit_uuid?.trim()
        ? payload.unit_uuid.trim()
        : null,

    name:
      payload.name.trim(),

    code:
      payload.code?.trim() ||
      null,

    description:
      payload.description?.trim() ||
      null,

    default_discount:
      Number(
        payload.default_discount,
      ) || 0,

    credit_limit:
      Number(
        payload.credit_limit,
      ) || 0,

    payment_term:
      Number(
        payload.payment_term,
      ) || 0,

    is_active:
      payload.is_active !== false,
  };

  const result =
    await request<
      CustomerType |
      CustomerTypeResponse
    >(
      CUSTOMER_TYPE_ENDPOINT,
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

  return extractCustomerType(
    result,
  );
}


/* =====================================================
   UPDATE CUSTOMER TYPE

   Ownership tidak boleh dipindahkan.

   COMPANY:
     company_id wajib
     tenant_id kosong
     unit_uuid optional

   TENANT:
     tenant_id wajib
     company_id kosong
     unit_uuid harus kosong
===================================================== */

export async function updateCustomerType(
  id: string,
  payload: CustomerTypeSavePayload,
): Promise<CustomerType> {
  if (!id?.trim()) {
    throw new Error(
      "Customer Type ID wajib diisi.",
    );
  }

  const hasCompany =
    Boolean(payload.company_id);

  const hasTenant =
    Boolean(payload.tenant_id);

  if (
    (!hasCompany && !hasTenant) ||
    (hasCompany && hasTenant)
  ) {
    throw new Error(
      "company_id atau tenant_id wajib diisi, tetapi tidak boleh keduanya.",
    );
  }

  if (
    hasTenant &&
    payload.unit_uuid
  ) {
    throw new Error(
      "Tenant tidak memiliki unit. unit_uuid tidak boleh digunakan.",
    );
  }

  if (!payload.name?.trim()) {
    throw new Error(
      "Nama customer type wajib diisi.",
    );
  }

  const body = {
    ...payload,

    id:
      id.trim(),

    company_id:
      hasCompany
        ? payload.company_id
        : null,

    tenant_id:
      hasTenant
        ? payload.tenant_id
        : null,

    unit_uuid:
      hasCompany &&
      payload.unit_uuid?.trim()
        ? payload.unit_uuid.trim()
        : null,

    name:
      payload.name.trim(),

    code:
      payload.code?.trim() ||
      null,

    description:
      payload.description?.trim() ||
      null,

    default_discount:
      Number(
        payload.default_discount,
      ) || 0,

    credit_limit:
      Number(
        payload.credit_limit,
      ) || 0,

    payment_term:
      Number(
        payload.payment_term,
      ) || 0,

    is_active:
      payload.is_active !== false,
  };

  const result =
    await request<
      CustomerType |
      CustomerTypeResponse
    >(
      CUSTOMER_TYPE_ENDPOINT,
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

  return extractCustomerType(
    result,
  );
}


/* =====================================================
   DELETE CUSTOMER TYPE

   COMPANY:
     DELETE /customer-types/:id
       ?company_id=xxx

   TENANT:
     DELETE /customer-types/:id
       ?tenant_id=xxx
===================================================== */

export async function deleteCustomerType(
  id: string,
  owner: {
    companyId?: string | null;
    tenantId?: string | null;
  },
): Promise<void> {
  if (!id?.trim()) {
    throw new Error(
      "Customer Type ID wajib diisi.",
    );
  }

  const hasCompany =
    Boolean(owner.companyId);

  const hasTenant =
    Boolean(owner.tenantId);

  if (
    (!hasCompany && !hasTenant) ||
    (hasCompany && hasTenant)
  ) {
    throw new Error(
      "company_id atau tenant_id wajib diisi, tetapi tidak boleh keduanya.",
    );
  }

  const searchParams =
    new URLSearchParams();

  if (hasCompany) {
    searchParams.set(
      "company_id",
      owner.companyId!,
    );
  }

  if (hasTenant) {
    searchParams.set(
      "tenant_id",
      owner.tenantId!,
    );
  }

  await request<{
    success: boolean;

    message?: string;
  }>(
    `${CUSTOMER_TYPE_ENDPOINT}/${id.trim()}?${searchParams.toString()}`,
    {
      method: "DELETE",
    },
  );
}


/* =====================================================
   SERVICE
===================================================== */

const customerTypeService = {
  getCustomerTypes,

  getCustomerType,

  createCustomerType,

  updateCustomerType,

  deleteCustomerType,
};

export default customerTypeService;