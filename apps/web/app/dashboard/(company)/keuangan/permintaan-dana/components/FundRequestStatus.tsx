//===========================================================================================
// apps\web\app\dashboard\(company)\keuangan\permintaan-dana\components\FundRequestStatus.tsx
//===========================================================================================

"use client";

import {
  CheckCircle2,
  Clock3,
  FileCheck2,
  XCircle,
  CircleDollarSign,
  Ban,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";

/* =====================================================
   TYPES
===================================================== */

export type FundRequestStatusType =
  | "draft"
  | "pending"
  | "submitted"
  | "review"
  | "approved"
  | "rejected"
  | "paid"
  | "cancelled";

/* =====================================================
   PROPS
===================================================== */

type Props = {
  status: FundRequestStatusType;
  label?: string;
};

/* =====================================================
   CONFIG
===================================================== */

const STATUS_CONFIG: Record<
  FundRequestStatusType,
  {
    label: string;
    description: string;
    icon: typeof Clock3;
    color: string;
    background: string;
    border: string;
  }
> = {
  draft: {
    label: "Draft",
    description:
      "Permintaan dana masih dalam tahap penyusunan.",
    icon: FileCheck2,
    color: "var(--text-soft)",
    background: "var(--surface-soft)",
    border: "var(--border-soft)",
  },

  pending: {
    label: "Menunggu",
    description:
      "Permintaan dana telah dibuat dan sedang menunggu proses.",
    icon: Clock3,
    color: "var(--warning)",
    background: "var(--warning)",
    border: "var(--warning)",
  },

  submitted: {
    label: "Diajukan",
    description:
      "Permintaan dana telah dikirim dan menunggu proses review.",
    icon: Clock3,
    color: "var(--primary)",
    background: "var(--brand-primary-soft)",
    border: "var(--primary)",
  },

  review: {
    label: "Dalam Review",
    description:
      "Permintaan dana sedang diperiksa oleh pihak yang berwenang.",
    icon: Clock3,
    color: "var(--warning)",
    background: "var(--warning)",
    border: "var(--warning)",
  },

  approved: {
    label: "Disetujui",
    description:
      "Permintaan dana telah disetujui dan dapat diproses untuk pembayaran.",
    icon: CheckCircle2,
    color: "var(--success)",
    background: "var(--success)",
    border: "var(--success)",
  },

  rejected: {
    label: "Ditolak",
    description:
      "Permintaan dana ditolak dan tidak dapat dilanjutkan.",
    icon: XCircle,
    color: "var(--danger)",
    background: "var(--danger)",
    border: "var(--danger)",
  },

  paid: {
    label: "Dibayar",
    description:
      "Dana telah diproses dan pembayaran telah dilakukan.",
    icon: CircleDollarSign,
    color: "var(--success)",
    background: "var(--success)",
    border: "var(--success)",
  },

  cancelled: {
    label: "Dibatalkan",
    description:
      "Permintaan dana telah dibatalkan.",
    icon: Ban,
    color: "var(--text-soft)",
    background: "var(--surface-soft)",
    border: "var(--border-soft)",
  },
};

/* =====================================================
   COMPONENT
===================================================== */

export default function FundRequestStatus({
  status,
  label,
}: Props) {
  const config =
    STATUS_CONFIG[status] ??
    STATUS_CONFIG.draft;

  const Icon = config.icon;

  return (
    <GlassCard
      className="
        overflow-hidden
        p-0
      "
    >
      <div
        className="
          relative
          flex
          flex-col
          gap-4
          p-5
          sm:flex-row
          sm:items-center
          sm:justify-between
        "
      >
        {/* ACCENT */}

        <div
          className="
            absolute
            left-0
            top-0
            h-full
            w-1
            rounded-r-full
          "
          style={{
            background: config.border,
          }}
        />

        {/* LEFT */}

        <div className="flex min-w-0 items-center gap-4">
          <div
            className="
              flex
              h-11
              w-11
              shrink-0
              items-center
              justify-center
              rounded-2xl
            "
            style={{
              background: `color-mix(in srgb, ${config.background} 12%, transparent)`,
              color: config.color,
            }}
          >
            <Icon size={21} />
          </div>

          <div className="min-w-0">
            <p
              className="
                text-[10px]
                font-semibold
                uppercase
                tracking-[0.14em]
                text-[var(--text-soft)]
              "
            >
              Status Permintaan Dana
            </p>

            <h3
              className="
                mt-1
                text-base
                font-bold
                text-[var(--fg)]
              "
            >
              {label ?? config.label}
            </h3>

            <p
              className="
                mt-1
                max-w-2xl
                text-xs
                leading-5
                text-[var(--text-muted)]
              "
            >
              {config.description}
            </p>
          </div>
        </div>

        {/* STATUS BADGE */}

        <div
          className="
            shrink-0
            self-start
            rounded-full
            border
            px-3
            py-1.5
            text-xs
            font-bold
            sm:self-center
          "
          style={{
            color: config.color,
            borderColor: `color-mix(in srgb, ${config.border} 30%, transparent)`,
            background: `color-mix(in srgb, ${config.background} 10%, transparent)`,
          }}
        >
          {label ?? config.label}
        </div>
      </div>
    </GlassCard>
  );
}