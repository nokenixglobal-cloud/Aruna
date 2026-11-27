"use client";

import { useCallback, useEffect, useState } from "react";
import { getIncomeRecords } from "../services/income.service";
import type { IncomeRecord } from "../types/income";

export function useIncomeRecords() {
  const [records, setRecords] = useState<IncomeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    void getIncomeRecords()
      .then((rows) => { if (active) setRecords(rows); })
      .catch((cause) => {
        if (active) setError(cause?.response?.data?.message || "Data pemasukan belum dapat dimuat.");
      })
      .finally(() => { if (active) setLoading(false); });

    return () => { active = false; };
  }, [reloadKey]);

  return { records, loading, error, reload };
}
