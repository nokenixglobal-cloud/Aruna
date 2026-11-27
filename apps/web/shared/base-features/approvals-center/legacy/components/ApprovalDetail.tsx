// ============================================================
// apps\web\shared\base-features\approvals\components\ApprovalDetail.tsx
// ============================================================

"use client";

import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  FileCheck2,
  ShieldCheck,
  UserRound,
  XCircle,
} from "lucide-react";

import ActionBar from "@/components/ui/common/ActionBar";
import KeyValueRow from "@/components/ui/common/KeyValueRow";
import PageHeader from "@/components/ui/common/PageHeader";
import SectionTitle from "@/components/ui/common/SectionTitle";
import StatusPill from "@/components/ui/common/StatusPill";

import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";

import {
  ApprovalDetailResponse,
  ApprovalScope,
} from "../types/approval.types";

import {
  getApprovalEntityLabel,
} from "../utils/approval.constants";

// ============================================================
// PROPS
// ============================================================

interface Props {
  detail: ApprovalDetailResponse;

  /*
   * Scope hanya digunakan untuk konteks tampilan halaman.
   *
   * company_id pada approval digunakan sebagai ownership /
   * authorization di backend.
   *
   * Jangan menentukan scope dari company_id karena:
   *
   * System juga memiliki company_id.
   */
  scope: ApprovalScope;

  loading?: boolean;

  onApprove?: () => void;
  onReject?: () => void;
  onBack?: () => void;
}

// ============================================================
// COMPONENT
// ============================================================

export default function ApprovalDetail({
  detail,
  scope,
  loading = false,
  onApprove,
  onReject,
  onBack,
}: Props) {
  const approval =
    detail.approval;

  // ==========================================================
  // DERIVED DATA
  // ==========================================================

  const entityLabel =
    getApprovalEntityLabel(
      approval.entity_type,
    );

  const entityName =
    approval.entity_name ||
    entityLabel;

  /*
   * Scope berasal dari konteks halaman.
   *
   * BUKAN dari approval.company_id.
   */
  const scopeLabel =
    scope === "system"
      ? "System"
      : "Company";

  const formattedCreatedAt =
    new Date(
      approval.created_at,
    ).toLocaleString("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
    });

  const isPending =
    approval.status === "pending";

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="space-y-6">

      {/* ======================================================
          PAGE HEADER
      ====================================================== */}

      <PageHeader
        title={entityName}
        subtitle={entityLabel}
        badge={scopeLabel}
        icon={FileCheck2}
        gradient
        actions={
          <ActionButton
            variant="secondary"
            onClick={onBack}
            disabled={!onBack}
          >
            <ArrowLeft
              size={16}
              className="mr-1.5"
            />

            Kembali
          </ActionButton>
        }
      />

      {/* ======================================================
          EXECUTIVE SUMMARY
      ====================================================== */}

      <div
        className="
          grid
          gap-4
          md:grid-cols-2
          xl:grid-cols-3
        "
      >

        {/* ====================================================
            REQUESTER
        ==================================================== */}

        <GlassCard
          className="
            relative
            overflow-hidden
            p-5
          "
        >
          <div
            className="
              pointer-events-none
              absolute
              -right-10
              -top-10
              h-24
              w-24
              rounded-full
              bg-[var(--brand-primary-soft)]
              blur-3xl
            "
          />

          <div className="relative">
            <div
              className="
                flex
                items-center
                gap-3
              "
            >
              <div
                className="
                  flex
                  h-10
                  w-10
                  shrink-0
                  items-center
                  justify-center
                  rounded-xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--brand-primary-soft)]
                  text-[var(--brand-primary)]
                "
              >
                <UserRound
                  size={18}
                />
              </div>

              <div className="min-w-0">
                <p
                  className="
                    text-[10px]
                    font-bold
                    uppercase
                    tracking-[0.16em]
                    text-[var(--text-soft)]
                  "
                >
                  Pemohon
                </p>

                <p
                  className="
                    mt-1
                    truncate
                    text-sm
                    font-bold
                    text-[var(--fg)]
                  "
                >
                  {approval.requested_by_name ||
                    "-"}
                </p>
              </div>
            </div>
          </div>
        </GlassCard>

        {/* ====================================================
            CREATED AT
        ==================================================== */}

        <GlassCard
          className="
            relative
            overflow-hidden
            p-5
          "
        >
          <div
            className="
              pointer-events-none
              absolute
              -right-10
              -top-10
              h-24
              w-24
              rounded-full
              bg-[var(--brand-primary-soft)]
              blur-3xl
            "
          />

          <div className="relative">
            <div
              className="
                flex
                items-center
                gap-3
              "
            >
              <div
                className="
                  flex
                  h-10
                  w-10
                  shrink-0
                  items-center
                  justify-center
                  rounded-xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--brand-primary-soft)]
                  text-[var(--brand-primary)]
                "
              >
                <Clock3
                  size={18}
                />
              </div>

              <div className="min-w-0">
                <p
                  className="
                    text-[10px]
                    font-bold
                    uppercase
                    tracking-[0.16em]
                    text-[var(--text-soft)]
                  "
                >
                  Diajukan
                </p>

                <p
                  className="
                    mt-1
                    truncate
                    text-sm
                    font-bold
                    text-[var(--fg)]
                  "
                >
                  {formattedCreatedAt}
                </p>
              </div>
            </div>
          </div>
        </GlassCard>

        {/* ====================================================
            APPROVAL SCOPE
        ==================================================== */}

        <GlassCard
          className="
            relative
            overflow-hidden
            p-5
          "
        >
          <div
            className="
              pointer-events-none
              absolute
              -right-10
              -top-10
              h-24
              w-24
              rounded-full
              bg-[var(--brand-primary-soft)]
              blur-3xl
            "
          />

          <div className="relative">
            <div
              className="
                flex
                items-center
                gap-3
              "
            >
              <div
                className="
                  flex
                  h-10
                  w-10
                  shrink-0
                  items-center
                  justify-center
                  rounded-xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--brand-primary-soft)]
                  text-[var(--brand-primary)]
                "
              >
                <ShieldCheck
                  size={18}
                />
              </div>

              <div className="min-w-0">
                <p
                  className="
                    text-[10px]
                    font-bold
                    uppercase
                    tracking-[0.16em]
                    text-[var(--text-soft)]
                  "
                >
                  Approval Scope
                </p>

                <p
                  className="
                    mt-1
                    text-sm
                    font-bold
                    text-[var(--fg)]
                  "
                >
                  {scopeLabel}
                </p>
              </div>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* ======================================================
          DETAIL CONTENT
      ====================================================== */}

      <GlassCard className="p-5 sm:p-6">

        <SectionTitle
          title="Informasi Pengajuan"
          subtitle="Ringkasan identitas dan metadata pengajuan yang sedang diproses."
        />

        <div className="space-y-1">

          <KeyValueRow
            label="Jenis Pengajuan"
            value={entityLabel}
          />

          <KeyValueRow
            label="Nama Entitas"
            value={entityName}
            bold
          />

          <KeyValueRow
            label="Pemohon"
            value={
              approval.requested_by_name ||
              "-"
            }
          />

          <KeyValueRow
            label="Status"
            value={approval.status}
          />

          <KeyValueRow
            label="Tanggal Pengajuan"
            value={formattedCreatedAt}
            borderTop
          />

        </div>
      </GlassCard>

      {/* ======================================================
          GOVERNANCE NOTICE
      ====================================================== */}

      <GlassCard
        className="
          relative
          overflow-hidden
          p-5
          sm:p-6
        "
      >
        <div
          className="
            pointer-events-none
            absolute
            -right-20
            -top-20
            h-48
            w-48
            rounded-full
            bg-[var(--brand-primary-soft)]
            opacity-70
            blur-3xl
          "
        />

        <div className="relative">

          <ActionBar
            title="Approval Terproteksi"
            subtitle="Keputusan approval mengikuti company context dan permission yang ditentukan oleh server."
            icon={
              <ShieldCheck
                size={20}
              />
            }
            status={{
              label:
                isPending
                  ? "Menunggu keputusan"
                  : "Read-only",
              tone:
                isPending
                  ? "warning"
                  : "info",
            }}
            align="left"
            noDivider
          />

        </div>
      </GlassCard>

      {/* ======================================================
          DECISION AREA
      ====================================================== */}

      {isPending && (
        <GlassCard
          className="
            relative
            overflow-hidden
            p-5
            sm:p-6
          "
        >

          <div
            className="
              pointer-events-none
              absolute
              -left-24
              -bottom-24
              h-56
              w-56
              rounded-full
              bg-[var(--brand-primary-soft)]
              opacity-50
              blur-3xl
            "
          />

          <div className="relative">

            <SectionTitle
              title="Keputusan Approval"
              subtitle="Pastikan seluruh informasi telah diperiksa sebelum memberikan keputusan."
              variant="bold"
            />

            <ActionBar
              title="Tindakan diperlukan"
              subtitle="Pengajuan ini masih menunggu keputusan Anda."
              icon={
                <Clock3
                  size={20}
                />
              }
              status={{
                label: "Pending",
                tone: "warning",
              }}
              layout="custom"
              align="right"
              noDivider
              actions={
                <>
                  <ActionButton
                    variant="secondary"
                    onClick={onReject}
                    loading={loading}
                    disabled={!onReject}
                  >
                    <XCircle
                      size={16}
                      className="mr-1.5"
                    />

                    Tolak
                  </ActionButton>

                  <ActionButton
                    onClick={onApprove}
                    loading={loading}
                    disabled={!onApprove}
                  >
                    <CheckCircle2
                      size={16}
                      className="mr-1.5"
                    />

                    Setujui Pengajuan
                  </ActionButton>
                </>
              }
            />

          </div>
        </GlassCard>
      )}

      {/* ======================================================
          FINAL STATUS
      ====================================================== */}

      {!isPending && (
        <GlassCard
          className="
            relative
            overflow-hidden
            p-5
            sm:p-6
          "
        >

          <SectionTitle
            title="Status Akhir"
            subtitle="Pengajuan ini tidak lagi membutuhkan tindakan approval."
            divider={false}
          />

          <div
            className="
              flex
              flex-wrap
              items-center
              gap-3
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              p-4
            "
          >

            <StatusPill
              status={approval.status}
              size="md"
              variant="soft"
              icon={
                approval.status ===
                "approved" ? (
                  <CheckCircle2
                    size={14}
                  />
                ) : (
                  <XCircle
                    size={14}
                  />
                )
              }
            />

            <span
              className="
                text-sm
                text-[var(--text-soft)]
              "
            >
              Approval telah selesai
              dan tidak tersedia tindakan
              lanjutan pada halaman ini.
            </span>

          </div>
        </GlassCard>
      )}

    </div>
  );
}