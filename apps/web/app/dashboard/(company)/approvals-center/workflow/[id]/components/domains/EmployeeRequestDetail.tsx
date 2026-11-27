//=========================================================================================
// apps\web\app\dashboard\(company)\approvals-center\workflow\[id]\components\domains\EmployeeRequestDetail.tsx
//=========================================================================================

"use client";

import {
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  CalendarDays,
  FileText,
  UserRound,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import type { Approval } from "../../../types/approval.types";

const API =
  process.env.NEXT_PUBLIC_API_URL;

/* ========================================================================= */
/* ROW                                                                       */
/* ========================================================================= */

const Row = ({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value?: ReactNode;
  icon?: typeof UserRound;
}) => (
  <div
    className="
      grid
      grid-cols-[minmax(130px,160px)_12px_minmax(0,1fr)]
      items-start
      gap-x-2
      gap-y-1
      rounded-xl
      px-3
      py-2.5
      transition-colors
      duration-200
      hover:bg-[var(--surface-soft)]
    "
  >
    {/* LABEL */}

    <div
      className="
        flex
        min-w-0
        items-center
        gap-2
        text-xs
        font-medium
        text-[var(--text-muted)]
      "
    >
      {Icon && (
        <Icon
          size={14}
          strokeWidth={2}
          className="
            shrink-0
            text-[var(--primary)]
          "
        />
      )}

      <span className="truncate">
        {label}
      </span>
    </div>

    {/* SEPARATOR */}

    <span
      className="
        text-xs
        text-[var(--text-soft)]
      "
    >
      :
    </span>

    {/* VALUE */}

    <span
      className="
        min-w-0
        break-words
        text-sm
        font-semibold
        text-[var(--fg)]
      "
    >
      {value ?? "-"}
    </span>
  </div>
);

/* ========================================================================= */
/* STATUS                                                                    */
/* ========================================================================= */

function StatusBadge({
  status,
}: {
  status: string;
}) {
  const config =
    status === "approved"
      ? {
          label: "Disetujui",
          color: "var(--success)",
        }
      : status === "rejected"
        ? {
            label: "Ditolak",
            color: "var(--danger)",
          }
        : {
            label: "Menunggu",
            color: "var(--warning)",
          };

  return (
    <span
      className="
        inline-flex
        shrink-0
        items-center
        gap-2
        rounded-full
        border
        px-3
        py-1.5
        text-xs
        font-semibold
      "
      style={{
        color: config.color,
        borderColor: `color-mix(
          in srgb,
          ${config.color} 25%,
          transparent
        )`,
        backgroundColor: `color-mix(
          in srgb,
          ${config.color} 10%,
          transparent
        )`,
      }}
    >
      <span
        className="
          h-1.5
          w-1.5
          rounded-full
        "
        style={{
          backgroundColor:
            config.color,
        }}
      />

      {config.label}
    </span>
  );
}

/* ========================================================================= */
/* COMPONENT                                                                 */
/* ========================================================================= */

export default function EmployeeRequestDetail({
  entityId,
  approval,
}: {
  entityId: string;
  approval: Approval;
}) {
  const [data, setData] =
    useState<any>(null);

  /* =======================================================================
     LOAD DATA
  ======================================================================= */

  useEffect(() => {
    if (!API || !entityId) {
      return;
    }

    fetch(
      `${API}/company-hrd/employee-requests/${entityId}`,
      {
        credentials: "include",
      },
    )
      .then((response) => {
        if (!response.ok) {
          throw new Error(
            `Request failed with status ${response.status}`,
          );
        }

        return response.json();
      })
      .then((result) => {
        setData(
          result?.data ?? result,
        );
      })
      .catch((error) => {
        console.error(
          "Failed to load employee request:",
          error,
        );
      });
  }, [entityId]);

  /* =======================================================================
     EMPTY
  ======================================================================= */

  if (!data) {
    return null;
  }

  /* =======================================================================
     REQUEST TYPE
  ======================================================================= */

  const jenis =
    data.request_type === "OVERTIME"
      ? "Lembur"
      : data.request_type === "IZIN"
        ? "Izin"
        : "Cuti";

  /* =======================================================================
     RENDER
  ======================================================================= */

  return (
    <GlassCard
      className="
        overflow-hidden
        p-0
      "
    >
      {/* ===================================================================
          HEADER
      =================================================================== */}

      <div
        className="
          relative
          overflow-hidden
          border-b
          border-[var(--border-soft)]
          px-5
          py-4
        "
      >
        {/* Theme glow */}

        <div
          className="
            pointer-events-none
            absolute
            -right-12
            -top-16
            h-32
            w-32
            rounded-full
            opacity-10
            blur-3xl
          "
          style={{
            background:
              "var(--primary)",
          }}
        />

        {/* Accent line */}

        <div
          className="
            pointer-events-none
            absolute
            left-5
            right-5
            top-0
            h-px
            opacity-60
          "
          style={{
            background: `
              linear-gradient(
                90deg,
                transparent,
                var(--primary),
                var(--accent),
                transparent
              )
            `,
          }}
        />

        <div
          className="
            relative
            flex
            items-center
            gap-3
          "
        >
          {/* ICON */}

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
              text-[var(--primary)]
              shadow-sm
            "
          >
            <FileText
              size={18}
              strokeWidth={2}
            />
          </div>

          {/* TITLE */}

          <div className="min-w-0">
            <h3
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Detail Pengajuan Karyawan
            </h3>

            <p
              className="
                mt-0.5
                text-[11px]
                leading-4
                text-[var(--text-soft)]
              "
            >
              Informasi lengkap pengajuan dan status persetujuan.
            </p>
          </div>
        </div>
      </div>

      {/* ===================================================================
          CONTENT
      =================================================================== */}

      <div
        className="
          space-y-1
          p-3
        "
      >
        <Row
          label="Nama Karyawan"
          value={data.nama}
          icon={UserRound}
        />

        <Row
          label="Jenis Pengajuan"
          value={jenis}
          icon={FileText}
        />

        <Row
          label="Tanggal"
          value={data.request_date}
          icon={CalendarDays}
        />

        <Row
          label="Alasan"
          value={data.reason}
        />

        {/* =================================================================
            STATUS
        ================================================================= */}

        <div
          className="
            mt-2
            flex
            items-center
            justify-between
            gap-4
            rounded-xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            px-3
            py-3
          "
        >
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
              Status Approval
            </p>

            <p
              className="
                mt-1
                text-xs
                font-medium
                text-[var(--text-muted)]
              "
            >
              Status terakhir pengajuan
            </p>
          </div>

          <StatusBadge
            status={approval.status}
          />
        </div>
      </div>
    </GlassCard>
  );
}