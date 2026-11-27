//==================================================================================
// apps\web\app\dashboard\(company)\approvals-center\workflow\[id]\components\domains\StrukturDetail.tsx
//==================================================================================

"use client";

import { useEffect, useState } from "react";
import {
  Building2,
  GitBranch,
  ShieldCheck,
  UserRound,
  Layers3,
  Clock3,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";

/* ================= API ================= */

const API =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api";

/* ================= HELPER ================= */

const formatDateTime = (
  value: unknown,
) => {
  if (!value) {
    return "-";
  }

  return new Date(
    String(value),
  ).toLocaleString("id-ID");
};

/* ================= ROW ================= */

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
      grid-cols-1
      gap-1
      py-2.5
      sm:grid-cols-[180px_12px_1fr]
      sm:gap-y-0
    "
  >
    <span
      className="
        text-xs
        font-medium
        text-[var(--text-soft)]
      "
    >
      {label}
    </span>

    <span
      className="
        hidden
        text-xs
        text-[var(--text-soft)]
        sm:block
      "
    >
      :
    </span>

    <span
      className="
        min-w-0
        break-words
        text-sm
        font-medium
        text-[var(--fg)]
      "
    >
      {value ?? "-"}
    </span>
  </div>
);

/* ================= SECTION ================= */

function DetailSection({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: typeof UserRound;
  children: React.ReactNode;
}) {
  return (
    <GlassCard className="overflow-hidden">
      <div
        className="
          mb-3
          flex
          items-center
          gap-3
          border-b
          border-[var(--border-soft)]
          pb-4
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
            border
            border-[var(--border-soft)]
            bg-[var(--brand-primary-soft)]
            text-[var(--primary)]
          "
        >
          <Icon size={16} />
        </div>

        <h3
          className="
            text-sm
            font-semibold
            text-[var(--fg)]
          "
        >
          {title}
        </h3>
      </div>

      <div
        className="
          divide-y
          divide-[var(--border-soft)]
        "
      >
        {children}
      </div>
    </GlassCard>
  );
}

/* ================= COMPONENT ================= */

export default function StrukturDetail({
  entityId,
}: {
  entityId: string;
}) {
  const [data, setData] =
    useState<any>(null);

  const [loading, setLoading] =
    useState(true);

  /* ================= FETCH STRUKTUR ================= */

  useEffect(() => {
    if (!entityId) {
      return;
    }

    setLoading(true);

    fetch(
      `${API}/company-hrd/struktur-posisi/${entityId}`,
      {
        credentials: "include",
      },
    )
      .then((res) => res.json())
      .then((res) => {
        setData(
          res?.data ?? res,
        );
      })
      .catch(() => {
        setData(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [entityId]);

  /* ================= LOADING ================= */

  if (loading) {
    return (
      <div
        className="
          flex
          items-center
          gap-3
          rounded-2xl
          border
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          p-5
          text-sm
          text-[var(--text-muted)]
        "
      >
        <span
          className="
            h-4
            w-4
            animate-spin
            rounded-full
            border-2
            border-[var(--border-soft)]
            border-t-[var(--primary)]
          "
        />

        <span>
          Memuat detail Struktur…
        </span>
      </div>
    );
  }

  /* ================= EMPTY ================= */

  if (!data) {
    return (
      <div
        className="
          flex
          flex-col
          items-center
          justify-center
          rounded-2xl
          border
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          px-6
          py-10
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
            bg-[var(--danger)]/10
            text-[var(--danger)]
          "
        >
          <GitBranch size={20} />
        </div>

        <p
          className="
            mt-3
            text-sm
            font-semibold
            text-[var(--fg)]
          "
        >
          Data Struktur tidak ditemukan
        </p>

        <p
          className="
            mt-1
            text-xs
            text-[var(--text-soft)]
          "
        >
          Detail struktur posisi yang diminta tidak tersedia.
        </p>
      </div>
    );
  }

  return (
    <div
      className="
        space-y-5
        text-[var(--fg)]
      "
    >
      {/* ================= STATUS ================= */}

      <div
        className="
          flex
          flex-col
          gap-4
          rounded-2xl
          border
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          p-4
          sm:flex-row
          sm:items-center
          sm:justify-between
        "
      >
        <div className="flex items-center gap-3">
          <div
            className="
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
            <GitBranch size={18} />
          </div>

          <div>
            <p
              className="
                text-xs
                font-semibold
                text-[var(--fg)]
              "
            >
              Struktur Posisi
            </p>

            <p
              className="
                mt-0.5
                text-[10px]
                text-[var(--text-soft)]
              "
            >
              Informasi jabatan, level, unit, dan approval.
            </p>
          </div>
        </div>

        <div
          className="
            inline-flex
            w-fit
            items-center
            gap-2
            rounded-full
            border
            border-[var(--primary)]/25
            bg-[var(--brand-primary-soft)]
            px-3
            py-1.5
            text-[10px]
            font-semibold
            text-[var(--primary)]
          "
        >
          <ShieldCheck size={13} />

          {data.approval_status ?? "Status Approval"}
        </div>
      </div>

      {/* ================= DETAIL STRUKTUR ================= */}

      <DetailSection
        title="Detail Struktur Posisi"
        icon={GitBranch}
      >
        <Row
          label="Jabatan"
          value={data.jabatan_name}
        />

        <Row
          label="Level Posisi"
          value={data.level_posisi}
        />

        <Row
          label="Company"
          value={data.company_name}
        />

        <Row
          label="Unit Usaha"
          value={data.unit_usaha}
        />

        <Row
          label="Parent ID"
          value={data.parent_id}
        />

        <Row
          label="Status Approval"
          value={data.approval_status}
        />
      </DetailSection>

      {/* ================= ORGANISASI ================= */}

      <DetailSection
        title="Informasi Organisasi"
        icon={Building2}
      >
        <Row
          label="Company"
          value={data.company_name}
        />

        <Row
          label="Unit Usaha"
          value={data.unit_usaha}
        />

        <Row
          label="Parent ID"
          value={data.parent_id}
        />

        <Row
          label="Level Posisi"
          value={data.level_posisi}
        />
      </DetailSection>

      {/* ================= APPROVAL & METADATA ================= */}

      <DetailSection
        title="Approval & Metadata"
        icon={ShieldCheck}
      >
        <Row
          label="Status Approval"
          value={data.approval_status}
        />

        <Row
          label="Dibuat"
          value={formatDateTime(
            data.created_at,
          )}
        />
      </DetailSection>

      {/* ================= SUMMARY ================= */}

      <GlassCard className="p-4">
        <div
          className="
            grid
            grid-cols-1
            gap-3
            sm:grid-cols-3
          "
        >
          <div
            className="
              rounded-xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              p-3
            "
          >
            <div className="flex items-center gap-2">
              <UserRound
                size={14}
                className="text-[var(--primary)]"
              />

              <span
                className="
                  text-[10px]
                  font-semibold
                  uppercase
                  tracking-wider
                  text-[var(--text-soft)]
                "
              >
                Jabatan
              </span>
            </div>

            <p
              className="
                mt-2
                truncate
                text-xs
                font-semibold
                text-[var(--fg)]
              "
            >
              {data.jabatan_name ?? "-"}
            </p>
          </div>

          <div
            className="
              rounded-xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              p-3
            "
          >
            <div className="flex items-center gap-2">
              <Layers3
                size={14}
                className="text-[var(--primary)]"
              />

              <span
                className="
                  text-[10px]
                  font-semibold
                  uppercase
                  tracking-wider
                  text-[var(--text-soft)]
                "
              >
                Level
              </span>
            </div>

            <p
              className="
                mt-2
                truncate
                text-xs
                font-semibold
                text-[var(--fg)]
              "
            >
              {data.level_posisi ?? "-"}
            </p>
          </div>

          <div
            className="
              rounded-xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              p-3
            "
          >
            <div className="flex items-center gap-2">
              <Clock3
                size={14}
                className="text-[var(--primary)]"
              />

              <span
                className="
                  text-[10px]
                  font-semibold
                  uppercase
                  tracking-wider
                  text-[var(--text-soft)]
                "
              >
                Dibuat
              </span>
            </div>

            <p
              className="
                mt-2
                truncate
                text-xs
                font-semibold
                text-[var(--fg)]
              "
            >
              {formatDateTime(
                data.created_at,
              )}
            </p>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}