//=============================================================================================
// apps\web\app\dashboard\(company)\keuangan\permintaan-dana\components\FundRequestTimeline.tsx 
//=============================================================================================

"use client";

import {
  CheckCircle2,
  Clock3,
  CircleDollarSign,
  XCircle,
  Ban,
  FileCheck2,
  UserRound,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";

import type {
  FundRequestStatusType,
  FundRequestTimelineItem,
} from "../[id]/page";

/* =====================================================
   PROPS
===================================================== */

type Props = {
  items: FundRequestTimelineItem[];
};

/* =====================================================
   HELPERS
===================================================== */

const STATUS_CONFIG: Record<
  FundRequestStatusType,
  {
    label: string;
    icon: typeof Clock3;
    color: string;
  }
> = {
  draft: {
    label: "Draft",
    icon: FileCheck2,
    color: "var(--text-soft)",
  },

  submitted: {
    label: "Diajukan",
    icon: Clock3,
    color: "var(--primary)",
  },

  pending: {
    label: "Menunggu Persetujuan",
    icon: Clock3,
    color: "var(--warning)",
  },

  review: {
    label: "Review",
    icon: Clock3,
    color: "var(--warning)",
  },

  approved: {
    label: "Disetujui",
    icon: CheckCircle2,
    color: "var(--success)",
  },

  rejected: {
    label: "Ditolak",
    icon: XCircle,
    color: "var(--danger)",
  },

  paid: {
    label: "Dibayar",
    icon: CircleDollarSign,
    color: "var(--success)",
  },

  cancelled: {
    label: "Dibatalkan",
    icon: Ban,
    color: "var(--text-soft)",
  },
};

/* =====================================================
   DATE FORMAT
===================================================== */

const formatDate = (
  value?: string | null,
) => {
  if (!value) {
    return "-";
  }

  const date = new Date(value);

  if (
    Number.isNaN(
      date.getTime(),
    )
  ) {
    return value;
  }

  return date.toLocaleString(
    "id-ID",
    {
      dateStyle: "medium",
      timeStyle: "short",
    },
  );
};

/* =====================================================
   COMPONENT
===================================================== */

export default function FundRequestTimeline({
  items,
}: Props) {
  return (
    <GlassCard className="space-y-5">
      {/* HEADER */}

      <div
        className="
          border-b
          border-[var(--border-soft)]
          pb-4
        "
      >
        <p
          className="
            text-[10px]
            font-bold
            uppercase
            tracking-[0.16em]
            text-[var(--text-soft)]
          "
        >
          Workflow
        </p>

        <h3
          className="
            mt-1
            text-lg
            font-semibold
            text-[var(--fg)]
          "
        >
          Riwayat Permintaan Dana
        </h3>

        <p
          className="
            mt-1
            text-xs
            text-[var(--text-muted)]
          "
        >
          Perjalanan permintaan dana dari
          pengajuan sampai proses terakhir.
        </p>
      </div>

      {/* EMPTY */}

      {items.length === 0 && (
        <div
          className="
            rounded-2xl
            border
            border-dashed
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            px-4
            py-8
            text-center
          "
        >
          <div
            className="
              mx-auto
              flex
              h-10
              w-10
              items-center
              justify-center
              rounded-xl
              bg-[var(--brand-primary-soft)]
              text-[var(--primary)]
            "
          >
            <Clock3 size={18} />
          </div>

          <p
            className="
              mt-3
              text-sm
              font-semibold
              text-[var(--fg)]
            "
          >
            Belum ada riwayat
          </p>

          <p
            className="
              mt-1
              text-xs
              text-[var(--text-muted)]
            "
          >
            Aktivitas permintaan dana akan
            muncul di sini.
          </p>
        </div>
      )}

      {/* TIMELINE */}

      {items.length > 0 && (
        <div className="relative">
          {/* VERTICAL LINE */}

          <div
            className="
              absolute
              bottom-5
              left-[18px]
              top-5
              w-px
              bg-[var(--border-soft)]
            "
          />

          <div className="space-y-6">
            {items.map(
              (
                item,
                index,
              ) => {
                const config =
                  STATUS_CONFIG[
                    item.status
                  ] ??
                  STATUS_CONFIG.draft;

                const Icon =
                  config.icon;

                const isLast =
                  index ===
                  items.length - 1;

                return (
                  <div
                    key={
                      item.id ??
                      `${item.status}-${index}`
                    }
                    className="
                      relative
                      flex
                      gap-4
                    "
                  >
                    {/* ICON */}

                    <div
                      className="
                        relative
                        z-10
                        flex
                        h-9
                        w-9
                        shrink-0
                        items-center
                        justify-center
                        rounded-xl
                        border
                        border-[var(--border-soft)]
                        bg-[var(--card)]
                      "
                      style={{
                        color:
                          config.color,
                      }}
                    >
                      <Icon size={16} />
                    </div>

                    {/* CONTENT */}

                    <div
                      className={`
                        min-w-0
                        flex-1
                        ${
                          isLast
                            ? ""
                            : "pb-1"
                        }
                      `}
                    >
                      <div
                        className="
                          flex
                          flex-col
                          gap-1
                          sm:flex-row
                          sm:items-center
                          sm:justify-between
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
                            {item.title ||
                              config.label}
                          </p>

                          <p
                            className="
                              mt-0.5
                              text-[10px]
                              font-semibold
                              uppercase
                              tracking-[0.08em]
                            "
                            style={{
                              color:
                                config.color,
                            }}
                          >
                            {
                              config.label
                            }
                          </p>
                        </div>

                        <span
                          className="
                            text-[10px]
                            text-[var(--text-soft)]
                          "
                        >
                          {formatDate(
                            item.created_at,
                          )}
                        </span>
                      </div>

                      {/* DESCRIPTION */}

                      {item.description && (
                        <p
                          className="
                            mt-2
                            text-xs
                            leading-5
                            text-[var(--text-muted)]
                          "
                        >
                          {
                            item.description
                          }
                        </p>
                      )}

                      {/* USER */}

                      {item.user_name && (
                        <div
                          className="
                            mt-2
                            inline-flex
                            items-center
                            gap-1.5
                            rounded-full
                            border
                            border-[var(--border-soft)]
                            bg-[var(--surface-soft)]
                            px-2.5
                            py-1
                            text-[10px]
                            text-[var(--text-soft)]
                          "
                        >
                          <UserRound
                            size={11}
                          />

                          <span>
                            {
                              item.user_name
                            }
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              },
            )}
          </div>
        </div>
      )}
    </GlassCard>
  );
}
