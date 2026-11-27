"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { HrDashboardData } from "../types/hrDashboard";
import {
  fetchDashboardContracts,
  fetchDashboardEmployees,
  fetchDashboardMutations,
  fetchDashboardPayroll,
  fetchDashboardRequests,
} from "../services/hrDashboardService";
import { currentPayrollPeriod } from "../utils/hrDashboard";

const initialData: HrDashboardData = {
  employees: [],
  requests: [],
  mutations: [],
  payroll: null,
  contracts: null,
  errors: [],
};

export function useHrDashboard() {
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const requestSequence = useRef(0);

  const load = useCallback(async (isRefresh = false) => {
    const sequence = ++requestSequence.current;
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    const period = currentPayrollPeriod();
    const results = await Promise.allSettled([
      fetchDashboardEmployees(),
      fetchDashboardRequests(),
      fetchDashboardMutations(),
      fetchDashboardPayroll(period),
      fetchDashboardContracts(),
    ]);
    if (sequence !== requestSequence.current) return;

    const errors: string[] = [];
    const resultValue = <T,>(index: number, label: string, fallback: T): T => {
      const result = results[index];
      if (result.status === "fulfilled") return result.value as T;
      errors.push(`${label}: ${result.reason instanceof Error ? result.reason.message : "gagal dimuat"}`);
      return fallback;
    };

    setData({
      employees: resultValue(0, "Data karyawan", []),
      requests: resultValue(1, "Pengajuan karyawan", []),
      mutations: resultValue(2, "Riwayat mutasi", []),
      payroll: resultValue(3, "Pratinjau payroll", null),
      contracts: resultValue(4, "Data kontrak", null),
      errors,
    });
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    void load();
    return () => { requestSequence.current += 1; };
  }, [load]);

  return { data, loading, refreshing, period: currentPayrollPeriod(), refresh: () => load(true) };
}
