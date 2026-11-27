// ============================================================
// apps\web\app\dashboard\(company)\approvals-center\workflow\[id]\page.tsx
// ============================================================

"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, FileCheck2, RefreshCw } from "lucide-react";
import { useParams, useRouter } from "next/navigation";

import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import PageHeader from "@/components/ui/common/PageHeader";

import ApprovalHeader from "./components/ApprovalHeader";
import ApprovalMeta from "./components/ApprovalMeta";
import ApprovalDecision from "./components/ApprovalDecision";
import DomainRenderer from "./components/DomainRenderer";
import EngineApprovalDetailPage from "./components/EngineApprovalDetailPage";
import type { Approval } from "../types/approval.types";
import { getApprovalRequest } from "@/shared/base-features/approvals-center/services/approval-engine.api";
import type { ApprovalRequestDetail } from "@/shared/base-features/approvals-center/types/approval.types";

const API =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api";


export type ApprovalStatus =
  | "pending"
  | "approved"
  | "rejected";

export default function ApprovalDetailPage() {
  const params = useParams();
  const router = useRouter();

  const id = params?.id as string;

  const [approval, setApproval] =
    useState<Approval | null>(null);

  const [engineRequest, setEngineRequest] =
    useState<ApprovalRequestDetail | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const loadApproval = async () => {
    if (!id) return;

    setLoading(true);
    setError(null);

    try {
      try {
        const request = await getApprovalRequest(id);
        setEngineRequest(request);
        setApproval(null);
        return;
      } catch {
        // ID bukan milik Approval Engine; lanjutkan jalur approval legacy.
      }

      setEngineRequest(null);

      const response = await fetch(
        `${API}/approvals/${id}`,
        {
          credentials: "include",
          cache: "no-store",
        },
      );

      const json =
        await response.json().catch(
          () => null,
        );

      if (!response.ok) {
        throw new Error(
          json?.message ||
            json?.error ||
            "Approval tidak dapat diakses.",
        );
      }

      setApproval(
        json?.data ||
          json?.approval ||
          json,
      );
    } catch (err: any) {
      console.error(
        "Approval detail error:",
        err,
      );

      setError(
        err?.message ||
          "Approval tidak ditemukan atau tidak dapat diakses.",
      );

      setApproval(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApproval();
  }, [id]);

  // ==========================================================
  // LOADING
  // ==========================================================

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Detail Approval"
          subtitle="Memuat informasi pengajuan..."
          badge="Approval Center"
          icon={FileCheck2}
          gradient
        />

        <div
          className="
            grid
            gap-4
            md:grid-cols-2
            xl:grid-cols-3
          "
        >
          {[1, 2, 3].map((item) => (
            <GlassCard
              key={item}
              className="h-28 animate-pulse"
            />
          ))}
        </div>

        <GlassCard className="h-72 animate-pulse" />
      </div>
    );
  }

  // ==========================================================
  // ERROR
  // ==========================================================

  if (error || !approval) {
    if (engineRequest) {
      return <EngineApprovalDetailPage initialRequest={engineRequest} />;
    }

    return (
      <div className="space-y-6">
        <PageHeader
          title="Detail Approval"
          subtitle="Pengajuan tidak dapat ditampilkan."
          badge="Approval Center"
          icon={FileCheck2}
          gradient
          actions={
            <ActionButton
              variant="secondary"
              onClick={() => router.back()}
            >
              <ArrowLeft
                size={15}
                className="mr-1.5"
              />
              Kembali
            </ActionButton>
          }
        />

        <GlassCard
          className="
            flex
            flex-col
            items-center
            justify-center
            p-10
            text-center
          "
        >
          <div
            className="
              flex
              h-12
              w-12
              items-center
              justify-center
              rounded-2xl
              bg-red-500/10
              text-red-500
            "
          >
            <FileCheck2 size={22} />
          </div>

          <h2
            className="
              mt-4
              text-base
              font-bold
              text-[var(--fg)]
            "
          >
            Approval tidak dapat ditemukan
          </h2>

          <p
            className="
              mt-1
              max-w-md
              text-xs
              leading-5
              text-[var(--text-soft)]
            "
          >
            {error ||
              "Approval tidak ditemukan atau tidak dapat diakses."}
          </p>

          <div className="mt-5 flex gap-2">
            <ActionButton
              variant="secondary"
              onClick={loadApproval}
            >
              <RefreshCw
                size={15}
                className="mr-1.5"
              />
              Coba Lagi
            </ActionButton>

            <ActionButton
              variant="outline"
              onClick={() => router.back()}
            >
              <ArrowLeft
                size={15}
                className="mr-1.5"
              />
              Kembali
            </ActionButton>
          </div>
        </GlassCard>
      </div>
    );
  }

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
      <div className="space-y-6 pt-6">

      <PageHeader
        title={
          approval.entity_name ||
          "Detail Approval"
        }
        subtitle="Periksa informasi pengajuan sebelum memberikan keputusan."
        badge="Approval Center"
        icon={FileCheck2}
        gradient
        actions={
          <div className="flex items-center gap-2">
            <ActionButton
              variant="secondary"
              onClick={loadApproval}
              loading={loading}
            >
              <RefreshCw
                size={15}
                className="mr-1.5"
              />
              Refresh
            </ActionButton>

            <ActionButton
              variant="outline"
              onClick={() => router.back()}
            >
              <ArrowLeft
                size={15}
                className="mr-1.5"
              />
              Kembali
            </ActionButton>
          </div>
        }
      />

      <ApprovalHeader
        approval={approval}
      />

      <ApprovalMeta
        approval={approval}
      />

      <DomainRenderer
        approval={approval}
      />

      <ApprovalDecision
        approval={approval}
        onFinished={() => {
          router.back();
        }}
      />

    </div>
  );
}

