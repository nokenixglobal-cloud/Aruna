// ============================================================
// apps\web\shared\base-features\approvals\hooks\useApprovals.ts
// ============================================================

"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  ApprovalFilters,
  ApprovalItem,
  ApprovalStats,
} from "../types/approval.types";

import {
  approvalsService,
} from "../services/approvals.service";

// ============================================================
// HOOK
// ============================================================

export function useApprovals() {
  const [approvals, setApprovals] =
    useState<ApprovalItem[]>([]);

  const [stats, setStats] =
    useState<ApprovalStats>({
      pending: 0,
      approved: 0,
      rejected: 0,
      total: 0,
    });

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  // ==========================================================
  // LOAD APPROVALS
  // ==========================================================

  const load = useCallback(
    async (
      filters: ApprovalFilters = {},
    ) => {
      try {
        setLoading(true);
        setError(null);

        const result =
          await approvalsService.getApprovals(
            filters,
          );

        const data =
          Array.isArray(result)
            ? result
            : result?.data || [];

        setApprovals(data);

        if (result?.stats) {
          setStats(result.stats);
        }
      } catch (err: any) {
        console.error(
          "Approval load error:",
          err,
        );

        setError(
          err?.message ||
            "Gagal mengambil data approval.",
        );

        setApprovals([]);

        setStats({
          pending: 0,
          approved: 0,
          rejected: 0,
          total: 0,
        });
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  // ==========================================================
  // INITIAL LOAD
  //
  // Backend menentukan approval yang boleh dilihat
  // berdasarkan user/session dan company context.
  // ==========================================================

  useEffect(() => {
    load({
      status: "pending",
    });
  }, [load]);

  // ==========================================================
  // RETURN
  // ==========================================================

  return {
    approvals,
    stats,
    loading,
    error,
    reload: load,
  };
}