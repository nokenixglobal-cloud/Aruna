//================================================================================
// apps\web\app\dashboard\(company)\approvals-center\workflow\[id]\components\domains\MutasiDetail.tsx
//================================================================================

"use client";

import { useEffect, useState } from "react";
import {
  ArrowRightLeft,
  BriefcaseBusiness,
  CheckCircle2,
  Clock3,
  Mail,
  MapPin,
  UserRound,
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

export default function MutasiDetail({
  entityId,
  initialData,
}: {
  entityId: string;
  initialData?: Record<string, any> | null;
}) {
  const [data, setData] =
    useState<any>(null);

  const [loading, setLoading] =
    useState(true);

  /* ================= FETCH MUTASI ================= */

  useEffect(() => {
    let active = true;
    if (initialData && Object.keys(initialData).length > 0) {
      setData({
        ...initialData,
        nama: initialData.nama ?? initialData.employee_name,
        jabatan_lama_name: initialData.jabatan_lama_name ?? initialData.old_position_name,
        jabatan_baru_name: initialData.jabatan_baru_name ?? initialData.new_position_name,
        penempatan_lama_name: initialData.penempatan_lama_name ?? initialData.old_placement_name,
        penempatan_baru_name: initialData.penempatan_baru_name ?? initialData.new_placement_name,
      });
      setLoading(false);
      return () => { active = false; };
    }

    if (!entityId) {
      setLoading(false);
      return;
    }

    setLoading(true);

    fetch(
      `${API}/company-hrd/mutasi/${entityId}`,
      {
        credentials: "include",
      },
    )
      .then((res) => res.json())
      .then((res) => {
        if (!active) return;
        const detail = res?.data ?? res;
        setData({
          ...detail,
          nama: detail.nama ?? detail.employee_name,
          jabatan_lama_name: detail.jabatan_lama_name ?? detail.old_position_name,
          jabatan_baru_name: detail.jabatan_baru_name ?? detail.new_position_name,
          penempatan_lama_name: detail.penempatan_lama_name ?? detail.old_placement_name,
          penempatan_baru_name: detail.penempatan_baru_name ?? detail.new_placement_name,
        });
      })
      .catch(() => {
        if (active) setData(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [entityId, initialData]);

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
          Memuat detail Mutasi…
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
          <ArrowRightLeft size={20} />
        </div>

        <p
          className="
            mt-3
            text-sm
            font-semibold
            text-[var(--fg)]
          "
        >
          Data Mutasi tidak ditemukan
        </p>

        <p
          className="
            mt-1
            text-xs
            text-[var(--text-soft)]
          "
        >
          Detail mutasi yang diminta tidak tersedia.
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
            <ArrowRightLeft size={18} />
          </div>

          <div>
            <p
              className="
                text-xs
                font-semibold
                text-[var(--fg)]
              "
            >
              Detail Mutasi
            </p>

            <p
              className="
                mt-0.5
                text-[10px]
                text-[var(--text-soft)]
              "
            >
              Perubahan jabatan dan penempatan karyawan.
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
          <span
            className="
              h-1.5
              w-1.5
              rounded-full
              bg-[var(--primary)]
            "
          />

          {data.status ?? "Menunggu"}
        </div>
      </div>

      {/* ================= DATA KARYAWAN ================= */}

      <DetailSection
        title="Data Karyawan"
        icon={UserRound}
      >
        <Row
          label="Nama"
          value={data.nama}
        />

        <Row
          label="Email"
          value={data.email}
        />

        <Row
          label="Jabatan Saat Ini"
          value={
            data.jabatan_lama_name
          }
        />

        <Row
          label="Penempatan Saat Ini"
          value={
            data.penempatan_lama_name
          }
        />
      </DetailSection>

      {/* ================= DATA MUTASI ================= */}

      <DetailSection
        title="Data Mutasi"
        icon={ArrowRightLeft}
      >
        <Row
          label="Jabatan Baru"
          value={
            data.jabatan_baru_name
          }
        />

        <Row
          label="Penempatan Baru"
          value={
            data.penempatan_baru_name
          }
        />

        <Row
          label="Alasan Mutasi"
          value={data.alasan}
        />

        <Row
          label="Status"
          value={data.status}
        />
      </DetailSection>

      {/* ================= PERUBAHAN ================= */}

      <GlassCard className="overflow-hidden">
        <div
          className="
            mb-4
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
              items-center
              justify-center
              rounded-xl
              bg-[var(--brand-primary-soft)]
              text-[var(--primary)]
            "
          >
            <BriefcaseBusiness size={16} />
          </div>

          <div>
            <h3
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Ringkasan Perubahan
            </h3>

            <p
              className="
                mt-0.5
                text-[10px]
                text-[var(--text-soft)]
              "
            >
              Perbandingan posisi sebelum dan sesudah mutasi.
            </p>
          </div>
        </div>

        <div
          className="
            grid
            grid-cols-1
            gap-3
            md:grid-cols-[1fr_auto_1fr]
            md:items-center
          "
        >
          {/* OLD */}

          <div
            className="
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              p-4
            "
          >
            <p
              className="
                text-[9px]
                font-bold
                uppercase
                tracking-[0.14em]
                text-[var(--text-soft)]
              "
            >
              Sebelum
            </p>

            <p
              className="
                mt-2
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              {data.jabatan_lama_name ??
                "-"}
            </p>

            <div
              className="
                mt-2
                flex
                items-center
                gap-2
                text-xs
                text-[var(--text-muted)]
              "
            >
              <MapPin size={13} />

              {data.penempatan_lama_name ??
                "-"}
            </div>
          </div>

          {/* ARROW */}

          <div
            className="
              mx-auto
              flex
              h-9
              w-9
              items-center
              justify-center
              rounded-xl
              bg-[var(--brand-primary-soft)]
              text-[var(--primary)]
              md:mx-0
            "
          >
            <ArrowRightLeft size={16} />
          </div>

          {/* NEW */}

          <div
            className="
              rounded-2xl
              border
              border-[var(--primary)]/25
              bg-[var(--brand-primary-soft)]
              p-4
            "
          >
            <p
              className="
                text-[9px]
                font-bold
                uppercase
                tracking-[0.14em]
                text-[var(--primary)]
              "
            >
              Sesudah
            </p>

            <p
              className="
                mt-2
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              {data.jabatan_baru_name ??
                "-"}
            </p>

            <div
              className="
                mt-2
                flex
                items-center
                gap-2
                text-xs
                text-[var(--text-muted)]
              "
            >
              <MapPin size={13} />

              {data.penempatan_baru_name ??
                "-"}
            </div>
          </div>
        </div>
      </GlassCard>

      {/* ================= METADATA ================= */}

      <DetailSection
        title="Metadata"
        icon={Clock3}
      >
        <Row
          label="Diajukan"
          value={formatDateTime(
            data.created_at,
          )}
        />

        <Row
          label="Terakhir Update"
          value={formatDateTime(
            data.updated_at,
          )}
        />
      </DetailSection>

      {/* ================= CONTACT ================= */}

      {(data.email ||
        data.status) && (
        <GlassCard className="p-4">
          <div
            className="
              flex
              flex-wrap
              gap-2
            "
          >
            {data.email && (
              <div
                className="
                  inline-flex
                  items-center
                  gap-2
                  rounded-xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  px-3
                  py-2
                  text-xs
                  text-[var(--text-muted)]
                "
              >
                <Mail
                  size={14}
                  className="text-[var(--primary)]"
                />

                <span className="break-all">
                  {data.email}
                </span>
              </div>
            )}

            {data.status && (
              <div
                className="
                  inline-flex
                  items-center
                  gap-2
                  rounded-xl
                  border
                  border-[var(--success)]/20
                  bg-[var(--success)]/5
                  px-3
                  py-2
                  text-xs
                  text-[var(--success)]
                "
              >
                <CheckCircle2 size={14} />

                <span>
                  Status: {data.status}
                </span>
              </div>
            )}
          </div>
        </GlassCard>
      )}
    </div>
  );
}
