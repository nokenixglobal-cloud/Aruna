//===========================================================
//apps\web\app\admin\keuangan\pajak-ppn\hooks\useTaxLedger.ts
//===========================================================
"use client";

import { useCallback, useEffect, useState } from "react";
import { getTaxLedger } from "../services/tax-ledger.service";
import type { TaxLedgerFilter, TaxLedgerSummary, TaxObligation } from "../types/tax-ledger.types";

const EMPTY_SUMMARY: TaxLedgerSummary = { obligation_count: 0, total_tax: 0, total_paid: 0, outstanding: 0, settled_count: 0, open_count: 0 };

export function useTaxLedger() {
  const [filter, setFilter] = useState<TaxLedgerFilter>({ period: "", status: "ALL", search: "" });
  const [rows, setRows] = useState<TaxObligation[]>([]);
  const [summary, setSummary] = useState(EMPTY_SUMMARY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const result = await getTaxLedger(filter);
      setRows(result.data); setSummary(result.summary);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Data Pajak PPN gagal dimuat.");
    } finally { setLoading(false); }
  }, [filter]);

  useEffect(() => { void reload(); }, [reload]);
  return { filter, setFilter, rows, summary, loading, error, reload };
}
