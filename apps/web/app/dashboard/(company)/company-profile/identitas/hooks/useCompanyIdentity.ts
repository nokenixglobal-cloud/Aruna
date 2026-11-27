//=============================================================================================
//apps\web\app\dashboard\(company)\company-profile\identitas\components\CompanyIdentityPage.tsx
//=============================================================================================
"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchCompanyIdentity } from "../services/companyIdentity.service";
import type { CompanyIdentity } from "../types/companyIdentity.types";

export default function useCompanyIdentity() {
  const [company, setCompany] = useState<CompanyIdentity | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setError("");
    try {
      const data = await fetchCompanyIdentity();
      setCompany(data);
      return data;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Data identitas perusahaan gagal dimuat.");
      return null;
    }
  }, []);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      return await refresh();
    } finally {
      setLoading(false);
    }
  }, [refresh]);

  useEffect(() => { void reload(); }, [reload]);

  return { company, setCompany, loading, error, reload, refresh };
}
