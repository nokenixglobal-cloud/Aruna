//======================================================
// apps\web\shared\base-features\ownership\services\ownership.service.ts
//======================================================

import axios from "@/lib/axios";

import type {
  CompanyOwner,
  CooperativeOwner,
  OwnershipFormData,
} from "../types/ownership.types";

/* =====================================================
   RESPONSE NORMALIZER
===================================================== */

function normalizeRows<T>(
  data: unknown,
): T[] {

  if (Array.isArray(data)) {
    return data as T[];
  }

  if (
    data &&
    typeof data === "object" &&
    "data" in data
  ) {
    const nested =
      (data as {
        data?: unknown;
      }).data;

    return Array.isArray(nested)
      ? nested as T[]
      : [];
  }

  return [];
}

/* =====================================================
   COMPANY
===================================================== */

export async function getCompanyOwners(
  companyUuid: string,
): Promise<CompanyOwner[]> {

  const res =
    await axios.get(
      `/company/owners/${companyUuid}`,
    );

  const rows =
    normalizeRows<any>(
      res.data,
    );

  return rows.map((item) => ({
    id: item.id,
    name:
      item.full_name ?? "",
    role:
      item.ownership_role ?? "",
    nik:
      item.nik ?? "",
    npwp:
      item.npwp ?? "",
    address:
      item.address ?? "",
  }));
}


export async function createCompanyOwner(
  companyUuid: string,
  form: OwnershipFormData,
) {

  const nik = form.identityNumber.replace(/\D/g, "");
  const npwp = form.npwp.replace(/\D/g, "");
  if (!/^\d{16}$/.test(nik)) throw new Error("NIK harus terdiri dari 16 digit angka.");
  if (npwp && !/^\d{16}$/.test(npwp)) throw new Error("NPWP harus terdiri dari 16 digit angka.");

  const res =
    await axios.post(
      `/company/owners/${companyUuid}`,
      {
        full_name:
          form.name,

        nik,

        npwp:
          npwp || undefined,

        birth_place:
          form.birthPlace ||
          undefined,

        birth_date:
          form.birthDate ||
          undefined,

        address:
          form.address ||
          undefined,

        ownership_role:
          "PEMEGANG_SAHAM",
      },
    );

  return res.data;
}


export async function deleteCompanyOwner(
  id: string,
) {

  await axios.delete(
    `/company/owners/${id}`,
  );
}

/* =====================================================
   KOPERASI
===================================================== */

export async function getCooperativeOwners():
  Promise<CooperativeOwner[]> {

  const res =
    await axios.get(
      "/koperasi/anggota",
    );

  const rows =
    normalizeRows<any>(
      res.data,
    );

  return rows.map((item) => ({
    id:
      item.id,

    nomor_anggota:
      item.nomor_anggota,

    nama:
      item.nama,

    status:
      item.status,

    no_hp:
      item.no_hp,

    email:
      item.email,

    total_simpanan:
      item.total_simpanan,
  }));
}


export async function deleteCooperativeOwner(
  id: string,
) {

  await axios.delete(
    `/anggota/${id}`,
  );
}
