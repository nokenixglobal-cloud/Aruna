//=================================================================================
// apps\web\app\dashboard\(company)\approvals-center\workflow\[id]\components\domains\JabatanDetail.tsx
//=================================================================================
"use client";
import { useEffect, useState } from "react";
import { ListChecks, ShieldCheck } from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import type { Approval } from "../../../types/approval.types";

const API =
  process.env.NEXT_PUBLIC_API_URL;

type JabatanItem = {
  id?: string;
  description: string;
  sort_order?: number;
};

type JabatanApprovalDetail = {
  name?: string;
  description?: string | null;
  tugas_utama?: JabatanItem[];
  tanggung_jawab?: JabatanItem[];
};

// =====================================================
// ROW HELPER
// =====================================================

const Row = ({
  label,
  value,
}: {
  label: string;
  value?: React.ReactNode;
}) => (
  <div
    className="
      grid
      grid-cols-[minmax(120px,160px)_12px_1fr]
      gap-y-1
      text-sm
    "
  >
    <span className="text-[var(--text-soft)]">
      {label}
    </span>

    <span className="text-[var(--text-soft)]">
      :
    </span>

    <span
      className="
        min-w-0
        font-medium
        text-[var(--fg)]
        break-words
      "
    >
      {value ?? "-"}
    </span>
  </div>
);

// =====================================================
// COMPONENT
// =====================================================

export default function JabatanDetail({
  entityId,
  approval,
}: {
  entityId: string;
  approval: Approval;
}) {
  const [data, setData] =
    useState<JabatanApprovalDetail | null>(null);

  useEffect(() => {
    if (!API || !entityId) {
      return;
    }

    fetch(
      `${API}/company-hrd/jabatan/${entityId}`,
      {
        credentials: "include",
      },
    )
      .then((response) => {
        if (!response.ok) {
          throw new Error(
            "Gagal mengambil detail jabatan.",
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
          "JabatanDetail error:",
          error,
        );
      });
  }, [entityId]);

  if (!data) {
    return null;
  }

  const isApproved =
    approval.status === "approved";

  return (
    <GlassCard
      className="
        space-y-4
        border
        border-[var(--border-soft)]
        bg-[var(--card)]
      "
    >
      {/* =================================================
          HEADER
      ================================================= */}

      <div
        className="
          flex
          items-center
          gap-3
          border-b
          border-[var(--border-soft)]
          pb-3
        "
      >
        <div
          className="
            flex
            h-9
            w-9
            shrink-0
            items-center
            justify-center
            rounded-xl
            bg-[var(--brand-primary-soft)]
            text-[var(--primary)]
          "
        >
          <span
            className="
              text-sm
              font-bold
            "
          >
            J
          </span>
        </div>

        <div className="min-w-0">
          <h3
            className="
              text-sm
              font-semibold
              text-[var(--fg)]
            "
          >
            Detail Jabatan
          </h3>

          <p
            className="
              mt-0.5
              text-[11px]
              text-[var(--text-soft)]
            "
          >
            Informasi jabatan dan status persetujuan.
          </p>
        </div>
      </div>

      {/* =================================================
          DETAIL
      ================================================= */}

      <div
        className="
          space-y-3
          rounded-2xl
          border
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          p-4
        "
      >
        <Row
          label="Nama Jabatan"
          value={data.name}
        />

        <Row
          label="Deskripsi"
          value={data.description}
        />

        {/* =================================================
            STATUS APPROVAL
        ================================================= */}

        <div
          className="
            mt-1
            grid
            grid-cols-[minmax(120px,160px)_12px_1fr]
            items-center
            gap-y-1
            text-sm
          "
        >
          <span
            className="
              text-[var(--text-soft)]
            "
          >
            Status Jabatan
          </span>

          <span
            className="
              text-[var(--text-soft)]
            "
          >
            :
          </span>

          <div>
            <span
              className={`
                inline-flex
                items-center
                gap-1.5
                rounded-full
                border
                px-2.5
                py-1
                text-[10px]
                font-semibold
                ${
                  isApproved
                    ? `
                      border-[var(--success)]/30
                      bg-[var(--success)]/10
                      text-[var(--success)]
                    `
                    : `
                      border-[var(--warning)]/30
                      bg-[var(--warning)]/10
                      text-[var(--warning)]
                    `
                }
              `}
            >
              <span
                className={`
                  h-1.5
                  w-1.5
                  rounded-full
                  ${
                    isApproved
                      ? "bg-[var(--success)]"
                      : "bg-[var(--warning)]"
                  }
                `}
              />

              {isApproved
                ? "Aktif"
                : "Belum Aktif"}
            </span>
          </div>
        </div>
      </div>

      {/* =================================================
          TUGAS DAN TANGGUNG JAWAB
      ================================================= */}

      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-4">
          <div className="flex items-center justify-between gap-3">
            <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[var(--text-soft)]">
              <ListChecks size={15} className="text-[var(--brand-primary)]" />
              Tugas Utama
            </h4>
            <span className="rounded-full bg-[var(--brand-primary-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--brand-primary)]">
              {data.tugas_utama?.length ?? 0}
            </span>
          </div>

          {data.tugas_utama?.length ? (
            <ol className="mt-3 space-y-2.5">
              {data.tugas_utama.map((item, index) => (
                <li
                  key={item.id ?? `tugas-${index}`}
                  className="flex items-start gap-2.5 text-sm leading-5 text-[var(--fg)]"
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--brand-primary-soft)] text-[10px] font-semibold text-[var(--brand-primary)]">
                    {index + 1}
                  </span>
                  <span className="min-w-0 break-words">{item.description}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-3 text-xs text-[var(--text-soft)]">Belum ada tugas utama yang dicantumkan.</p>
          )}
        </div>

        <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-4">
          <div className="flex items-center justify-between gap-3">
            <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[var(--text-soft)]">
              <ShieldCheck size={15} className="text-[var(--brand-primary)]" />
              Tanggung Jawab
            </h4>
            <span className="rounded-full bg-[var(--brand-primary-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--brand-primary)]">
              {data.tanggung_jawab?.length ?? 0}
            </span>
          </div>

          {data.tanggung_jawab?.length ? (
            <ol className="mt-3 space-y-2.5">
              {data.tanggung_jawab.map((item, index) => (
                <li
                  key={item.id ?? `tanggung-jawab-${index}`}
                  className="flex items-start gap-2.5 text-sm leading-5 text-[var(--fg)]"
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--brand-primary-soft)] text-[10px] font-semibold text-[var(--brand-primary)]">
                    {index + 1}
                  </span>
                  <span className="min-w-0 break-words">{item.description}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-3 text-xs text-[var(--text-soft)]">Belum ada tanggung jawab yang dicantumkan.</p>
          )}
        </div>
      </div>
    </GlassCard>
  );
}
