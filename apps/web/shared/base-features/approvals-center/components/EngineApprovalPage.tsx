// ============================================================
// apps\web\shared\base-features\approvals-center\components\ApprovalPage.tsx
// ============================================================

"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";

import {
  CheckCircle2,
  Clock3,
  ListChecks,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import StatCard from "@/components/ui/cards/StatCard";
import EmptyState from "@/components/ui/common/EmptyState";
import PageHeader from "@/components/ui/common/PageHeader";
import SegmentedControl from "@/components/ui/forms/SegmentedControl";

import { getApprovalEngineContext } from "../services/approval-engine.api";

import type {
  ApprovalFilter,
  ApprovalRequestListItem,
} from "../types/approval.types";

import {
  useApprovals,
} from "../hooks/useApprovals";

import ApprovalList from "./ApprovalList";

// ============================================================
// STATUS OPTIONS
// ============================================================

const STATUS_OPTIONS = [
  {
    value: "PENDING" as const,
    label: "Menunggu",
  },
  {
    value: "APPROVED" as const,
    label: "Disetujui",
  },
  {
    value: "REJECTED" as const,
    label: "Ditolak",
  },
  {
    value: "ALL" as const,
    label: "Semua",
  },
];

// ============================================================
// COMPONENT
// ============================================================

export default function ApprovalPage({
  scope = "company",
  title,
  subtitle,
}: {
  scope?: "company" | "system";
  title?: string;
  subtitle?: string;
}) {
  const router = useRouter();
  const pageTitle =
    title ??
    (scope === "system"
      ? "Approval System"
      : "Approval Center");
  const pageSubtitle =
    subtitle ??
    (scope === "system"
      ? "Kelola pengajuan system yang membutuhkan persetujuan Super Admin."
      : "Kelola pengajuan yang membutuhkan persetujuan perusahaan.");

  // ==========================================================
  // CONTEXT
  // ==========================================================

  const [
    companyId,
    setCompanyId,
  ] = useState<string | null>(
    null,
  );

  const [
    contextLoading,
    setContextLoading,
  ] = useState(true);

  const [
    contextError,
    setContextError,
  ] = useState<string | null>(
    null,
  );

  // ==========================================================
  // FILTER
  // ==========================================================

  const [
    activeStatus,
    setActiveStatus,
  ] = useState<ApprovalFilter>(
    "PENDING",
  );

  // ==========================================================
  // LOAD COMPANY / USER
  // ==========================================================

  const loadContext =
    useCallback(
      async () => {
        setContextLoading(true);
        setContextError(null);

        try {
          const context =
            await getApprovalEngineContext();

          const resolvedCompanyId =
            context.company_id || null;

          if (!resolvedCompanyId) {
            throw new Error(
              "Company ID tidak ditemukan.",
            );
          }

          setCompanyId(
            resolvedCompanyId,
          );
        } catch (err) {
          console.error(
            "APPROVAL CONTEXT ERROR:",
            err,
          );

          setContextError(
            err instanceof Error
              ? err.message
              : "Context company tidak dapat dimuat.",
          );
        } finally {
          setContextLoading(false);
        }
      },
      [],
    );

  // ==========================================================
  // INITIAL CONTEXT
  // ==========================================================

  useEffect(() => {
    void loadContext();
  }, [loadContext]);

  useEffect(() => {
    const requestId = new URLSearchParams(window.location.search).get("requestId");
    if (requestId) {
      router.replace(`/dashboard/approvals-center/workflow/${encodeURIComponent(requestId)}`);
    }
  }, [router]);

  // ==========================================================
  // APPROVAL DATA
  // ==========================================================

  const {
    approvals,
    stats,
    loading,
    error,
    reload,
  } = useApprovals({
    companyId,
    status: activeStatus,
  });

  const handleReview =
    useCallback(
      (
        approval: ApprovalRequestListItem,
      ) => {
        router.push(`/dashboard/approvals-center/workflow/${encodeURIComponent(approval.id)}`);
      },
      [router],
    );

  // ==========================================================
  // REFRESH
  // ==========================================================

  const handleRefresh =
    useCallback(
      () => reload(activeStatus),
      [activeStatus, reload],
    );

  // ==========================================================
  // STATUS FILTER
  // ==========================================================

  const handleStatus =
    async (
      status: ApprovalFilter,
    ) => {
      setActiveStatus(status);
      await reload(status);
    };

  // ==========================================================
  // STATS
  //
  // Karena endpoint engine menggunakan filter status,
  // KPI dihitung dari request yang tersedia pada context.
  // Untuk pending view, angka pending akurat.
  // ==========================================================

  const displayStats =
    useMemo(
      () => ({
        pending:
          activeStatus ===
          "PENDING"
            ? approvals.length
            : stats.pending,

        approved:
          activeStatus ===
          "APPROVED"
            ? approvals.length
            : stats.approved,

        rejected:
          activeStatus ===
          "REJECTED"
            ? approvals.length
            : stats.rejected,

        total:
          activeStatus ===
          "ALL"
            ? approvals.length
            : stats.total,
      }),
      [
        activeStatus,
        approvals.length,
        stats,
      ],
    );

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div
      className="
        space-y-6
        pb-24
      "
    >
      {/* ======================================================
          HEADER
      ====================================================== */}

      <PageHeader
        title={pageTitle}
        subtitle={pageSubtitle}
        badge="Approval Center"
        icon={ShieldCheck}
        gradient
        actions={
          <ActionButton
            variant="secondary"
            onClick={
              handleRefresh
            }
            loading={
              loading ||
              contextLoading
            }
            disabled={
              !companyId
            }
          >
            <RefreshCw
              size={15}
              className="mr-1.5"
            />

            Refresh
          </ActionButton>
        }
      />

      {/* ======================================================
          CONTEXT ERROR
      ====================================================== */}

      {contextError && (
        <GlassCard
          className="
            border-red-500/20
            bg-red-500/5
            p-4
            text-xs
            text-red-500
          "
        >
          {contextError}
        </GlassCard>
      )}

      {/* ======================================================
          KPI
      ====================================================== */}

      <div
        className="
          grid
          grid-cols-2
          gap-3
          lg:grid-cols-4
        "
      >
        <StatCard
          title="Menunggu"
          value={
            displayStats.pending
          }
          variant="warning"
          icon={
            <Clock3 />
          }
          size="sm"
        />

        <StatCard
          title="Disetujui"
          value={
            displayStats.approved
          }
          variant="success"
          icon={
            <CheckCircle2 />
          }
          size="sm"
        />

        <StatCard
          title="Ditolak"
          value={
            displayStats.rejected
          }
          variant="danger"
          icon={
            <XCircle />
          }
          size="sm"
        />

        <StatCard
          title="Total"
          value={
            displayStats.total
          }
          variant="info"
          icon={
            <ListChecks />
          }
          size="sm"
        />
      </div>

      {/* ======================================================
          MAIN
      ====================================================== */}

      <GlassCard
        className="
          overflow-hidden
          p-5
          sm:p-6
        "
      >
        {/* ====================================================
            FILTER
        ==================================================== */}

        <div
          className="
            flex
            flex-col
            gap-4
            lg:flex-row
            lg:items-center
            lg:justify-between
          "
        >
          <div>
            <p
              className="
                text-sm
                font-bold
                text-[var(--fg)]
              "
            >
              Daftar Pengajuan
            </p>

            <p
              className="
                mt-0.5
                text-xs
                text-[var(--text-soft)]
              "
            >
              Pengajuan yang tersedia
              berdasarkan company context
              dan hak akses Anda.
            </p>
          </div>

          <SegmentedControl<ApprovalFilter>
            value={
              activeStatus
            }
            onChange={
              handleStatus
            }
            disabled={
              loading ||
              contextLoading
            }
            className="
              w-full
              lg:w-auto
            "
            options={
              STATUS_OPTIONS
            }
          />
        </div>

        {/* ====================================================
            ERROR
        ==================================================== */}

        {error && (
          <div
            className="
              mt-5
              rounded-2xl
              border
              border-red-500/20
              bg-red-500/5
              px-4
              py-3
              text-xs
              leading-5
              text-red-500
            "
          >
            {error}
          </div>
        )}

        {/* ====================================================
            CONTENT
        ==================================================== */}

        <div className="mt-5">
          {!loading &&
          !error &&
          !contextLoading &&
          approvals.length === 0 ? (
            <EmptyState
              variant="dashed"
              icon={
                <CheckCircle2
                  size={30}
                />
              }
              title={
                activeStatus ===
                "PENDING"
                  ? "Semua sudah beres"
                  : "Tidak ada pengajuan"
              }
              description={
                activeStatus ===
                "PENDING"
                  ? "Tidak ada pengajuan yang sedang menunggu persetujuan."
                  : "Tidak ada approval request dengan status tersebut."
              }
            />
          ) : (
            <ApprovalList
              approvals={
                approvals
              }
              loading={
                loading ||
                contextLoading
              }
              onReview={
                handleReview
              }
            />
          )}
        </div>
      </GlassCard>

    </div>
  );
}
