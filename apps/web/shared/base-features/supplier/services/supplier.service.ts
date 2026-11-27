//====================================================================
// apps\web\shared\base-features\supplier\services\supplier.service.ts
//====================================================================

import type {
  Supplier,
  SupplierFormData,
  SuppliersMode,
} from "../types/supplier.types";

const API =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api";

function getBasePath(
  mode: SuppliersMode,
): string {
  return mode === "TENANT"
    ? "/companies/suppliers/tenant"
    : "/companies/suppliers";
}

async function parseResponse<T>(
  response: Response,
): Promise<T> {
  if (!response.ok) {
    let message =
      "Gagal memproses data supplier.";

    try {
      const error =
        await response.json();

      message =
        error?.message ||
        error?.error ||
        message;
    } catch {
      // Gunakan pesan default.
    }

    throw new Error(message);
  }

  return response.json();
}

export async function getSuppliers(
  mode: SuppliersMode,
): Promise<Supplier[]> {
  const response = await fetch(
    `${API}${getBasePath(mode)}`,
    {
      credentials: "include",
    },
  );

  const result =
    await parseResponse<
      Supplier[] | { data?: Supplier[] }
    >(response);

  return Array.isArray(result)
    ? result
    : Array.isArray(result?.data)
      ? result.data
      : [];
}

export async function getSupplier(
  mode: SuppliersMode,
  supplierUuid: string,
): Promise<Supplier> {
  const response = await fetch(
    `${API}${getBasePath(mode)}/${supplierUuid}`,
    {
      credentials: "include",
    },
  );

  return parseResponse<Supplier>(
    response,
  );
}

export async function createSupplier(
  mode: SuppliersMode,
  data: SupplierFormData,
): Promise<Supplier> {
  const response = await fetch(
    `${API}${getBasePath(mode)}`,
    {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    },
  );

  return parseResponse<Supplier>(
    response,
  );
}

export async function updateSupplier(
  mode: SuppliersMode,
  supplierUuid: string,
  data: Partial<SupplierFormData>,
): Promise<Supplier> {
  const response = await fetch(
    `${API}${getBasePath(mode)}`,
    {
      method: "PUT",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...data,
        supplier_uuid: supplierUuid,
      }),
    },
  );

  return parseResponse<Supplier>(
    response,
  );
}

export async function deleteSupplier(
  mode: SuppliersMode,
  supplierUuid: string,
): Promise<void> {
  const response = await fetch(
    `${API}${getBasePath(mode)}/${supplierUuid}`,
    {
      method: "DELETE",
      credentials: "include",
    },
  );

  await parseResponse(response);
}

export async function uploadSupplierDocuments(
  supplierUuid: string,
  files: File[],
): Promise<string[]> {
  const formData = new FormData();

  for (const file of files) {
    formData.append("files", file);
  }

  const response = await fetch(
    `${API}/upload/supplier-documents/${supplierUuid}/replace`,
    {
      method: "POST",
      credentials: "include",
      body: formData,
    },
  );

  const result =
    await parseResponse<{
      urls?: string[];
    }>(response);

  return Array.isArray(result?.urls)
    ? result.urls
    : [];
}