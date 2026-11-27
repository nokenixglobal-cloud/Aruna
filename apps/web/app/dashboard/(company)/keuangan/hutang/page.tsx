//==========================================================
// apps\web\app\dashboard\(company)\keuangan\hutang\page.tsx
//==========================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Calendar,
  CreditCardIcon,
  Wallet,
  CheckCircle,
} from "lucide-react";

import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import StatCard from "@/components/ui/cards/StatCard";
import EmptyState from "@/components/ui/common/EmptyState";
import ActionButton from "@/components/ui/buttons/ActionButton";

/* ================= TYPES ================= */

type HutangStatus =
  | "AKTIF"
  | "JATUH_TEMPO"
  | "LUNAS";

type HutangItem = {
  id: string;
  tanggal: string;
  kreditur: string;
  kategori: string;
  nilai_awal: number;
  total_dibayar: number;
  sisa_hutang: number;
  jatuh_tempo: string;
  status: HutangStatus;
};

/* ================= PAGE ================= */

export default function HutangPage() {
  const [data, setData] =
    useState<HutangItem[]>([]);

  const [loading, setLoading] =
    useState(true);

  /* ================= FETCH ================= */

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const res = await axios.get(
          "/company/accounting/liabilities",
        );

        if (!mounted) {
          return;
        }

        const rows: HutangItem[] = (
          Array.isArray(res.data)
            ? res.data
            : res.data?.data || []
        ).map((r: any) => ({
          id: r.id,
          tanggal: r.transaction_date,
          kreditur: r.creditor_name,
          kategori: r.category,
          nilai_awal: Number(
            r.principal_amount || 0,
          ),
          total_dibayar:
            Number(r.principal_amount || 0) -
            Number(r.outstanding_amount || 0),
          sisa_hutang: Number(
            r.outstanding_amount || 0,
          ),
          jatuh_tempo: r.due_date,
          status:
            r.status === "PAID"
              ? "LUNAS"
              : r.status === "OVERDUE"
                ? "JATUH_TEMPO"
                : "AKTIF",
        }));

        setData(rows);
      } catch (error) {
        console.error(
          "FETCH HUTANG ERROR",
          error,
        );
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  /* ================= SUMMARY ================= */

  const hutangAktif = useMemo(
    () =>
      data.filter(
        (item) => item.status !== "LUNAS",
      ),
    [data],
  );

  const totalHutang = useMemo(
    () =>
      hutangAktif.reduce(
        (sum, item) =>
          sum +
          Number(item.sisa_hutang || 0),
        0,
      ),
    [hutangAktif],
  );

  const jatuhTempo = useMemo(
    () =>
      hutangAktif.filter(
        (item) =>
          item.status === "JATUH_TEMPO",
      ).length,
    [hutangAktif],
  );

  const lunas = useMemo(
    () =>
      data.filter(
        (item) => item.status === "LUNAS",
      ).length,
    [data],
  );

  /* ================= STATUS ================= */

  const getStatusStyle = (
    status: HutangStatus,
  ) => {
    switch (status) {
      case "AKTIF":
        return {
          backgroundColor:
            "color-mix(in srgb, var(--success) 12%, transparent)",
          color: "var(--success)",
          borderColor:
            "color-mix(in srgb, var(--success) 25%, transparent)",
        };

      case "JATUH_TEMPO":
        return {
          backgroundColor:
            "color-mix(in srgb, var(--danger) 12%, transparent)",
          color: "var(--danger)",
          borderColor:
            "color-mix(in srgb, var(--danger) 25%, transparent)",
        };

      default:
        return {
          backgroundColor:
            "color-mix(in srgb, var(--text-soft) 12%, transparent)",
          color: "var(--text-soft)",
          borderColor:
            "var(--border-soft)",
        };
    }
  };

  const getStatusLabel = (
    status: HutangStatus,
  ) => {
    switch (status) {
      case "AKTIF":
        return "Aktif";
      case "JATUH_TEMPO":
        return "Jatuh Tempo";
      default:
        return "Lunas";
    }
  };

  /* ================= UI ================= */

  return (
    <div
      className="
        space-y-6
        px-2
        pb-24
        text-[var(--fg)]
      "
    >
      {/* =================================================
          HEADER
      ================================================= */}

      <PageHeader
        title="Hutang & Pinjaman"
        subtitle="Kewajiban perusahaan, termasuk angsuran dan pelunasan"
        icon={
          <CreditCardIcon size={24} />
        }
        className="mt-6"
        actions={
          <ActionButton
            variant="secondary"
            onClick={() =>
              window.location.assign(
                "/dashboard/keuangan/hutang/tambah",
              )
            }
          >
            Tambah Hutang
          </ActionButton>
        }
      />

      {/* =================================================
          SUMMARY
      ================================================= */}

      <div
        className="
          grid
          grid-cols-1
          gap-4
          sm:grid-cols-2
          lg:grid-cols-4
        "
      >
        <StatCard
          title="Total Sisa Hutang"
          value={`Rp ${totalHutang.toLocaleString(
            "id-ID",
          )}`}
          icon={Wallet}
          color="blue"
        />

        <StatCard
          title="Aktif"
          value={String(
            hutangAktif.length,
          )}
          icon={Calendar}
          color="green"
        />

        <StatCard
          title="Jatuh Tempo"
          value={String(jatuhTempo)}
          icon={AlertCircle}
          color="red"
        />

        <StatCard
          title="Lunas"
          value={String(lunas)}
          icon={CheckCircle}
          color="gray"
        />
      </div>

      {/* =================================================
          TABLE CARD
      ================================================= */}

      <GlassCard className="space-y-4">
        {/* HEADER */}

        <div
          className="
            flex
            items-center
            justify-between
            gap-4
          "
        >
          <div>
            <h3
              className="
                text-lg
                font-bold
                tracking-tight
                text-[var(--fg)]
              "
            >
              Daftar Hutang
            </h3>

            <p
              className="
                mt-1
                text-xs
                text-[var(--text-soft)]
              "
            >
              Daftar kewajiban dan posisi
              pembayaran perusahaan.
            </p>
          </div>

          {!loading && data.length > 0 && (
            <span
              className="
                shrink-0
                rounded-full
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                px-3
                py-1
                text-[10px]
                font-semibold
                text-[var(--text-soft)]
              "
            >
              {data.length} Data
            </span>
          )}
        </div>

        {/* LOADING */}

        {loading && (
          <div
            className="
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              px-4
              py-8
              text-center
              text-sm
              text-[var(--text-soft)]
            "
          >
            Memuat data hutang...
          </div>
        )}

        {/* EMPTY */}

        {!loading &&
          data.length === 0 && (
            <EmptyState
              title="Tidak ada hutang"
              description="Semua kewajiban telah diselesaikan."
            />
          )}

        {/* DATA */}

        {!loading && data.length > 0 && (
          <div
            className="
              overflow-x-auto
              rounded-2xl
              border
              border-[var(--border-soft)]
            "
          >
            <div className="min-w-[1050px]">
              {/* TABLE HEADER */}

              <div
                className="
                  grid
                  grid-cols-[140px_1fr_1fr_160px_160px_140px_130px]
                  items-center
                  gap-0
                  border-b
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  px-4
                  py-3
                  text-[10px]
                  font-bold
                  uppercase
                  tracking-[0.08em]
                  text-[var(--text-soft)]
                "
              >
                <div>Tanggal</div>
                <div>Kreditur</div>
                <div>Kategori</div>

                <div className="text-right">
                  Nilai Awal
                </div>

                <div className="text-right">
                  Sisa Hutang
                </div>

                <div className="px-4">
                  Jatuh Tempo
                </div>

                <div>Status</div>
              </div>

              {/* ROWS */}

              <div className="divide-y divide-[var(--border-soft)]">
                {data.map((item) => {
                  const statusStyle =
                    getStatusStyle(
                      item.status,
                    );

                  return (
                    <div
                      key={item.id}
                      className="
                        grid
                        grid-cols-[140px_1fr_1fr_160px_160px_140px_130px]
                        items-center
                        px-4
                        py-4
                        transition-colors
                        hover:bg-[var(--surface-soft)]
                      "
                    >
                      {/* DATE */}

                      <div
                        className="
                          text-sm
                          text-[var(--fg)]
                        "
                      >
                        {item.tanggal
                          ? new Date(
                              item.tanggal,
                            ).toLocaleDateString(
                              "id-ID",
                            )
                          : "-"}
                      </div>

                      {/* CREDITOR */}

                      <div
                        className="
                          min-w-0
                          pr-4
                        "
                      >
                        <div
                          className="
                            truncate
                            text-sm
                            font-semibold
                            text-[var(--fg)]
                          "
                        >
                          {item.kreditur ||
                            "-"}
                        </div>
                      </div>

                      {/* CATEGORY */}

                      <div
                        className="
                          min-w-0
                          pr-4
                          text-sm
                          text-[var(--text-soft)]
                        "
                      >
                        <span className="truncate">
                          {item.kategori ||
                            "-"}
                        </span>
                      </div>

                      {/* INITIAL VALUE */}

                      <div
                        className="
                          text-right
                          text-sm
                          font-semibold
                          text-[var(--fg)]
                        "
                      >
                        Rp{" "}
                        {item.nilai_awal.toLocaleString(
                          "id-ID",
                        )}
                      </div>

                      {/* OUTSTANDING */}

                      <div
                        className="
                          text-right
                          text-sm
                          font-bold
                          text-[var(--danger)]
                        "
                      >
                        Rp{" "}
                        {item.sisa_hutang.toLocaleString(
                          "id-ID",
                        )}
                      </div>

                      {/* DUE DATE */}

                      <div
                        className="
                          px-4
                          text-sm
                          text-[var(--text-soft)]
                        "
                      >
                        {item.jatuh_tempo ||
                          "-"}
                      </div>

                      {/* STATUS */}

                      <div>
                        <span
                          className="
                            inline-flex
                            items-center
                            rounded-full
                            border
                            px-2.5
                            py-1
                            text-[10px]
                            font-bold
                          "
                          style={
                            statusStyle
                          }
                        >
                          {getStatusLabel(
                            item.status,
                          )}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </GlassCard>
    </div>
  );
}