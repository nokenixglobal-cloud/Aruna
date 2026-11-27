//=======================================================================================
// apps\web\app\dashboard\(company)\approvals-center\workflow\[id]\components\domains\AnggotaMutasiDetail.tsx
//=======================================================================================

"use client";

import { useEffect, useState } from "react";
import { ArrowRightLeft, UserRound, Hash, Activity } from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";

const API =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api";

interface AnggotaMutasiDetailProps {
  entityId: string;
}

interface Anggota {
  nama?: string;
  nomor_anggota?: string;
}

interface MutasiData {
  anggota?: Anggota;
  status_sebelum?: string;
  status_sesudah?: string;
}

export default function AnggotaMutasiDetail({
  entityId,
}: AnggotaMutasiDetailProps) {
  const [data, setData] =
    useState<MutasiData | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetch(
      `${API}/koperasi/anggota-mutasi/${entityId}`,
      {
        credentials: "include",
      },
    )
      .then((response) => {
        if (!response.ok) {
          throw new Error(
            "Gagal mengambil detail mutasi anggota.",
          );
        }

        return response.json();
      })
      .then((result) => {
        if (!cancelled) {
          setData(
            result?.data ?? result,
          );
        }
      })
      .catch((error) => {
        console.error(
          "AnggotaMutasiDetail:",
          error,
        );

        if (!cancelled) {
          setData(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [entityId]);

  if (!data) {
    return null;
  }

  const nama =
    data.anggota?.nama || "-";

  const nomorAnggota =
    data.anggota?.nomor_anggota || "-";

  const statusSebelum =
    data.status_sebelum || "-";

  const statusSesudah =
    data.status_sesudah || "-";

  return (
    <GlassCard className="overflow-hidden">
      {/* =====================================================
          HEADER
      ===================================================== */}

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
            -right-10
            -top-12
            h-28
            w-28
            rounded-full
            blur-3xl
            opacity-10
          "
          style={{
            background:
              "var(--primary)",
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
            "
          >
            <ArrowRightLeft
              size={18}
              strokeWidth={2}
            />
          </div>

          <div>
            <h3
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Detail Mutasi Anggota
            </h3>

            <p
              className="
                mt-0.5
                text-[11px]
                text-[var(--text-soft)]
              "
            >
              Informasi perubahan status anggota
            </p>
          </div>
        </div>

        {/* Accent */}

        <div
          className="
            absolute
            bottom-0
            left-5
            h-px
            w-12
            opacity-70
          "
          style={{
            background:
              "var(--primary)",
          }}
        />
      </div>

      {/* =====================================================
          DETAIL
      ===================================================== */}

      <div className="grid gap-3 p-5 sm:grid-cols-2">
        {/* NAMA */}

        <div
          className="
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
          "
        >
          <div className="flex items-start gap-3">
            <div
              className="
                flex
                h-8
                w-8
                shrink-0
                items-center
                justify-center
                rounded-lg
                bg-[var(--brand-primary-soft)]
                text-[var(--primary)]
              "
            >
              <UserRound size={15} />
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
                Nama
              </p>

              <p
                className="
                  mt-1
                  truncate
                  text-sm
                  font-semibold
                  text-[var(--fg)]
                "
              >
                {nama}
              </p>
            </div>
          </div>
        </div>

        {/* NOMOR ANGGOTA */}

        <div
          className="
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
          "
        >
          <div className="flex items-start gap-3">
            <div
              className="
                flex
                h-8
                w-8
                shrink-0
                items-center
                justify-center
                rounded-lg
                bg-[var(--surface-hover)]
                text-[var(--text-soft)]
              "
            >
              <Hash size={15} />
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
                Nomor Anggota
              </p>

              <p
                className="
                  mt-1
                  truncate
                  font-mono
                  text-sm
                  font-semibold
                  text-[var(--fg)]
                "
              >
                {nomorAnggota}
              </p>
            </div>
          </div>
        </div>

        {/* STATUS MUTASI */}

        <div
          className="
            sm:col-span-2
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
          "
        >
          <div className="mb-3 flex items-center gap-3">
            <div
              className="
                flex
                h-8
                w-8
                shrink-0
                items-center
                justify-center
                rounded-lg
                bg-[var(--success)]/10
                text-[var(--success)]
              "
            >
              <Activity size={15} />
            </div>

            <div>
              <p
                className="
                  text-[10px]
                  font-semibold
                  uppercase
                  tracking-[0.14em]
                  text-[var(--text-soft)]
                "
              >
                Perubahan Status
              </p>

              <p
                className="
                  mt-0.5
                  text-[11px]
                  text-[var(--text-muted)]
                "
              >
                Status sebelum dan sesudah mutasi
              </p>
            </div>
          </div>

          <div
            className="
              flex
              flex-col
              gap-2
              sm:flex-row
              sm:items-center
            "
          >
            {/* BEFORE */}

            <div
              className="
                flex
                min-h-10
                flex-1
                items-center
                rounded-xl
                border
                border-[var(--border-soft)]
                bg-[var(--card)]
                px-3
                py-2
              "
            >
              <span
                className="
                  mr-2
                  text-[9px]
                  font-semibold
                  uppercase
                  tracking-wider
                  text-[var(--text-soft)]
                "
              >
                Sebelum
              </span>

              <span
                className="
                  ml-auto
                  text-xs
                  font-semibold
                  text-[var(--fg)]
                "
              >
                {statusSebelum}
              </span>
            </div>

            {/* ARROW */}

            <div
              className="
                flex
                h-8
                w-8
                shrink-0
                items-center
                justify-center
                self-center
                rounded-full
                bg-[var(--brand-primary-soft)]
                text-[var(--primary)]
              "
            >
              <ArrowRightLeft size={14} />
            </div>

            {/* AFTER */}

            <div
              className="
                flex
                min-h-10
                flex-1
                items-center
                rounded-xl
                border
                border-[var(--success)]/20
                bg-[var(--success)]/5
                px-3
                py-2
              "
            >
              <span
                className="
                  mr-2
                  text-[9px]
                  font-semibold
                  uppercase
                  tracking-wider
                  text-[var(--text-soft)]
                "
              >
                Sesudah
              </span>

              <span
                className="
                  ml-auto
                  text-xs
                  font-semibold
                  text-[var(--success)]
                "
              >
                {statusSesudah}
              </span>
            </div>
          </div>
        </div>
      </div>
    </GlassCard>
  );
}