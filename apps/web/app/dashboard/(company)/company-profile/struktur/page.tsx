//===================================================================
// apps\web\app\dashboard\(company)\company-profile\struktur\page.tsx
//===================================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";

import {
  Building2,
  Layers,
  Users,
  ChevronDown,
  ChevronRight,
  BriefcaseBusiness,
  Crown,
  Phone,
  UserRound,
  Network,
  Sparkles,
} from "lucide-react";

/* ================= TYPES ================= */

type Posisi = {
  id: string;
  jabatan: {
    name: string;
    level: number;
  };
  unit_usaha?: string | null;
  nama_karyawan?: string;
  no_hp?: string;
};

/* ================= PAGE ================= */

export default function StrukturOrganisasiProfilePage() {
  const [posisi, setPosisi] = useState<Posisi[]>([]);
  const [company, setCompany] = useState<any>(null);

  const [openUnit, setOpenUnit] =
    useState<Record<string, boolean>>({});

  /* ============================================================
     LOAD DATA
  ============================================================ */

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    try {
      const [pRes, cRes] = await Promise.all([
        axios.get("/company-hrd/struktur-posisi"),
        axios.get("/core/company/me"),
      ]);

      setPosisi(
        pRes.data?.data ||
          pRes.data ||
          [],
      );

      setCompany(
        cRes.data?.data ||
          cRes.data ||
          null,
      );
    } catch (error) {
      console.error(error);
    }
  };

  /* ============================================================
     GROUP
  ============================================================ */

  const grouped = useMemo(() => {
    return posisi.reduce(
      (
        acc: Record<string, Posisi[]>,
        item,
      ) => {
        const unit =
          item.unit_usaha ||
          "PUSAT";

        if (!acc[unit]) {
          acc[unit] = [];
        }

        acc[unit].push(item);

        return acc;
      },
      {},
    );
  }, [posisi]);

  /* ============================================================
     SUMMARY
  ============================================================ */

  const totalUnits =
    Object.keys(grouped).length;

  const assignedPeople =
    posisi.filter(
      (item) =>
        Boolean(
          item.nama_karyawan?.trim(),
        ),
    ).length;

  const vacantPositions =
    posisi.length -
    assignedPeople;

  const highestLevel =
    posisi.length > 0
      ? Math.min(
          ...posisi.map(
            (item) =>
              item.jabatan?.level ??
              999,
          ),
        )
      : null;

  const companyName =
    company?.company_name ||
    company?.name ||
    "Perusahaan";

  return (
    <div
      className="
        space-y-6
        px-2
        pb-24
        text-[var(--fg)]
      "
    >
        {/* =====================================================
            HEADER
        ===================================================== */}

        <PageHeader
          title="Struktur Organisasi"
          subtitle="Hierarki organisasi, posisi, dan personel perusahaan"
          icon={<Network size={22} />}
          gradient
          className="mt-6"
        />

        {/* =====================================================
            EXECUTIVE HERO
        ===================================================== */}

        <GlassCard
          className="
            relative
            overflow-hidden
            p-0
          "
        >
          {/* Ambient background */}

          <div
            className="
              pointer-events-none
              absolute
              -right-24
              -top-28
              h-72
              w-72
              rounded-full
              bg-[var(--primary)]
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
              h-64
              w-64
              rounded-full
              bg-[var(--secondary)]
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
              sm:p-7
              lg:grid-cols-[1fr_auto]
              lg:items-center
            "
          >
            {/* COMPANY */}

            <div className="min-w-0">
              <div
                className="
                  mb-4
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
                  size={11}
                  className="text-[var(--primary)]"
                />

                Organization Overview
              </div>

              <div
                className="
                  flex
                  items-start
                  gap-4
                "
              >
                <div
                  className="
                    hidden
                    h-14
                    w-14
                    shrink-0
                    items-center
                    justify-center
                    rounded-2xl
                    border
                    border-[var(--border-soft)]
                    bg-[var(--brand-primary-soft)]
                    text-[var(--primary)]
                    shadow-sm
                    sm:flex
                  "
                >
                  <Building2 size={25} />
                </div>

                <div className="min-w-0">
                  <p
                    className="
                      text-[10px]
                      font-semibold
                      uppercase
                      tracking-[0.16em]
                      text-[var(--text-soft)]
                    "
                  >
                    Company Structure
                  </p>

                  <h2
                    className="
                      mt-1
                      truncate
                      text-2xl
                      font-bold
                      tracking-tight
                      text-[var(--fg)]
                      sm:text-3xl
                    "
                  >
                    {companyName}
                  </h2>

                  <p
                    className="
                      mt-2
                      max-w-2xl
                      text-xs
                      leading-5
                      text-[var(--text-soft)]
                      sm:text-sm
                    "
                  >
                    Gambaran ringkas mengenai
                    struktur organisasi, distribusi
                    posisi, serta personel di setiap
                    unit perusahaan.
                  </p>
                </div>
              </div>
            </div>

            {/* STRUCTURE BADGE */}

            <div
              className="
                rounded-3xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                p-4
                lg:min-w-[220px]
              "
            >
              <div
                className="
                  flex
                  items-center
                  justify-between
                "
              >
                <span
                  className="
                    text-[9px]
                    font-bold
                    uppercase
                    tracking-[0.15em]
                    text-[var(--text-soft)]
                  "
                >
                  Organization Status
                </span>

                <Network
                  size={15}
                  className="text-[var(--primary)]"
                />
              </div>

              <div
                className="
                  mt-4
                  flex
                  items-center
                  gap-2
                "
              >
                <span
                  className="
                    h-2
                    w-2
                    rounded-full
                    bg-[var(--success)]
                    shadow-[0_0_10px_var(--success)]
                  "
                />

                <span
                  className="
                    text-sm
                    font-bold
                    text-[var(--fg)]
                  "
                >
                  Struktur Tersedia
                </span>
              </div>

              <p
                className="
                  mt-2
                  text-[10px]
                  leading-4
                  text-[var(--text-soft)]
                "
              >
                Data organisasi dikelompokkan
                berdasarkan unit usaha.
              </p>
            </div>
          </div>
        </GlassCard>

        {/* =====================================================
            KPI SUMMARY
        ===================================================== */}

        <div
          className="
            grid
            grid-cols-1
            gap-4
            sm:grid-cols-2
            lg:grid-cols-4
          "
        >
          <SummaryCard
            icon={Layers}
            label="Total Posisi"
            value={String(posisi.length)}
          />

          <SummaryCard
            icon={Users}
            label="Personel"
            value={String(assignedPeople)}
          />

          <SummaryCard
            icon={Building2}
            label="Unit"
            value={String(totalUnits)}
          />

          <SummaryCard
            icon={BriefcaseBusiness}
            label="Posisi Kosong"
            value={String(vacantPositions)}
          />
        </div>

        {/* =====================================================
            ORGANIZATION HEADER
        ===================================================== */}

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
            <div
              className="
                flex
                items-center
                gap-2
              "
            >
              <Network
                size={17}
                className="text-[var(--primary)]"
              />

              <h2
                className="
                  text-base
                  font-bold
                  text-[var(--fg)]
                "
              >
                Organization Hierarchy
              </h2>
            </div>

            <p
              className="
                mt-1
                text-[10px]
                text-[var(--text-soft)]
              "
            >
              Pilih unit untuk melihat posisi
              dan personel yang berada di dalamnya.
            </p>
          </div>

          <div
            className="
              flex
              items-center
              gap-2
            "
          >
            <span
              className="
                rounded-full
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                px-3
                py-1.5
                text-[9px]
                font-semibold
                text-[var(--text-soft)]
              "
            >
              {totalUnits} Unit
            </span>

            <span
              className="
                rounded-full
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                px-3
                py-1.5
                text-[9px]
                font-semibold
                text-[var(--text-soft)]
              "
            >
              {posisi.length} Posisi
            </span>
          </div>
        </div>

        {/* =====================================================
            ORGANIZATION UNITS
        ===================================================== */}

        <div className="space-y-4">
          {Object.entries(grouped).map(
            ([unit, items]) => {
              const isOpen =
                Boolean(
                  openUnit[unit],
                );

              const displayUnit =
                unit === "PUSAT"
                  ? company?.company_name ||
                    "Pusat"
                  : unit;

              const occupied =
                items.filter(
                  (item) =>
                    Boolean(
                      item.nama_karyawan?.trim(),
                    ),
                ).length;

              const vacant =
                items.length -
                occupied;

              return (
                <GlassCard
                  key={unit}
                  className="
                    group
                    overflow-hidden
                    p-0
                    transition-all
                    duration-300
                  "
                >
                  {/* =================================================
                      UNIT HEADER
                  ================================================= */}

                  <button
                    type="button"
                    onClick={() =>
                      setOpenUnit(
                        (previous) => ({
                          ...previous,
                          [unit]:
                            !previous[unit],
                        }),
                      )
                    }
                    aria-expanded={isOpen}
                    className="
                      relative
                      flex
                      w-full
                      items-center
                      justify-between
                      gap-4
                      p-4
                      text-left
                      transition-colors
                      hover:bg-[var(--surface-soft)]
                      focus:outline-none
                      focus-visible:ring-2
                      focus-visible:ring-[var(--primary)]
                      focus-visible:ring-inset
                      sm:p-5
                    "
                  >
                    {/* LEFT */}

                    <div
                      className="
                        flex
                        min-w-0
                        items-center
                        gap-3
                      "
                    >
                      <div
                        className="
                          flex
                          h-11
                          w-11
                          shrink-0
                          items-center
                          justify-center
                          rounded-2xl
                          border
                          border-[var(--border-soft)]
                          bg-[var(--brand-primary-soft)]
                          text-[var(--primary)]
                          transition-all
                          duration-300
                          group-hover:border-[var(--primary)]/30
                        "
                      >
                        {isOpen ? (
                          <ChevronDown
                            size={18}
                          />
                        ) : (
                          <ChevronRight
                            size={18}
                          />
                        )}
                      </div>

                      <div className="min-w-0">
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
                              truncate
                              text-sm
                              font-bold
                              text-[var(--fg)]
                              sm:text-base
                            "
                          >
                            {displayUnit}
                          </h3>

                          {unit ===
                            "PUSAT" && (
                            <span
                              className="
                                rounded-full
                                bg-[var(--brand-primary-soft)]
                                px-2
                                py-0.5
                                text-[8px]
                                font-bold
                                uppercase
                                tracking-wider
                                text-[var(--primary)]
                              "
                            >
                              Head Office
                            </span>
                          )}
                        </div>

                        <p
                          className="
                            mt-0.5
                            text-[10px]
                            text-[var(--text-soft)]
                          "
                        >
                          Struktur unit organisasi
                        </p>
                      </div>
                    </div>

                    {/* RIGHT */}

                    <div
                      className="
                        flex
                        shrink-0
                        items-center
                        gap-2
                      "
                    >
                      <div
                        className="
                          hidden
                          items-center
                          gap-1.5
                          rounded-full
                          border
                          border-[var(--border-soft)]
                          bg-[var(--surface-soft)]
                          px-3
                          py-1.5
                          sm:flex
                        "
                      >
                        <Users
                          size={11}
                          className="text-[var(--text-soft)]"
                        />

                        <span
                          className="
                            text-[9px]
                            font-semibold
                            text-[var(--text-soft)]
                          "
                        >
                          {occupied} terisi
                        </span>
                      </div>

                      <span
                        className="
                          rounded-full
                          border
                          border-[var(--border-soft)]
                          bg-[var(--surface-soft)]
                          px-3
                          py-1.5
                          text-[9px]
                          font-bold
                          text-[var(--fg)]
                        "
                      >
                        {items.length} posisi
                      </span>
                    </div>
                  </button>

                  {/* =================================================
                      CONTENT
                  ================================================= */}

                  {isOpen && (
                    <div
                      className="
                        border-t
                        border-[var(--border-soft)]
                        bg-[var(--surface-soft)]
                        p-3
                        sm:p-4
                      "
                    >
                      {/* UNIT SUMMARY */}

                      <div
                        className="
                          mb-3
                          grid
                          grid-cols-2
                          gap-2
                          sm:grid-cols-3
                        "
                      >
                        <div
                          className="
                            rounded-2xl
                            border
                            border-[var(--border-soft)]
                            bg-[var(--card)]
                            p-3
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
                            Posisi
                          </p>

                          <p
                            className="
                              mt-1
                              text-lg
                              font-bold
                              text-[var(--fg)]
                            "
                          >
                            {items.length}
                          </p>
                        </div>

                        <div
                          className="
                            rounded-2xl
                            border
                            border-[var(--border-soft)]
                            bg-[var(--card)]
                            p-3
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
                            Personel
                          </p>

                          <p
                            className="
                              mt-1
                              text-lg
                              font-bold
                              text-[var(--success)]
                            "
                          >
                            {occupied}
                          </p>
                        </div>

                        <div
                          className="
                            col-span-2
                            rounded-2xl
                            border
                            border-[var(--border-soft)]
                            bg-[var(--card)]
                            p-3
                            sm:col-span-1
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
                            Vacancy
                          </p>

                          <p
                            className={`
                              mt-1
                              text-lg
                              font-bold
                              ${
                                vacant > 0
                                  ? "text-[var(--warning)]"
                                  : "text-[var(--success)]"
                              }
                            `}
                          >
                            {vacant}
                          </p>
                        </div>
                      </div>

                      {/* POSITION LIST */}

                      <div
                        className="
                          overflow-hidden
                          rounded-2xl
                          border
                          border-[var(--border-soft)]
                          bg-[var(--card)]
                        "
                      >
                        {items.map(
                          (
                            position,
                            index,
                          ) => {
                            const hasPerson =
                              Boolean(
                                position.nama_karyawan?.trim(),
                              );

                            const isTopLevel =
                              position.jabatan
                                ?.level <=
                              2;

                            return (
                              <div
                                key={
                                  position.id
                                }
                                className="
                                  group/position
                                  relative
                                  border-b
                                  border-[var(--border-soft)]
                                  p-4
                                  last:border-b-0
                                  transition-all
                                  duration-200
                                  hover:bg-[var(--surface-soft)]
                                  sm:p-5
                                "
                              >
                                {/* ACTIVE ACCENT */}

                                <div
                                  className="
                                    absolute
                                    bottom-3
                                    left-0
                                    top-3
                                    w-0.5
                                    rounded-r-full
                                    bg-[var(--primary)]
                                    opacity-0
                                    transition-opacity
                                    group-hover/position:opacity-100
                                  "
                                />

                                <div
                                  className="
                                    grid
                                    gap-5
                                    lg:grid-cols-[minmax(0,1.4fr)_minmax(140px,.6fr)_minmax(180px,.8fr)]
                                    lg:items-center
                                  "
                                >
                                  {/* POSITION */}

                                  <div
                                    className="
                                      flex
                                      min-w-0
                                      items-start
                                      gap-3
                                    "
                                  >
                                    <div
                                      className={`
                                        flex
                                        h-10
                                        w-10
                                        shrink-0
                                        items-center
                                        justify-center
                                        rounded-xl
                                        border
                                        border-[var(--border-soft)]
                                        ${
                                          isTopLevel
                                            ? "bg-[var(--brand-primary-soft)] text-[var(--primary)]"
                                            : "bg-[var(--surface-soft)] text-[var(--text-soft)]"
                                        }
                                      `}
                                    >
                                      {isTopLevel ? (
                                        <Crown
                                          size={17}
                                        />
                                      ) : (
                                        <BriefcaseBusiness
                                          size={17}
                                        />
                                      )}
                                    </div>

                                    <div className="min-w-0">
                                      <div
                                        className="
                                          flex
                                          flex-wrap
                                          items-center
                                          gap-2
                                        "
                                      >
                                        <span
                                          className="
                                            text-[9px]
                                            font-bold
                                            text-[var(--text-soft)]
                                          "
                                        >
                                          {String(
                                            index +
                                              1,
                                          ).padStart(
                                            2,
                                            "0",
                                          )}
                                        </span>

                                        <p
                                          className="
                                            text-sm
                                            font-bold
                                            text-[var(--fg)]
                                          "
                                        >
                                          {
                                            position
                                              .jabatan
                                              ?.name
                                          }
                                        </p>

                                        {isTopLevel && (
                                          <span
                                            className="
                                              rounded-full
                                              bg-[var(--brand-primary-soft)]
                                              px-2
                                              py-0.5
                                              text-[8px]
                                              font-bold
                                              text-[var(--primary)]
                                            "
                                          >
                                            Leadership
                                          </span>
                                        )}
                                      </div>

                                      <div
                                        className="
                                          mt-1.5
                                          flex
                                          items-center
                                          gap-2
                                        "
                                      >
                                        <UserRound
                                          size={11}
                                          className="text-[var(--text-soft)]"
                                        />

                                        <span
                                          className="
                                            truncate
                                            text-[11px]
                                            font-medium
                                            text-[var(--text-soft)]
                                          "
                                        >
                                          {hasPerson
                                            ? position.nama_karyawan
                                            : "Posisi belum terisi"}
                                        </span>
                                      </div>
                                    </div>
                                  </div>

                                  {/* LEVEL */}

                                  <div>
                                    <p
                                      className="
                                        text-[8px]
                                        font-bold
                                        uppercase
                                        tracking-[0.15em]
                                        text-[var(--text-soft)]
                                      "
                                    >
                                      Organizational Level
                                    </p>

                                    <div
                                      className="
                                        mt-2
                                        flex
                                        items-center
                                        gap-2
                                      "
                                    >
                                      <span
                                        className="
                                          rounded-lg
                                          border
                                          border-[var(--border-soft)]
                                          bg-[var(--surface-soft)]
                                          px-2.5
                                          py-1.5
                                          text-[10px]
                                          font-bold
                                          text-[var(--fg)]
                                        "
                                      >
                                        Level{" "}
                                        {
                                          position
                                            .jabatan
                                            ?.level
                                        }
                                      </span>

                                      <span
                                        className={`
                                          h-2
                                          w-2
                                          rounded-full
                                          ${
                                            hasPerson
                                              ? "bg-[var(--success)]"
                                              : "bg-[var(--warning)]"
                                          }
                                        `}
                                      />
                                    </div>
                                  </div>

                                  {/* PHONE */}

                                  <div
                                    className="
                                      lg:text-right
                                    "
                                  >
                                    <p
                                      className="
                                        text-[8px]
                                        font-bold
                                        uppercase
                                        tracking-[0.15em]
                                        text-[var(--text-soft)]
                                      "
                                    >
                                      Contact
                                    </p>

                                    <div
                                      className="
                                        mt-2
                                        flex
                                        items-center
                                        gap-2
                                        lg:justify-end
                                      "
                                    >
                                      <Phone
                                        size={12}
                                        className="text-[var(--text-soft)]"
                                      />

                                      <span
                                        className="
                                          text-xs
                                          font-semibold
                                          text-[var(--fg)]
                                        "
                                      >
                                        {position.no_hp ||
                                          "Belum tersedia"}
                                      </span>
                                    </div>
                                  </div>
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
            },
          )}

          {/* =====================================================
              EMPTY STATE
          ===================================================== */}

          {posisi.length === 0 && (
            <GlassCard
              className="
                relative
                overflow-hidden
                p-8
                sm:p-12
              "
            >
              <div
                className="
                  pointer-events-none
                  absolute
                  left-1/2
                  top-1/2
                  h-40
                  w-40
                  -translate-x-1/2
                  -translate-y-1/2
                  rounded-full
                  bg-[var(--primary)]
                  opacity-[0.05]
                  blur-3xl
                "
              />

              <div
                className="
                  relative
                  flex
                  flex-col
                  items-center
                  justify-center
                  text-center
                "
              >
                <div
                  className="
                    flex
                    h-14
                    w-14
                    items-center
                    justify-center
                    rounded-2xl
                    border
                    border-[var(--border-soft)]
                    bg-[var(--brand-primary-soft)]
                    text-[var(--primary)]
                  "
                >
                  <Building2 size={23} />
                </div>

                <h3
                  className="
                    mt-5
                    text-sm
                    font-bold
                    text-[var(--fg)]
                  "
                >
                  Belum Ada Struktur Organisasi
                </h3>

                <p
                  className="
                    mt-2
                    max-w-md
                    text-xs
                    leading-5
                    text-[var(--text-soft)]
                  "
                >
                  Data posisi dan personel belum
                  tersedia untuk ditampilkan.
                  Setelah struktur organisasi
                  dikonfigurasi, informasi akan
                  muncul di halaman ini.
                </p>
              </div>
            </GlassCard>
          )}
        </div>

        {/* =====================================================
            FOOTER INSIGHT
        ===================================================== */}

        {posisi.length > 0 && (
          <GlassCard
            className="
              relative
              overflow-hidden
              p-5
              sm:p-6
            "
          >
            <div
              className="
                flex
                flex-col
                gap-5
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
                    items-center
                    justify-center
                    rounded-xl
                    bg-[var(--brand-primary-soft)]
                    text-[var(--primary)]
                  "
                >
                  <Layers size={18} />
                </div>

                <div>
                  <h3
                    className="
                      text-sm
                      font-bold
                      text-[var(--fg)]
                    "
                  >
                    Organization Snapshot
                  </h3>

                  <p
                    className="
                      mt-0.5
                      text-[10px]
                      text-[var(--text-soft)]
                    "
                  >
                    Ringkasan kondisi struktur
                    organisasi saat ini.
                  </p>
                </div>
              </div>

              <div
                className="
                  grid
                  grid-cols-3
                  gap-5
                "
              >
                <div>
                  <p
                    className="
                      text-[8px]
                      font-bold
                      uppercase
                      tracking-[0.14em]
                      text-[var(--text-soft)]
                    "
                  >
                    Posisi
                  </p>

                  <p
                    className="
                      mt-1
                      text-xl
                      font-bold
                      text-[var(--fg)]
                    "
                  >
                    {posisi.length}
                  </p>
                </div>

                <div>
                  <p
                    className="
                      text-[8px]
                      font-bold
                      uppercase
                      tracking-[0.14em]
                      text-[var(--text-soft)]
                    "
                  >
                    Terisi
                  </p>

                  <p
                    className="
                      mt-1
                      text-xl
                      font-bold
                      text-[var(--success)]
                    "
                  >
                    {assignedPeople}
                  </p>
                </div>

                <div>
                  <p
                    className="
                      text-[8px]
                      font-bold
                      uppercase
                      tracking-[0.14em]
                      text-[var(--text-soft)]
                    "
                  >
                    Level Tertinggi
                  </p>

                  <p
                    className="
                      mt-1
                      text-xl
                      font-bold
                      text-[var(--primary)]
                    "
                  >
                    {highestLevel ??
                      "-"}
                  </p>
                </div>
              </div>
            </div>
          </GlassCard>
        )}
      </div>
  );
}