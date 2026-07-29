//===========================================
// D:\aruna\apps\web\hooks\useSystemFormat.ts
//===========================================

"use client";

import {
  formatCurrency as _formatCurrency,
  formatNumber as _formatNumber,
  formatPercent as _formatPercent,
} from "@/lib/formatters";
import { useSystemFormatContext } from "@/contexts/SystemFormatContext";

export function useSystemFormat() {
  const { settings, loading, refresh } =
    useSystemFormatContext();

  return {
    loading,

    refresh, // ⬅️ PENTING

    formatNumber: (value: number | string) =>
      settings ? _formatNumber(value, settings) : "-",

    formatCurrency: (value: number | string) =>
      settings ? _formatCurrency(value, settings) : "-",

    formatPercent: (value: number | string) =>
      settings ? _formatPercent(value, settings) : "-",
  };
}
