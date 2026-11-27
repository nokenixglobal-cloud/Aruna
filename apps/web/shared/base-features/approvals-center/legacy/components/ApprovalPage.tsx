// ============================================================
// apps\web\shared\base-features\approvals\components\ApprovalPage.tsx
// ============================================================

"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock3,
  ListChecks,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";

import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import StatCard from "@/components/ui/cards/StatCard";
import EmptyState from "@/components/ui/common/EmptyState";
import PageHeader from "@/components/ui/common/PageHeader";
import SearchInput from "@/components/ui/forms/SearchInput";
import SegmentedControl from "@/components/ui/forms/SegmentedControl";

import {
  ApprovalItem,
  ApprovalPageProps,
  ApprovalStatus,
} from "../types/approval.types";

import { useApprovals } from "../hooks/useApprovals";

import ApprovalList from "./ApprovalList";

// ============================================================
// STATUS FILTER TYPE
// ============================================================

type ApprovalFilterStatus =
  | ApprovalStatus
  | "all";

type TenantApplicationRow = {
  id: string;
  store_name: string;
  slug: string;
  full_name: string;
  email?: string;
  user_phone?: string | null;
  status: string;
  submitted_at: string;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

// ============================================================
// COMPONENT
// ============================================================

export default function ApprovalPage({
  scope,
  title,
  subtitle,
}: ApprovalPageProps) {

  const router = useRouter();

  // ==========================================================
  // STATE
  // ==========================================================

  const [activeStatus, setActiveStatus] =
    useState<ApprovalFilterStatus>("pending");

  const [search, setSearch] = useState("");
  const [tenantApplications, setTenantApplications] = useState<TenantApplicationRow[]>([]);
  const [tenantLoading, setTenantLoading] = useState(scope === "system");
  const [tenantError, setTenantError] = useState<string | null>(null);

  // ==========================================================
  // APPROVAL DATA
  //
  // Tidak lagi mengirim scope ke useApprovals.
  // Backend menentukan approval berdasarkan session/user
  // dan company_id pada approval.
  // ==========================================================

  const {
    approvals,
    stats,
    loading,
    error,
    reload,
  } = useApprovals();

  const loadTenantApplications = useCallback(async () => {
    if (scope !== "system") return;
    setTenantLoading(true);
    setTenantError(null);
    try {
      const response = await fetch(`${API_URL}/admin/tenant-onboarding?status=ALL`, {
        credentials: "include",
        cache: "no-store",
      });
      const body = await response.json().catch(() => null);
      if (!response.ok) throw new Error(body?.message || "Pengajuan tenant standar gagal dimuat.");
      setTenantApplications(Array.isArray(body?.data) ? body.data : []);
    } catch (cause) {
      setTenantError(cause instanceof Error ? cause.message : "Pengajuan tenant standar gagal dimuat.");
      setTenantApplications([]);
    } finally {
      setTenantLoading(false);
    }
  }, [scope]);

  useEffect(() => {
    if (scope === "system") void loadTenantApplications();
  }, [scope, loadTenantApplications]);

  // ==========================================================
  // PAGE CONTENT
  // ==========================================================

  const pageTitle =
    title ||
    (scope === "system"
      ? "Approval System"
      : "Approval Company");

  const pageSubtitle =
    subtitle ||
    (scope === "system"
      ? "Kelola seluruh pengajuan yang membutuhkan persetujuan Super Admin."
      : "Kelola pengajuan yang membutuhkan persetujuan perusahaan.");

  // ==========================================================
  // SEARCH
  // ==========================================================

  const handleSearch = async (
    value: string,
  ) => {
    setSearch(value);
    await reload({
      status: activeStatus,
      search: value,
    });
  };

  // ==========================================================
  // STATUS FILTER
  // ==========================================================

  const handleStatus = async (
    status: ApprovalFilterStatus,
  ) => {
    setActiveStatus(status);

    await reload({
      status,
      search,
    });
  };

  // ==========================================================
  // REFRESH
  // ==========================================================

  const handleRefresh = async () => {
    await Promise.all([
      reload({ status: activeStatus, search }),
      loadTenantApplications(),
    ]);
  };

  const tenantApprovalItems: ApprovalItem[] = tenantApplications
    .filter((item) => activeStatus === "all" || (activeStatus === "pending"
      ? ["pending", "waiting_verification"].includes(item.status.toLowerCase())
      : item.status.toLowerCase() === activeStatus))
    .filter((item) => {
      const query = search.trim().toLocaleLowerCase("id");
      return !query || [item.store_name, item.slug, item.full_name, item.email, item.user_phone]
        .some((value) => String(value || "").toLocaleLowerCase("id").includes(query));
    })
    .map((item) => ({
      id: `tenant-${item.id}`,
      entity_id: item.id,
      entity_type: "tenant_onboarding_request",
      entity_name: item.status === "WAITING_VERIFICATION"
        ? `Verifikasi dokumen · ${item.store_name}`
        : item.status === "PENDING"
          ? `Approval aktivasi · ${item.store_name}`
          : item.store_name,
      nama: item.full_name,
      email: item.email || null,
      no_hp: item.user_phone || null,
      status: (item.status === "WAITING_VERIFICATION" ? "pending" : item.status.toLowerCase()) as ApprovalStatus,
      created_at: item.submitted_at,
    }));

  const visibleApprovals = [...approvals, ...tenantApprovalItems]
    .sort((left, right) => new Date(right.created_at).getTime() - new Date(left.created_at).getTime());

  const combinedStats = {
    pending: stats.pending + tenantApplications.filter((item) => ["pending", "waiting_verification"].includes(item.status.toLowerCase())).length,
    approved: stats.approved + tenantApplications.filter((item) => item.status.toLowerCase() === "approved").length,
    rejected: stats.rejected + tenantApplications.filter((item) => item.status.toLowerCase() === "rejected").length,
    total: stats.total + tenantApplications.length,
  };

  const combinedLoading = loading || tenantLoading;
  const combinedError = error || tenantError;

  // ==========================================================
  // OPEN DETAIL
  //
  // Route tetap mengikuti konteks aplikasi:
  //
  // System  -> /admin/approvals/:id
  // Company -> /dashboard/approval-center/:id
  //
  // Sedangkan company_id digunakan backend untuk menentukan
  // apakah approval tersebut memang boleh diakses.
  // ==========================================================

  const handleReview = (
    approvalId: string,
  ) => {
    if (scope === "system") {
      router.push(
        `/admin/approvals/${approvalId}`,
      );

      return;
    }

    router.push(
      `/dashboard/approvals-center/workflow/${approvalId}`,
    );
  };

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="space-y-6">

      {/* ======================================================
          PAGE HEADER
      ====================================================== */}

      <PageHeader
        title={pageTitle}
        subtitle={pageSubtitle}
        badge="Approval Center"
        gradient
        actions={
          <ActionButton
            variant="secondary"
            onClick={handleRefresh}
          loading={combinedLoading}
          >
            <RefreshCw
              size={15}
              className="mr-1"
            />

            Refresh
          </ActionButton>
        }
      />

      {/* ======================================================
          STATISTICS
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
          value={combinedStats.pending}
          variant="warning"
          icon={<Clock3 />}
          size="sm"
        />

        <StatCard
          title="Disetujui"
          value={combinedStats.approved}
          variant="success"
          icon={<CheckCircle2 />}
          size="sm"
        />

        <StatCard
          title="Ditolak"
          value={combinedStats.rejected}
          variant="danger"
          icon={<XCircle />}
          size="sm"
        />

        <StatCard
          title="Total"
          value={combinedStats.total}
          variant="info"
          icon={<ListChecks />}
          size="sm"
        />
      </div>

      {/* ======================================================
          MAIN CONTENT
      ====================================================== */}

      <GlassCard className="p-5 sm:p-6">

        {/* ====================================================
            FILTER BAR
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

          {/* SEARCH */}

          <SearchInput
            placeholder="Cari pengajuan..."
            onChange={handleSearch}
            disabled={combinedLoading}
            className="
              w-full
              lg:max-w-sm
            "
          />

          {/* STATUS */}

          <SegmentedControl<
            ApprovalFilterStatus
          >
            value={activeStatus}
            onChange={handleStatus}
            disabled={combinedLoading}
            className="
              w-full
              lg:w-auto
              lg:min-w-[430px]
            "
            options={[
              {
                value: "pending",
                label: "Menunggu",
              },
              {
                value: "approved",
                label: "Disetujui",
              },
              {
                value: "rejected",
                label: "Ditolak",
              },
              {
                value: "all",
                label: "Semua",
              },
            ]}
          />
        </div>

        {/* ====================================================
            ERROR
        ==================================================== */}

        {combinedError && (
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
              text-red-500
            "
          >
            {combinedError}
          </div>
        )}

        {/* ====================================================
            APPROVAL CONTENT
        ==================================================== */}

        <div className="mt-5">

          {!combinedLoading &&
          !combinedError &&
          visibleApprovals.length === 0 ? (
            <EmptyState
              variant="dashed"
              icon={
                <CheckCircle2
                  size={30}
                />
              }
              title="Semua sudah beres"
              description="Tidak ada pengajuan yang sedang menunggu persetujuan."
            />
          ) : (
            <ApprovalList
              approvals={visibleApprovals}
              loading={combinedLoading}
              onReview={(approval) => {
                handleReview(
                  approval.id,
                );
              }}
            />
          )}

        </div>
      </GlassCard>
    </div>
  );
}
