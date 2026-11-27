"use client";

import { useCallback, useEffect, useState } from "react";
import { deleteCompanyAddon, getCompanyAddons, setCompanyAddonStatus } from "../services/company-addon.service";
import type { CompanyAddon, CompanyAddonFilter } from "../types/company-addon.types";

const initialFilter: CompanyAddonFilter = { search: "", status: "all" };

export default function useCompanyAddons() {
  const [data, setData] = useState<CompanyAddon[]>([]);
  const [filter, setFilter] = useState(initialFilter);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    try { setData(await getCompanyAddons(filter)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Daftar Add-on gagal dimuat."); }
    finally { setLoading(false); }
  }, [filter]);

  useEffect(() => { void reload(); }, [reload]);

  const updateFilter = <K extends keyof CompanyAddonFilter>(key: K, value: CompanyAddonFilter[K]) => {
    setFilter((current) => ({ ...current, [key]: value }));
  };

  const setStatus = async (addon: CompanyAddon, isActive: boolean) => {
    const updated = await setCompanyAddonStatus(addon.id, isActive);
    setData((current) => current.map((row) => row.id === addon.id ? { ...row, ...updated } : row));
  };

  const remove = async (addon: CompanyAddon) => {
    await deleteCompanyAddon(addon.id);
    setData((current) => current.filter((row) => row.id !== addon.id));
  };

  return { data, filter, loading, error, updateFilter, reload, setStatus, remove };
}
