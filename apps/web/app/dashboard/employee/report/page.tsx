//======================================
// apps\web\app\employee\report\page.tsx
//======================================

"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  CalendarDays,
  CalendarRange,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Clock,
  FileCheck2,
  FileClock,
  FileText,
  Plus,
  RefreshCw,
  TrendingUp,
  XCircle,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import StatCard from "@/components/ui/cards/StatCard";
import ActionButton from "@/components/ui/buttons/ActionButton";

const API =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api";

type ReportItem = {
  id: string;
  project_name: string;
  report_type:
    | "HARIAN"
    | "MINGGUAN"
    | "BULANAN";
  report_date?: string;
  week_start?: string;
  week_end?: string;
  month?: string;
  year?: number;
  actual_progress?: number;
  planned_progress?: number;
  deviation?: number;
  status:
    | "PENDING"
    | "APPROVED"
    | "REJECTED";
};


/* ============================================================
   REPORT CONFIG
============================================================ */

const REPORT_CONFIG = {
  HARIAN: {
    label: "Harian",
    description: "Aktivitas & progres harian",
    icon: CalendarDays,
  },
  MINGGUAN: {
    label: "Mingguan",
    description: "Evaluasi progres mingguan",
    icon: CalendarRange,
  },
  BULANAN: {
    label: "Bulanan",
    description: "Executive monitoring",
    icon: Calendar,
  },
};


/* ============================================================
   STATUS CONFIG
============================================================ */

const STATUS_CONFIG = {
  APPROVED: {
    label: "Approved",
    icon: CheckCircle2,
    color: "var(--success)",
  },
  PENDING: {
    label: "Pending",
    icon: Clock,
    color: "var(--warning)",
  },
  REJECTED: {
    label: "Rejected",
    icon: XCircle,
    color: "var(--danger)",
  },
};


/* ============================================================
   PAGE
============================================================ */

export default function EmployeeReportDashboard() {
  const router = useRouter();

  const [data, setData] =
    useState<ReportItem[]>([]);

  const [loading, setLoading] =
    useState(true);

  /* ==========================================================
     LOAD DATA
  ========================================================== */

  const loadData = async () => {
    try {
      setLoading(true);

      const res = await fetch(
        `${API}/company-hrd/project-reports`,
        {
          credentials: "include",
          cache: "no-store",
        },
      );

      if (!res.ok) {
        return;
      }

      const result =
        await res.json();

      setData(
        Array.isArray(result)
          ? result
          : result?.data ?? [],
      );
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  /* ==========================================================
     SUMMARY
  ========================================================== */

  const summary = useMemo(() => {
    const total =
      data.length;

    const harian =
      data.filter(
        item =>
          item.report_type ===
          "HARIAN",
      ).length;

    const mingguan =
      data.filter(
        item =>
          item.report_type ===
          "MINGGUAN",
      ).length;

    const bulanan =
      data.filter(
        item =>
          item.report_type ===
          "BULANAN",
      ).length;

    const pending =
      data.filter(
        item =>
          item.status ===
          "PENDING",
      ).length;

    const approved =
      data.filter(
        item =>
          item.status ===
          "APPROVED",
      ).length;

    const rejected =
      data.filter(
        item =>
          item.status ===
          "REJECTED",
      ).length;

    const withProgress =
      data.filter(
        item =>
          typeof item.actual_progress ===
          "number",
      );

    const averageProgress =
      withProgress.length
        ? Math.round(
            withProgress.reduce(
              (
                total,
                item,
              ) =>
                total +
                (item.actual_progress ??
                  0),
              0,
            ) /
              withProgress.length,
          )
        : 0;

    return {
      total,
      harian,
      mingguan,
      bulanan,
      pending,
      approved,
      rejected,
      averageProgress,
    };
  }, [data]);


  /* ==========================================================
     RENDER
  ========================================================== */

  return (
    <div className="space-y-6 px-2 pb-24 text-[var(--fg)]">

      {/* ======================================================
          HEADER
      ====================================================== */}

      <PageHeader
        className="mt-6"      
      />


      {/* ======================================================
          EXECUTIVE OVERVIEW
      ====================================================== */}

      <GlassCard
        className="
          relative
          overflow-hidden
          border-[var(--border-soft)]
          p-6
        "
      >

        {/* Ambient */}

        <div
          className="
            pointer-events-none
            absolute
            -right-24
            -top-24
            h-64
            w-64
            rounded-full
            opacity-10
            blur-3xl
          "
          style={{
            background:
              "var(--primary)",
          }}
        />

        <div
          className="
            pointer-events-none
            absolute
            -bottom-32
            left-1/3
            h-56
            w-56
            rounded-full
            opacity-5
            blur-3xl
          "
          style={{
            background:
              "var(--accent)",
          }}
        />

        <div
          className="
            relative
            grid
            gap-6
            lg:grid-cols-[1fr_auto]
            lg:items-center
          "
        >

          <div>

            <div
              className="
                mb-3
                inline-flex
                items-center
                gap-2
                rounded-full
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                px-3
                py-1.5
                text-[9px]
                font-bold
                uppercase
                tracking-[0.16em]
                text-[var(--primary)]
              "
            >
              <FileText
                size={12}
              />
              Project Reporting
            </div>

            <h2
              className="
                text-xl
                font-bold
                tracking-tight
                text-[var(--fg)]
              "
            >
              Pusat Laporan Proyek
            </h2>

            <p
              className="
                mt-1.5
                max-w-2xl
                text-xs
                leading-5
                text-[var(--text-soft)]
              "
            >
              Kelola seluruh laporan proyek
              dari aktivitas harian hingga
              executive monitoring bulanan
              dalam satu dashboard.
            </p>

          </div>


          {/* AVERAGE PROGRESS */}

          <div
            className="
              flex
              items-center
              gap-4
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              px-5
              py-4
            "
          >

            <div
              className="
                flex
                h-11
                w-11
                items-center
                justify-center
                rounded-2xl
                bg-[var(--brand-primary-soft)]
                text-[var(--primary)]
              "
            >
              <TrendingUp
                size={20}
              />
            </div>

            <div>

              <p
                className="
                  text-[9px]
                  font-bold
                  uppercase
                  tracking-[0.14em]
                  text-[var(--text-soft)]
                "
              >
                Avg. Progress
              </p>

              <p
                className="
                  mt-0.5
                  text-2xl
                  font-bold
                  tracking-tight
                  text-[var(--fg)]
                "
              >
                {summary.averageProgress}
                %
              </p>

            </div>

          </div>

        </div>

      </GlassCard>


      {/* ======================================================
          SUMMARY CARDS
      ====================================================== */}

      <div
        className="
          grid
          grid-cols-1
          gap-4
          sm:grid-cols-2
          lg:grid-cols-3
          xl:grid-cols-6
        "
      >

        <StatCard
          title="Total Laporan"
          value={summary.total}
          icon={ClipboardList}
          variant="info"
        />

        <StatCard
          title="Harian"
          value={summary.harian}
          icon={CalendarDays}
        />

        <StatCard
          title="Mingguan"
          value={summary.mingguan}
          icon={CalendarRange}
        />

        <StatCard
          title="Bulanan"
          value={summary.bulanan}
          icon={Calendar}
        />

        <StatCard
          title="Menunggu"
          value={summary.pending}
          icon={Clock}
          variant="warning"
        />

        <StatCard
          title="Disetujui"
          value={summary.approved}
          icon={CheckCircle2}
          variant="success"
        />

      </div>


      {/* ======================================================
          QUICK CREATE
      ====================================================== */}

      <section className="space-y-4">

        <div
          className="
            flex
            items-end
            justify-between
            gap-4
          "
        >

          <div>

            <p
              className="
                text-[9px]
                font-bold
                uppercase
                tracking-[0.16em]
                text-[var(--primary)]
              "
            >
              Quick Create
            </p>

            <h2
              className="
                mt-1
                text-base
                font-bold
                text-[var(--fg)]
              "
            >
              Buat Laporan Baru
            </h2>

            <p
              className="
                mt-0.5
                text-[11px]
                text-[var(--text-soft)]
              "
            >
              Pilih periode laporan yang
              ingin Anda buat.
            </p>

          </div>

        </div>


        <div
          className="
            grid
            gap-4
            md:grid-cols-3
          "
        >

          <ReportCreateCard
            type="HARIAN"
            onClick={() =>
              router.push(
                "/dashboard/employee/report/create-harian",
              )
            }
          />

          <ReportCreateCard
            type="MINGGUAN"
            onClick={() =>
              router.push(
                "/dashboard/employee/report/create-mingguan",
              )
            }
          />

          <ReportCreateCard
            type="BULANAN"
            onClick={() =>
              router.push(
                "/dashboard/employee/report/create-bulanan",
              )
            }
          />

        </div>

      </section>


      {/* ======================================================
          REPORT LIST
      ====================================================== */}

      <section className="space-y-4">

        <div
          className="
            flex
            flex-col
            gap-3
            sm:flex-row
            sm:items-end
            sm:justify-between
          "
        >

          <div>

            <p
              className="
                text-[9px]
                font-bold
                uppercase
                tracking-[0.16em]
                text-[var(--primary)]
              "
            >
              Report Activity
            </p>

            <h2
              className="
                mt-1
                text-base
                font-bold
                text-[var(--fg)]
              "
            >
              Riwayat Laporan
            </h2>

            <p
              className="
                mt-0.5
                text-[11px]
                text-[var(--text-soft)]
              "
            >
              Pantau status dan progress
              seluruh laporan Anda.
            </p>

          </div>


          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="
              inline-flex
              h-9
              items-center
              justify-center
              gap-2
              self-start
              rounded-xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              px-3
              text-[10px]
              font-semibold
              text-[var(--text-soft)]
              transition
              hover:border-[var(--primary)]
              hover:text-[var(--primary)]
              disabled:cursor-not-allowed
              disabled:opacity-50
              sm:self-auto
            "
          >

            <RefreshCw
              size={13}
              className={
                loading
                  ? "animate-spin"
                  : ""
              }
            />

            Refresh

          </button>

        </div>


        {/* ====================================================
            EMPTY
        ==================================================== */}

        {!loading &&
          data.length === 0 && (
            <GlassCard
              className="
                relative
                overflow-hidden
                border-[var(--border-soft)]
                py-14
                text-center
              "
            >

              <div
                className="
                  mx-auto
                  flex
                  h-16
                  w-16
                  items-center
                  justify-center
                  rounded-3xl
                  bg-[var(--brand-primary-soft)]
                  text-[var(--primary)]
                "
              >
                <FileText
                  size={27}
                />
              </div>

              <h3
                className="
                  mt-5
                  text-sm
                  font-bold
                  text-[var(--fg)]
                "
              >
                Belum Ada Laporan
              </h3>

              <p
                className="
                  mx-auto
                  mt-1.5
                  max-w-sm
                  text-xs
                  leading-5
                  text-[var(--text-soft)]
                "
              >
                Mulai buat laporan proyek
                pertama Anda melalui salah
                satu pilihan periode di atas.
              </p>

            </GlassCard>
          )}


        {/* ====================================================
            LOADING
        ==================================================== */}

        {loading && (
          <GlassCard
            className="
              border-[var(--border-soft)]
              py-14
            "
          >

            <div
              className="
                flex
                flex-col
                items-center
                justify-center
                gap-3
              "
            >

              <div
                className="
                  h-8
                  w-8
                  animate-spin
                  rounded-full
                  border-2
                  border-[var(--border-soft)]
                  border-t-[var(--primary)]
                "
              />

              <p
                className="
                  text-xs
                  text-[var(--text-soft)]
                "
              >
                Memuat laporan...
              </p>

            </div>

          </GlassCard>
        )}


        {/* ====================================================
            DATA
        ==================================================== */}

        {!loading &&
          data.length > 0 && (
            <div
              className="
                grid
                gap-3
              "
            >

              {data.map(
                (item) => (
                  <ReportListItem
                    key={item.id}
                    item={item}
                  />
                ),
              )}

            </div>
          )}

      </section>


      {/* ======================================================
          FOOTER INSIGHT
      ====================================================== */}

      <GlassCard
        className="
          relative
          overflow-hidden
          border-[var(--border-soft)]
          p-5
        "
      >

        <div
          className="
            flex
            flex-col
            gap-4
            sm:flex-row
            sm:items-center
            sm:justify-between
          "
        >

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
                rounded-2xl
                bg-[var(--brand-primary-soft)]
                text-[var(--primary)]
              "
            >
              <FileCheck2
                size={18}
              />
            </div>

            <div>

              <p
                className="
                  text-xs
                  font-semibold
                  text-[var(--fg)]
                "
              >
                Status Laporan
              </p>

              <p
                className="
                  mt-0.5
                  text-[10px]
                  text-[var(--text-soft)]
                "
              >
                {summary.approved} disetujui
                {" · "}
                {summary.pending} menunggu
                {" · "}
                {summary.rejected} ditolak
              </p>

            </div>

          </div>


          <div
            className="
              h-2
              min-w-0
              overflow-hidden
              rounded-full
              bg-[var(--surface-soft)]
              sm:w-48
            "
          >

            <div
              className="
                h-full
                rounded-full
                transition-all
              "
              style={{
                width:
                  summary.total > 0
                    ? `${
                        (summary.approved /
                          summary.total) *
                        100
                      }%`
                    : "0%",
                background:
                  "var(--success)",
              }}
            />

          </div>

        </div>

      </GlassCard>

    </div>
  );
}


/* ============================================================
   REPORT CREATE CARD
============================================================ */

function ReportCreateCard({
  type,
  onClick,
}: {
  type:
    | "HARIAN"
    | "MINGGUAN"
    | "BULANAN";

  onClick: () => void;
}) {
  const config =
    REPORT_CONFIG[type];

  const Icon =
    config.icon;

  return (
    <button
      type="button"
      onClick={onClick}
      className="
        group
        relative
        overflow-hidden
        rounded-3xl
        border
        border-[var(--border-soft)]
        bg-[var(--card)]
        p-5
        text-left
        shadow-sm
        transition-all
        duration-300
        hover:-translate-y-1
        hover:shadow-xl
        focus:outline-none
        focus-visible:ring-2
        focus-visible:ring-[var(--primary)]
        focus-visible:ring-offset-2
        focus-visible:ring-offset-[var(--card)]
      "
    >

      {/* GLOW */}

      <div
        className="
          pointer-events-none
          absolute
          -right-10
          -top-10
          h-28
          w-28
          rounded-full
          opacity-0
          blur-3xl
          transition
          duration-500
          group-hover:opacity-20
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
          items-start
          justify-between
          gap-4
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
            bg-[var(--brand-primary-soft)]
            text-[var(--primary)]
            transition
            duration-300
            group-hover:scale-105
          "
        >
          <Icon size={21} />
        </div>


        <div
          className="
            flex
            h-8
            w-8
            items-center
            justify-center
            rounded-xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            text-[var(--text-soft)]
            transition
            group-hover:border-[var(--primary)]
            group-hover:text-[var(--primary)]
          "
        >
          <ArrowUpRight
            size={15}
          />
        </div>

      </div>


      <div className="relative mt-5">

        <p
          className="
            text-[9px]
            font-bold
            uppercase
            tracking-[0.16em]
            text-[var(--primary)]
          "
        >
          Report {type}
        </p>

        <h3
          className="
            mt-1
            text-base
            font-bold
            text-[var(--fg)]
          "
        >
          Laporan {config.label}
        </h3>

        <p
          className="
            mt-1
            text-[11px]
            leading-5
            text-[var(--text-soft)]
          "
        >
          {config.description}
        </p>

      </div>


      <div
        className="
          relative
          mt-5
          flex
          items-center
          gap-1.5
          text-[10px]
          font-semibold
          text-[var(--primary)]
        "
      >
        Buat laporan

        <ChevronRight
          size={13}
          className="
            transition-transform
            group-hover:translate-x-1
          "
        />

      </div>

    </button>
  );
}


/* ============================================================
   REPORT LIST ITEM
============================================================ */

function ReportListItem({
  item,
}: {
  item: ReportItem;
}) {
  const report =
    REPORT_CONFIG[
      item.report_type
    ];

  const status =
    STATUS_CONFIG[
      item.status
    ];

  const ReportIcon =
    report.icon;

  const StatusIcon =
    status.icon;

  const progress =
    Math.max(
      0,
      Math.min(
        100,
        item.actual_progress ??
          0,
      ),
    );

  const deviation =
    item.deviation;

  const deviationColor =
    deviation === undefined
      ? "var(--text-soft)"
      : deviation >= 0
        ? "var(--success)"
        : "var(--danger)";

  return (
    <GlassCard
      className="
        group
        relative
        overflow-hidden
        border-[var(--border-soft)]
        p-0
        transition-all
        duration-300
        hover:border-[var(--primary)]/30
        hover:shadow-lg
      "
    >

      <div
        className="
          flex
          flex-col
          gap-5
          p-5
          lg:flex-row
          lg:items-center
        "
      >

        {/* ==================================================
            ICON
        ================================================== */}

        <div
          className="
            flex
            h-12
            w-12
            shrink-0
            items-center
            justify-center
            rounded-2xl
            bg-[var(--brand-primary-soft)]
            text-[var(--primary)]
          "
        >
          <ReportIcon
            size={20}
          />
        </div>


        {/* ==================================================
            MAIN INFO
        ================================================== */}

        <div
          className="
            min-w-0
            flex-1
          "
        >

          <div
            className="
              flex
              flex-wrap
              items-center
              gap-2
            "
          >

            <h3
              className="
                max-w-full
                truncate
                text-sm
                font-bold
                text-[var(--fg)]
              "
            >
              {item.project_name}
            </h3>

            <span
              className="
                rounded-full
                bg-[var(--brand-primary-soft)]
                px-2
                py-0.5
                text-[9px]
                font-semibold
                text-[var(--primary)]
              "
            >
              {report.label}
            </span>

          </div>


          <p
            className="
              mt-1
              text-[10px]
              text-[var(--text-soft)]
            "
          >
            {getReportPeriod(item)}
          </p>


          {/* PROGRESS */}

          <div className="mt-4">

            <div
              className="
                mb-1.5
                flex
                items-center
                justify-between
                gap-3
              "
            >

              <span
                className="
                  text-[9px]
                  font-medium
                  text-[var(--text-soft)]
                "
              >
                Actual Progress
              </span>

              <span
                className="
                  text-[10px]
                  font-bold
                  text-[var(--fg)]
                "
              >
                {progress}%
              </span>

            </div>

            <div
              className="
                h-1.5
                overflow-hidden
                rounded-full
                bg-[var(--surface-soft)]
              "
            >

              <div
                className="
                  h-full
                  rounded-full
                  transition-all
                "
                style={{
                  width: `${progress}%`,
                  background:
                    "linear-gradient(90deg, var(--primary), var(--accent))",
                }}
              />

            </div>

          </div>

        </div>


        {/* ==================================================
            DEVIATION
        ================================================== */}

        <div
          className="
            min-w-[120px]
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            px-4
            py-3
          "
        >

          <p
            className="
              text-[8px]
              font-bold
              uppercase
              tracking-[0.14em]
              text-[var(--text-soft)]
            "
          >
            Deviasi
          </p>

          <p
            className="
              mt-1
              text-sm
              font-bold
            "
            style={{
              color:
                deviationColor,
            }}
          >
            {deviation ===
            undefined
              ? "-"
              : deviation > 0
                ? `+${deviation}%`
                : `${deviation}%`}
          </p>

        </div>


        {/* ==================================================
            STATUS
        ================================================== */}

        <div
          className="
            flex
            shrink-0
            items-center
            gap-3
          "
        >

          <div
            className="
              flex
              items-center
              gap-2
              rounded-full
              border
              px-3
              py-1.5
            "
            style={{
              borderColor:
                `color-mix(in srgb, ${status.color} 25%, transparent)`,

              background:
                `color-mix(in srgb, ${status.color} 8%, transparent)`,

              color:
                status.color,
            }}
          >

            <StatusIcon
              size={13}
            />

            <span
              className="
                text-[9px]
                font-bold
                uppercase
                tracking-wider
              "
            >
              {status.label}
            </span>

          </div>

        </div>

      </div>

    </GlassCard>
  );
}


/* ============================================================
   REPORT PERIOD
============================================================ */

function getReportPeriod(
  item: ReportItem,
) {
  if (
    item.report_type ===
    "HARIAN"
  ) {
    return (
      item.report_date ||
      "-"
    );
  }

  if (
    item.report_type ===
    "MINGGUAN"
  ) {
    return `${item.week_start || "-"} - ${
      item.week_end || "-"
    }`;
  }

  return `${item.month || "-"} / ${
    item.year || "-"
  }`;
}