//==============================================================
// apps/web/app/admin/tenants-company/hooks/useTenantsCompany.ts
//==============================================================

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { deleteTenantCompany as deleteTenantCompanyRequest, getKabupatenOptions, getTenantsCompany, setTenantCompanyStatus } from "../services/tenantsCompany.service";
import type { TenantCompany, TenantsCompanyFilter, TenantsCompanyStatistics } from "../types/tenantsCompany.types";

export default function useTenantsCompany() {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [companies, setCompanies] = useState<TenantCompany[]>([]);
  const [kabupatenOptions, setKabupatenOptions] = useState<Array<{ id: string; name: string }>>([]);
  const [filter, setFilter] = useState<TenantsCompanyFilter>({ search: "", status: "all", kabupatenId: "" });

  const loadCompanies = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      setCompanies(await getTenantsCompany());
    } catch (error) {
      console.error("Gagal memuat tenant company", error);
      setCompanies([]);
      setLoadError(error instanceof Error ? error.message : "Gagal memuat data tenant company.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadCompanies(); }, [loadCompanies]);

  useEffect(() => {
    getKabupatenOptions()
      .then(setKabupatenOptions)
      .catch((error) => {
        console.error("Gagal memuat opsi kota/kabupaten", error);
        setKabupatenOptions([]);
      });
  }, []);

  const setSearch = (search: string) => setFilter((current) => ({ ...current, search }));
  const setStatus = (status: string) => setFilter((current) => ({ ...current, status }));
  const setKabupaten = (kabupatenId: string) => setFilter((current) => ({ ...current, kabupatenId }));

  const updateCompanyStatus = async (company: TenantCompany, isActive: boolean) => {
    const updated = await setTenantCompanyStatus(company.id, isActive);
    setCompanies((current) => current.map((item) => item.id === company.id
      ? { ...item, status: isActive ? "Aktif" : "Tidak Aktif", status_aktif: isActive ? 1 : 0, is_active: isActive, deactivated_at: updated.deactivated_at }
      : item));
  };

  const deleteCompany = async (company: TenantCompany) => {
    await deleteTenantCompanyRequest(company.id);
    setCompanies((current) => current.filter((item) => item.id !== company.id));
  };

  const filtered = useMemo(() => {
    let rows = [...companies];
    if (filter.status !== "all") {
      rows = rows.filter((row) => {
        if (filter.status === "active") return row.status === "Aktif";
        if (filter.status === "inactive") return row.status === "Tidak Aktif";
        if (filter.status === "pending") return row.status === "Menunggu Approval";
        return true;
      });
    }
    if (filter.kabupatenId) rows = rows.filter((row) => row.kabupaten_id === filter.kabupatenId);
    if (filter.search.trim()) {
      const keyword = filter.search.trim().toLocaleLowerCase("id-ID");
      rows = rows.filter((row) => [
        row.nama_perusahaan,
        row.email,
        row.email_pemilik,
        row.bidang_usaha,
        row.kabupaten,
        row.provinsi,
        row.alamat_perusahaan,
      ].some((value) => value?.toLocaleLowerCase("id-ID").includes(keyword)));
    }
    return rows;
  }, [companies, filter]);

  const statistics = useMemo<TenantsCompanyStatistics>(() => ({
    total: companies.length,
    active: companies.filter((row) => row.status === "Aktif").length,
    inactive: companies.filter((row) => row.status === "Tidak Aktif").length,
    pending: companies.filter((row) => row.status === "Menunggu Approval").length,
  }), [companies]);

  return {
    loading,
    loadError,
    companies,
    filtered,
    filter,
    statistics,
    kabupatenOptions,
    setSearch,
    setStatus,
    setKabupaten,
    updateCompanyStatus,
    deleteCompany,
    reload: loadCompanies,
  };
}
