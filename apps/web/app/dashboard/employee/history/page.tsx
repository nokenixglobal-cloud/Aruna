//=======================================
// apps\web\app\employee\history\page.tsx
//=======================================

"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ClipboardList,
  Clock,
  CheckCircle2,
  XCircle,
  Activity,
  CalendarDays,
  Search,
  Filter,
  Sparkles,
  ChevronRight,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import StatCard from "@/components/ui/cards/StatCard";

type HistoryStatus =
  | "SUCCESS"
  | "PENDING"
  | "FAILED";

type HistoryItem = {
  id: string;
  title: string;
  date: string;
  status: HistoryStatus;
};


/* =========================================================
   STATUS CONFIG
========================================================= */

const STATUS_CONFIG: Record<
  HistoryStatus,
  {
    label: string;
    icon: typeof CheckCircle2;
    color: string;
    bg: string;
    border: string;
  }
> = {
  SUCCESS: {
    label: "Berhasil",
    icon: CheckCircle2,
    color: "var(--success)",
    bg: "color-mix(in srgb, var(--success) 10%, transparent)",
    border: "color-mix(in srgb, var(--success) 20%, transparent)",
  },

  PENDING: {
    label: "Menunggu",
    icon: Clock,
    color: "var(--warning)",
    bg: "color-mix(in srgb, var(--warning) 10%, transparent)",
    border: "color-mix(in srgb, var(--warning) 20%, transparent)",
  },

  FAILED: {
    label: "Gagal",
    icon: XCircle,
    color: "var(--danger)",
    bg: "color-mix(in srgb, var(--danger) 10%, transparent)",
    border: "color-mix(in srgb, var(--danger) 20%, transparent)",
  },
};


/* =========================================================
   PAGE
========================================================= */

export default function HistoryPage() {
  const router = useRouter();

  const [filter, setFilter] =
    useState<"ALL" | HistoryStatus>("ALL");

  const [search, setSearch] =
    useState("");


  /* =======================================================
     DUMMY DATA
     Siap diganti API
  ======================================================= */

  const history: HistoryItem[] = [
    {
      id: "1",
      title: "Check In",
      date: "12 Feb 2026 - 08:02",
      status: "SUCCESS",
    },

    {
      id: "2",
      title: "Pengajuan Lembur",
      date: "11 Feb 2026",
      status: "PENDING",
    },

    {
      id: "3",
      title: "Cuti Tahunan",
      date: "10 Feb 2026",
      status: "FAILED",
    },
  ];


  /* =======================================================
     SUMMARY
  ======================================================= */

  const total =
    history.length;

  const success =
    history.filter(
      (item) =>
        item.status === "SUCCESS",
    ).length;

  const pending =
    history.filter(
      (item) =>
        item.status === "PENDING",
    ).length;

  const failed =
    history.filter(
      (item) =>
        item.status === "FAILED",
    ).length;


  /* =======================================================
     FILTER
  ======================================================= */

  const filteredHistory =
    useMemo(() => {
      const keyword =
        search
          .trim()
          .toLowerCase();

      return history.filter(
        (item) => {
          const matchStatus =
            filter === "ALL" ||
            item.status === filter;

          const matchSearch =
            !keyword ||
            item.title
              .toLowerCase()
              .includes(keyword) ||
            item.date
              .toLowerCase()
              .includes(keyword);

          return (
            matchStatus &&
            matchSearch
          );
        },
      );
    }, [
      history,
      filter,
      search,
    ]);


  /* =======================================================
     RENDER
  ======================================================= */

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
          className="mt-6"
        />


        {/* =================================================
            PREMIUM HERO
        ================================================= */}

        <div
          className="
            relative
            overflow-hidden
            rounded-[28px]
            border
            border-[var(--border-soft)]
            bg-[var(--card)]
            shadow-sm
          "
        >

          {/* Glow */}

          <div
            className="
              pointer-events-none
              absolute
              -right-20
              -top-24
              h-64
              w-64
              rounded-full
              bg-[var(--brand-primary)]
              opacity-[0.08]
              blur-3xl
            "
          />

          <div
            className="
              pointer-events-none
              absolute
              -bottom-28
              -left-20
              h-60
              w-60
              rounded-full
              bg-[var(--accent)]
              opacity-[0.06]
              blur-3xl
            "
          />


          <div
            className="
              relative
              grid
              gap-6
              p-5
              sm:p-6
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
                  tracking-[0.18em]
                  text-[var(--text-soft)]
                "
              >

                <Sparkles
                  size={12}
                  className="
                    text-[var(--brand-primary)]
                  "
                />

                Activity Center

              </div>


              <h2
                className="
                  text-2xl
                  font-bold
                  tracking-tight
                  text-[var(--fg)]
                  sm:text-3xl
                "
              >
                Semua aktivitas,
                <span
                  className="
                    ml-2
                    text-[var(--brand-primary)]
                  "
                >
                  tercatat.
                </span>
              </h2>


              <p
                className="
                  mt-2
                  max-w-xl
                  text-xs
                  leading-5
                  text-[var(--text-soft)]
                  sm:text-sm
                "
              >
                Lihat riwayat absensi,
                pengajuan, cuti, dan aktivitas
                lainnya dalam satu timeline.
              </p>

            </div>


            {/* ACTIVITY BADGE */}

            <div
              className="
                flex
                items-center
                gap-3
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                px-4
                py-3
              "
            >

              <div
                className="
                  flex
                  h-10
                  w-10
                  items-center
                  justify-center
                  rounded-xl
                  bg-[var(--brand-primary-soft)]
                  text-[var(--brand-primary)]
                "
              >
                <ClipboardList
                  size={18}
                />
              </div>


              <div>

                <p
                  className="
                    text-[9px]
                    font-semibold
                    uppercase
                    tracking-wider
                    text-[var(--text-soft)]
                  "
                >
                  Total Aktivitas
                </p>

                <p
                  className="
                    mt-0.5
                    text-xl
                    font-bold
                    text-[var(--fg)]
                  "
                >
                  {total}
                </p>

              </div>

            </div>

          </div>

        </div>


        {/* =================================================
            SUMMARY
        ================================================= */}

        <div
          className="
            grid
            grid-cols-1
            gap-4
            sm:grid-cols-2
            xl:grid-cols-4
          "
        >

          <StatCard
            title="Total Aktivitas"
            value={total}
            icon={ClipboardList}
            variant="info"
          />

          <StatCard
            title="Berhasil"
            value={success}
            icon={CheckCircle2}
            variant="success"
          />

          <StatCard
            title="Menunggu"
            value={pending}
            icon={Clock}
            variant="warning"
          />

          <StatCard
            title="Gagal"
            value={failed}
            icon={XCircle}
            variant="danger"
          />

        </div>


        {/* =================================================
            FILTER TOOLBAR
        ================================================= */}

        <GlassCard
          className="
            p-4
            sm:p-5
          "
        >

          <div
            className="
              flex
              flex-col
              gap-4
              lg:flex-row
              lg:items-center
              lg:justify-between
            "
          >

            {/* SEARCH */}

            <div
              className="
                relative
                w-full
                lg:max-w-sm
              "
            >

              <Search
                size={15}
                className="
                  pointer-events-none
                  absolute
                  left-3.5
                  top-1/2
                  -translate-y-1/2
                  text-[var(--text-muted)]
                "
              />

              <input
                type="text"
                value={search}
                onChange={(event) =>
                  setSearch(
                    event.target.value,
                  )
                }
                placeholder="Cari aktivitas..."
                className="
                  h-10
                  w-full
                  rounded-xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  pl-10
                  pr-3
                  text-xs
                  text-[var(--fg)]
                  outline-none
                  transition
                  placeholder:text-[var(--text-muted)]
                  focus:border-[var(--brand-primary)]
                  focus:ring-2
                  focus:ring-[var(--brand-primary)]/10
                "
              />

            </div>


            {/* FILTER */}

            <div
              className="
                flex
                items-center
                gap-2
                overflow-x-auto
                pb-1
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
                  bg-[var(--surface-soft)]
                  text-[var(--text-soft)]
                "
              >
                <Filter
                  size={14}
                />
              </div>


              <FilterButton
                active={
                  filter === "ALL"
                }
                onClick={() =>
                  setFilter("ALL")
                }
              >
                Semua
              </FilterButton>


              <FilterButton
                active={
                  filter === "SUCCESS"
                }
                onClick={() =>
                  setFilter(
                    "SUCCESS",
                  )
                }
              >
                Berhasil
              </FilterButton>


              <FilterButton
                active={
                  filter === "PENDING"
                }
                onClick={() =>
                  setFilter(
                    "PENDING",
                  )
                }
              >
                Menunggu
              </FilterButton>


              <FilterButton
                active={
                  filter === "FAILED"
                }
                onClick={() =>
                  setFilter(
                    "FAILED",
                  )
                }
              >
                Gagal
              </FilterButton>

            </div>

          </div>

        </GlassCard>


        {/* =================================================
            ACTIVITY TIMELINE
        ================================================= */}

        <GlassCard
          className="
            overflow-hidden
            p-0
          "
        >

          {/* LIST HEADER */}

          <div
            className="
              flex
              items-center
              justify-between
              border-b
              border-[var(--border-soft)]
              px-5
              py-4
              sm:px-6
            "
          >

            <div>

              <h3
                className="
                  text-sm
                  font-bold
                  text-[var(--fg)]
                "
              >
                Activity Timeline
              </h3>

              <p
                className="
                  mt-0.5
                  text-[10px]
                  text-[var(--text-soft)]
                "
              >
                {filteredHistory.length} aktivitas
                ditemukan
              </p>

            </div>


            <CalendarDays
              size={17}
              className="
                text-[var(--text-muted)]
              "
            />

          </div>


          {/* EMPTY */}

          {filteredHistory.length === 0 && (

            <div
              className="
                px-6
                py-20
                text-center
              "
            >

              <div
                className="
                  mx-auto
                  flex
                  h-14
                  w-14
                  items-center
                  justify-center
                  rounded-2xl
                  bg-[var(--surface-soft)]
                  text-[var(--text-muted)]
                "
              >
                <ClipboardList
                  size={22}
                />
              </div>


              <p
                className="
                  mt-4
                  text-sm
                  font-semibold
                  text-[var(--fg)]
                "
              >
                Tidak ada aktivitas
              </p>


              <p
                className="
                  mx-auto
                  mt-1
                  max-w-xs
                  text-xs
                  leading-5
                  text-[var(--text-soft)]
                "
              >
                Belum ada aktivitas yang sesuai
                dengan filter atau pencarian Anda.
              </p>

            </div>

          )}


          {/* TIMELINE */}

          {filteredHistory.length > 0 && (

            <div
              className="
                px-5
                py-6
                sm:px-7
              "
            >

              <div
                className="
                  relative
                "
              >

                {/* Vertical line */}

                <div
                  className="
                    absolute
                    bottom-5
                    left-[19px]
                    top-5
                    w-px
                    bg-[var(--border-soft)]
                  "
                />


                <div
                  className="
                    space-y-2
                  "
                >

                  {filteredHistory.map(
                    (
                      item,
                      index,
                    ) => (

                      <TimelineItem
                        key={item.id}
                        item={item}
                        isLast={
                          index ===
                          filteredHistory.length -
                            1
                        }
                      />

                    ),
                  )}

                </div>

              </div>

            </div>

          )}

        </GlassCard>


        {/* =================================================
            FOOTER INFO
        ================================================= */}

        <div
          className="
            flex
            items-center
            justify-center
            gap-2
            px-4
            text-center
            text-[10px]
            text-[var(--text-muted)]
          "
        >

          <Activity
            size={12}
          />

          Riwayat aktivitas tersimpan
          secara terstruktur di sistem.

        </div>

      </div>
  );
}


/* =========================================================
   FILTER BUTTON
========================================================= */

function FilterButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        h-9
        shrink-0
        rounded-xl
        px-3.5
        text-[10px]
        font-semibold
        transition-all
        ${
          active
            ? `
              bg-[var(--brand-primary)]
              text-white
              shadow-sm
            `
            : `
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              text-[var(--text-soft)]
              hover:text-[var(--fg)]
            `
        }
      `}
    >
      {children}
    </button>
  );
}


/* =========================================================
   TIMELINE ITEM
========================================================= */

function TimelineItem({
  item,
  isLast,
}: {
  item: HistoryItem;
  isLast: boolean;
}) {
  const config =
    STATUS_CONFIG[
      item.status
    ];

  const StatusIcon =
    config.icon;


  return (
    <div
      className="
        group
        relative
        flex
        gap-4
        rounded-2xl
        p-2
        transition
        hover:bg-[var(--surface-soft)]
      "
    >

      {/* ===================================================
          TIMELINE NODE
      =================================================== */}

      <div
        className="
          relative
          z-10
          flex
          h-10
          w-10
          shrink-0
          items-center
          justify-center
          rounded-2xl
          border
          bg-[var(--card)]
          shadow-sm
        "
        style={{
          borderColor:
            config.border,
        }}
      >

        <div
          className="
            flex
            h-7
            w-7
            items-center
            justify-center
            rounded-xl
          "
          style={{
            background:
              config.bg,
            color:
              config.color,
          }}
        >

          <StatusIcon
            size={14}
          />

        </div>

      </div>


      {/* ===================================================
          CONTENT
      =================================================== */}

      <div
        className={`
          min-w-0
          flex-1
          ${
            !isLast
              ? "pb-5"
              : ""
          }
        `}
      >

        <div
          className="
            flex
            flex-col
            gap-2
            sm:flex-row
            sm:items-start
            sm:justify-between
          "
        >

          <div
            className="
              min-w-0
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

              <h4
                className="
                  text-sm
                  font-bold
                  text-[var(--fg)]
                "
              >
                {item.title}
              </h4>


              <span
                className="
                  rounded-full
                  px-2
                  py-0.5
                  text-[8px]
                  font-bold
                  uppercase
                  tracking-wider
                "
                style={{
                  color:
                    config.color,
                  background:
                    config.bg,
                }}
              >
                {config.label}
              </span>

            </div>


            <div
              className="
                mt-1.5
                flex
                items-center
                gap-1.5
                text-[10px]
                text-[var(--text-soft)]
              "
            >

              <Clock
                size={11}
              />

              {item.date}

            </div>

          </div>


          {/* ARROW */}

          <div
            className="
              hidden
              h-8
              w-8
              shrink-0
              items-center
              justify-center
              rounded-xl
              border
              border-[var(--border-soft)]
              bg-[var(--card)]
              text-[var(--text-muted)]
              transition
              group-hover:text-[var(--brand-primary)]
              sm:flex
            "
          >

            <ChevronRight
              size={14}
            />

          </div>

        </div>

      </div>

    </div>
  );
}