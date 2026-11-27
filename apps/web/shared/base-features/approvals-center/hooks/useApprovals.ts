// ============================================================
// apps\web\shared\base-features\approvals-center\hooks\useApprovals.ts
// ============================================================

"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  getApprovalRequests,
} from "../services/approval-engine.api";

import type {
  ApprovalRequestListItem,
  ApprovalRequestStatus,
  ApprovalStats,
} from "../types/approval.types";

// ============================================================
// OPTIONS
// ============================================================

interface UseApprovalsOptions {
  companyId:
    | string
    | null;

  status?:
    | ApprovalRequestStatus
    | "ALL";
}

// ============================================================
// HOOK
// ============================================================

export function useApprovals({
  companyId,
  status = "PENDING",
}: UseApprovalsOptions) {
  const [
    approvals,
    setApprovals,
  ] = useState<
    ApprovalRequestListItem[]
  >([]);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    error,
    setError,
  ] = useState<
    string | null
  >(null);

  // ==========================================================
  // LOAD
  // ==========================================================

  const load =
    useCallback(
      async (
        requestedStatus:
          | ApprovalRequestStatus
          | "ALL" = status,
      ) => {
        if (!companyId) {
          setApprovals([]);
          setLoading(false);
          return;
        }

        setLoading(true);
        setError(null);

        try {
          const result =
            await getApprovalRequests(
              companyId,
              {
                status:
                  requestedStatus ===
                  "ALL"
                    ? undefined
                    : requestedStatus,

              },
            );

          setApprovals(
            Array.isArray(result)
              ? result
              : [],
          );
        } catch (err) {
          console.error(
            "APPROVAL CENTER LOAD ERROR:",
            err,
          );

          setApprovals([]);

          setError(
            err instanceof Error
              ? err.message
              : "Gagal mengambil data approval.",
          );
        } finally {
          setLoading(false);
        }
      },
      [
        companyId,
        status,
      ],
    );

  // ==========================================================
  // INITIAL LOAD
  // ==========================================================

  useEffect(() => {
    void load(status);
  }, [load, status]);

  // ==========================================================
  // STATS
  //
  // Stats dihitung dari data yang dikembalikan engine.
  // ==========================================================

  const stats =
    useMemo<ApprovalStats>(
      () => ({
        pending:
          approvals.filter(
            (item) =>
              item.status ===
              "PENDING",
          ).length,

        approved:
          approvals.filter(
            (item) =>
              item.status ===
              "APPROVED",
          ).length,

        rejected:
          approvals.filter(
            (item) =>
              item.status ===
              "REJECTED",
          ).length,

        cancelled:
          approvals.filter(
            (item) =>
              item.status ===
              "CANCELLED",
          ).length,

        total:
          approvals.length,
      }),
      [approvals],
    );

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
