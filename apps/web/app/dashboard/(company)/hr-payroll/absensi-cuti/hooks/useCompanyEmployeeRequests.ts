//=======================================================================================
//apps\web\app\dashboard\(company)\hr-payroll\absensi-cuti\hooks\useCompanyEmployeeRequests.ts
//=======================================================================================
"use client";

import { useCallback, useEffect, useState } from "react";
import { getCompanyEmployeeRequests } from "../services/employeeRequestsService";
import type { EmployeeRequest } from "../types/employeeRequest";

export function useCompanyEmployeeRequests() {
  const [requests, setRequests] = useState<EmployeeRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setRequests(await getCompanyEmployeeRequests());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Daftar pengajuan gagal dimuat");
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);
  return { requests, loading, error, refresh };
}
