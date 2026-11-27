//===========================================================
//apps\web\app\admin\tenants-seller\hooks\useTenantSellers.ts
//===========================================================
"use client";

import { useCallback, useEffect, useState } from "react";
import { deleteTenantSellerPermanently, getBusinessFields, getKabupatenOptions, getTenantSellers, setTenantSellerStatus } from "../services/tenant-seller.service";
import type { BusinessFieldOption, SelectOption, TenantSeller, TenantSellerFilter } from "../types/tenant-seller.types";

const initialFilter: TenantSellerFilter = { search: "", status: "all", bidangUsaha: "all", kabupatenId: "" };

export default function useTenantSellers() {
  const [data, setData] = useState<TenantSeller[]>([]);
  const [businessFields, setBusinessFields] = useState<BusinessFieldOption[]>([]);
  const [kabupatenOptions, setKabupatenOptions] = useState<SelectOption[]>([]);
  const [filter, setFilter] = useState(initialFilter);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setData(await getTenantSellers(filter));
    } catch (reason) {
      setData([]);
      setError(reason instanceof Error ? reason.message : "Gagal memuat tenant seller.");
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => { void reload(); }, [reload]);

  useEffect(() => {
    void getBusinessFields()
      .then(setBusinessFields)
      .catch((reason: unknown) => {
        console.error("Gagal memuat opsi bidang usaha", reason);
        setBusinessFields([]);
      });
    void getKabupatenOptions()
      .then(setKabupatenOptions)
      .catch((reason: unknown) => {
        console.error("Gagal memuat opsi wilayah tenant seller", reason);
        setKabupatenOptions([]);
      });
  }, []);

  const updateFilter = <K extends keyof TenantSellerFilter>(key: K, value: TenantSellerFilter[K]) =>
    setFilter((current) => ({ ...current, [key]: value }));

  const toggleTenant = async (tenant: TenantSeller) => {
    await setStatus(tenant, !isTenantActive(tenant));
  };

  const setStatus = async (tenant: TenantSeller, isActive: boolean) => {
    const updated = await setTenantSellerStatus(tenant.id, isActive);
    setData((current) => current.map((item) => item.id === tenant.id ? {
      ...item,
      is_active: updated.is_active,
      deactivated_at: updated.deactivated_at,
      deletion_eligible: false,
      can_delete_permanently: updated.can_delete_permanently,
    } : item));
  };

  const deleteTenant = async (tenant: TenantSeller) => {
    await deleteTenantSellerPermanently(tenant.id);
    setData((current) => current.filter((item) => item.id !== tenant.id));
  };

  return { data, businessFields, kabupatenOptions, filter, loading, error, updateFilter, reload, toggleTenant, setStatus, deleteTenant };
}

export function isTenantActive(tenant: Pick<TenantSeller, "is_active">) {
  return tenant.is_active === true || tenant.is_active === 1;
}
