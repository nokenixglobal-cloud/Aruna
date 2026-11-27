//=========================================================
// apps\web\app\dashboard\(company)\company-profile\page.tsx
//=========================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";

import {
  Building2,
  Layers3,
  Boxes,
  Users,
  ChevronRight,
  MapPin,
  ShieldCheck,
  Activity,
  Landmark,
  BriefcaseBusiness,
  ArrowUpRight,
  Sparkles,
  CircleCheck,
  Network,
} from "lucide-react";

import { useTheme } from "@/components/ui/theme/ThemeProvider";

export default function CompanyProfileDashboard() {
  const { palette } = useTheme();

  const [company, setCompany] =
    useState<any>(null);

  const [units, setUnits] =
    useState<any[]>([]);

  const [assets, setAssets] =
    useState<any[]>([]);

  const [posisi, setPosisi] =
    useState<any[]>([]);

  const [loading, setLoading] =
    useState(true);

  /* =====================================================
     LOAD
  ===================================================== */

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    try {
      setLoading(true);

      const [
        cRes,
        aRes,
        pRes,
      ] = await Promise.all([
        axios.get("/core/company/me"),
        axios.get("/assets/company-assets"),
        axios.get("/company-hrd/struktur-posisi"),
      ]);

      const cData =
        cRes.data?.data ||
        cRes.data ||
        null;

      const aData =
        aRes.data?.data ||
        aRes.data ||
        [];

      const pData =
        pRes.data?.data ||
        pRes.data ||
        [];

      setCompany(cData);
      setUnits(cData?.units || []);
      setAssets(aData);
      setPosisi(pData);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  /* =====================================================
     CALCULATIONS
  ===================================================== */

  const totalAset = useMemo(
    () =>
      assets.reduce(
        (sum, asset) =>
          sum +
          Number(
            asset.nilai_perolehan || 0,
          ),
        0,
      ),
    [assets],
  );

  const activeUnits =
    units.filter(
      (unit) => unit.is_active,
    ).length;

  const activeAssets =
    assets.length;

  const activePositions =
    posisi.length;

  /* =====================================================
     CURRENCY
  ===================================================== */

  const formatCurrency = (
    value: number,
  ) => {
    return `Rp ${value.toLocaleString(
      "id-ID",
    )}`;
  };

  /* =====================================================
     RENDER
  ===================================================== */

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
            EXECUTIVE HERO
        ================================================= */}

        <GlassCard
          className="
            relative
            overflow-hidden
            p-0
          "
        >
          {/* Primary glow */}

          <div
            className="
              pointer-events-none
              absolute
              -right-24
              -top-28
              h-80
              w-80
              rounded-full
              opacity-20
              blur-3xl
            "
            style={{
              background:
                palette.primary,
            }}
          />

          {/* Secondary glow */}

          <div
            className="
              pointer-events-none
              absolute
              -bottom-28
              -left-20
              h-64
              w-64
              rounded-full
              opacity-10
              blur-3xl
            "
            style={{
              background:
                palette.secondary,
            }}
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

            {/* COMPANY IDENTITY */}

            <div
              className="
                flex
                min-w-0
                items-start
                gap-4
              "
            >

              <div
                className="
                  flex
                  h-16
                  w-16
                  shrink-0
                  items-center
                  justify-center
                  rounded-3xl
                  text-white
                  shadow-xl
                  sm:h-20
                  sm:w-20
                "
                style={{
                  background:
                    `linear-gradient(
                      135deg,
                      ${palette.primary},
                      ${palette.secondary}
                    )`,
                }}
              >
                <Building2
                  size={30}
                />
              </div>

              <div
                className="
                  min-w-0
                  pt-1
                "
              >

                <div
                  className="
                    mb-2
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
                    style={{
                      color:
                        palette.primary,
                    }}
                  />

                  Company Intelligence
                </div>

                <h2
                  className="
                    truncate
                    text-2xl
                    font-bold
                    tracking-tight
                    text-[var(--fg)]
                    sm:text-3xl
                  "
                >
                  {loading
                    ? "Memuat perusahaan..."
                    : company?.company_name ||
                      "Perusahaan"}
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
                  {company?.company_type ||
                    "Profil dan informasi perusahaan"}
                </p>

              </div>
            </div>

            {/* STATUS */}

            <div
              className="
                min-w-[220px]
                rounded-3xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                p-4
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
                    tracking-[0.16em]
                    text-[var(--text-soft)]
                  "
                >
                  Company Status
                </span>

                <ShieldCheck
                  size={16}
                  style={{
                    color:
                      palette.primary,
                  }}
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
                    shadow-[0_0_12px_var(--success)]
                  "
                />

                <span
                  className="
                    text-sm
                    font-bold
                    text-[var(--fg)]
                  "
                >
                  Operational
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
                Struktur perusahaan,
                unit usaha, dan aset
                terhubung dengan sistem.
              </p>

            </div>
          </div>
        </GlassCard>

        {/* =================================================
            EXECUTIVE METRICS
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

          <SummaryCard
            icon={Building2}
            label="Perusahaan"
            value={
              company?.company_name ||
              "-"
            }
          />

          <SummaryCard
            icon={Layers3}
            label="Unit Usaha"
            value={String(
              units.length,
            )}
          />

          <SummaryCard
            icon={Boxes}
            label="Total Aset"
            value={formatCurrency(
              totalAset,
            )}
          />

          <SummaryCard
            icon={Users}
            label="Struktur Organisasi"
            value={String(
              posisi.length,
            )}
          />

        </div>

        {/* =================================================
            INTELLIGENCE STRIP
        ================================================= */}

        <div
          className="
            grid
            grid-cols-1
            gap-3
            sm:grid-cols-3
          "
        >

          <MetricStrip
            icon={Activity}
            label="Unit Aktif"
            value={`${activeUnits}/${units.length}`}
            accent="primary"
            palette={palette}
          />

          <MetricStrip
            icon={Landmark}
            label="Aset Terdaftar"
            value={String(
              activeAssets,
            )}
            accent="success"
            palette={palette}
          />

          <MetricStrip
            icon={Network}
            label="Posisi Organisasi"
            value={String(
              activePositions,
            )}
            accent="secondary"
            palette={palette}
          />

        </div>

        {/* =================================================
            MAIN GRID
        ================================================= */}

        <div
          className="
            grid
            gap-5
            lg:grid-cols-2
          "
        >

          {/* =================================================
              UNIT USAHA
          ================================================= */}

          <ExecutiveCard
            icon={Layers3}
            title="Unit Usaha"
            subtitle="Struktur operasional perusahaan"
            count={units.length}
            palette={palette}
          >

            <div
              className="
                divide-y
                divide-[var(--border-soft)]
              "
            >

              {units
                .slice(0, 5)
                .map(
                  (
                    unit: any,
                    index: number,
                  ) => (

                    <div
                      key={
                        unit.unit_uuid
                      }
                      className="
                        group
                        flex
                        items-center
                        justify-between
                        gap-4
                        py-3
                        first:pt-0
                        last:pb-0
                      "
                    >

                      <div
                        className="
                          flex
                          min-w-0
                          items-center
                          gap-3
                        "
                      >

                        <span
                          className="
                            flex
                            h-8
                            w-8
                            shrink-0
                            items-center
                            justify-center
                            rounded-xl
                            bg-[var(--surface-soft)]
                            text-[10px]
                            font-bold
                            text-[var(--text-soft)]
                          "
                        >
                          {String(
                            index + 1,
                          ).padStart(
                            2,
                            "0",
                          )}
                        </span>

                        <div className="min-w-0">

                          <p
                            className="
                              truncate
                              text-sm
                              font-semibold
                              text-[var(--fg)]
                            "
                          >
                            {
                              unit.unit_name
                            }
                          </p>

                          <p
                            className="
                              mt-0.5
                              text-[9px]
                              text-[var(--text-soft)]
                            "
                          >
                            Business Unit
                          </p>

                        </div>
                      </div>

                      <div
                        className="
                          flex
                          shrink-0
                          items-center
                          gap-2
                        "
                      >

                        <span
                          className={`
                            rounded-full
                            px-2.5
                            py-1
                            text-[9px]
                            font-semibold
                            ${
                              unit.is_active
                                ? "bg-[var(--success)]/10 text-[var(--success)]"
                                : "bg-[var(--text-soft)]/10 text-[var(--text-soft)]"
                            }
                          `}
                        >
                          {unit.is_active
                            ? "Aktif"
                            : "Nonaktif"}
                        </span>

                        <ChevronRight
                          size={14}
                          className="
                            text-[var(--text-muted)]
                            transition-transform
                            group-hover:translate-x-0.5
                          "
                        />

                      </div>

                    </div>
                  ),
                )}

              {units.length === 0 && (
                <EmptyState
                  icon={Layers3}
                  text="Belum ada unit usaha"
                />
              )}

            </div>
          </ExecutiveCard>

          {/* =================================================
              ASSETS
          ================================================= */}

          <ExecutiveCard
            icon={Boxes}
            title="Aset & Fasilitas"
            subtitle="Ringkasan aset perusahaan"
            count={assets.length}
            palette={palette}
          >

            <div
              className="
                divide-y
                divide-[var(--border-soft)]
              "
            >

              {assets
                .slice(0, 5)
                .map(
                  (
                    asset: any,
                    index: number,
                  ) => (

                    <div
                      key={asset.id}
                      className="
                        flex
                        items-center
                        justify-between
                        gap-4
                        py-3
                        first:pt-0
                        last:pb-0
                      "
                    >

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
                            h-8
                            w-8
                            shrink-0
                            items-center
                            justify-center
                            rounded-xl
                            bg-[var(--brand-primary-soft)]
                          "
                          style={{
                            color:
                              palette.primary,
                          }}
                        >
                          <Boxes
                            size={14}
                          />
                        </div>

                        <div
                          className="
                            min-w-0
                          "
                        >
                          <p
                            className="
                              truncate
                              text-sm
                              font-semibold
                              text-[var(--fg)]
                            "
                          >
                            {index + 1}.{" "}
                            {
                              asset.nama_aset
                            }
                          </p>

                          <p
                            className="
                              mt-0.5
                              text-[9px]
                              text-[var(--text-soft)]
                            "
                          >
                            Company Asset
                          </p>
                        </div>

                      </div>

                      <span
                        className="
                          shrink-0
                          text-xs
                          font-bold
                          text-[var(--fg)]
                        "
                      >
                        {formatCurrency(
                          Number(
                            asset.nilai_perolehan ||
                              0,
                          ),
                        )}
                      </span>

                    </div>
                  ),
                )}

              {assets.length === 0 && (
                <EmptyState
                  icon={Boxes}
                  text="Belum ada aset"
                />
              )}

            </div>
          </ExecutiveCard>

          {/* =================================================
              ORGANIZATION
          ================================================= */}

          <ExecutiveCard
            icon={Network}
            title="Struktur Organisasi"
            subtitle="Posisi dan level organisasi"
            count={posisi.length}
            palette={palette}
          >

            <div
              className="
                divide-y
                divide-[var(--border-soft)]
              "
            >

              {posisi
                .slice(0, 5)
                .map(
                  (
                    position: any,
                    index: number,
                  ) => (

                    <div
                      key={
                        position.id
                      }
                      className="
                        flex
                        items-center
                        justify-between
                        gap-4
                        py-3
                        first:pt-0
                        last:pb-0
                      "
                    >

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
                            h-8
                            w-8
                            shrink-0
                            items-center
                            justify-center
                            rounded-xl
                            bg-[var(--surface-soft)]
                            text-[10px]
                            font-bold
                            text-[var(--text-soft)]
                          "
                        >
                          {index + 1}
                        </div>

                        <div className="min-w-0">

                          <p
                            className="
                              truncate
                              text-sm
                              font-semibold
                              text-[var(--fg)]
                            "
                          >
                            {position.jabatan?.name ||
                              "Tanpa Jabatan"}
                          </p>

                          <p
                            className="
                              mt-0.5
                              text-[9px]
                              text-[var(--text-soft)]
                            "
                          >
                            Organizational Position
                          </p>

                        </div>

                      </div>

                      <span
                        className="
                          shrink-0
                          rounded-full
                          bg-[var(--brand-primary-soft)]
                          px-2.5
                          py-1
                          text-[9px]
                          font-semibold
                        "
                        style={{
                          color:
                            palette.primary,
                        }}
                      >
                        Level{" "}
                        {position.jabatan
                          ?.level ??
                          "-"}
                      </span>

                    </div>
                  ),
                )}

              {posisi.length === 0 && (
                <EmptyState
                  icon={Network}
                  text="Belum ada struktur"
                />
              )}

            </div>
          </ExecutiveCard>

          {/* =================================================
              COMPANY INFORMATION
          ================================================= */}

          <ExecutiveCard
            icon={BriefcaseBusiness}
            title="Informasi Perusahaan"
            subtitle="Identitas utama perusahaan"
            palette={palette}
          >

            <div
              className="
                grid
                gap-3
                sm:grid-cols-2
              "
            >

              <InfoBlock
                label="Nama Perusahaan"
                value={
                  company?.company_name ||
                  "-"
                }
              />

              <InfoBlock
                label="Jenis Perusahaan"
                value={
                  company?.company_type ||
                  "-"
                }
              />

              <InfoBlock
                label="Unit Terdaftar"
                value={`${units.length} Unit`}
              />

              <InfoBlock
                label="Status Sistem"
                value="Terintegrasi"
                success
              />

            </div>

          </ExecutiveCard>

        </div>

        {/* =================================================
            EXECUTIVE FOOTER
        ================================================= */}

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
                  items-center
                  justify-center
                  rounded-xl
                  bg-[var(--brand-primary-soft)]
                "
                style={{
                  color:
                    palette.primary,
                }}
              >
                <CircleCheck
                  size={18}
                />
              </div>

              <div>

                <p
                  className="
                    text-sm
                    font-semibold
                    text-[var(--fg)]
                  "
                >
                  Company profile terintegrasi
                </p>

                <p
                  className="
                    mt-0.5
                    text-[10px]
                    text-[var(--text-soft)]
                  "
                >
                  Data perusahaan terhubung dengan
                  modul operasional dan organisasi.
                </p>

              </div>

            </div>

            <div
              className="
                flex
                items-center
                gap-2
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
              <span
                className="
                  h-1.5
                  w-1.5
                  rounded-full
                  bg-[var(--success)]
                "
              />

              Data Terhubung

              <ArrowUpRight
                size={12}
              />
            </div>

          </div>

        </GlassCard>

    </div>
  );
}


/* ============================================================
   EXECUTIVE CARD
============================================================ */

function ExecutiveCard({
  icon: Icon,
  title,
  subtitle,
  count,
  palette,
  children,
}: {
  icon: React.ElementType;
  title: string;
  subtitle: string;
  count?: number;
  palette: any;
  children: React.ReactNode;
}) {
  return (
    <GlassCard
      className="
        group
        relative
        overflow-hidden
        p-5
        transition-all
        duration-300
        hover:-translate-y-0.5
      "
    >

      <div
        className="
          mb-5
          flex
          items-start
          justify-between
          gap-4
        "
      >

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
              h-10
              w-10
              shrink-0
              items-center
              justify-center
              rounded-2xl
              bg-[var(--brand-primary-soft)]
            "
            style={{
              color:
                palette.primary,
            }}
          >
            <Icon size={18} />
          </div>

          <div className="min-w-0">

            <h3
              className="
                text-sm
                font-bold
                text-[var(--fg)]
              "
            >
              {title}
            </h3>

            <p
              className="
                mt-0.5
                text-[9px]
                text-[var(--text-soft)]
              "
            >
              {subtitle}
            </p>

          </div>

        </div>

        {count !== undefined && (
          <span
            className="
              shrink-0
              rounded-full
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              px-2.5
              py-1
              text-[9px]
              font-semibold
              text-[var(--text-soft)]
            "
          >
            {count}
          </span>
        )}

      </div>

      {children}

    </GlassCard>
  );
}


/* ============================================================
   METRIC STRIP
============================================================ */

function MetricStrip({
  icon: Icon,
  label,
  value,
  accent,
  palette,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  accent: "primary" | "secondary" | "success";
  palette: any;
}) {
  const color =
    accent === "success"
      ? "var(--success)"
      : accent === "secondary"
        ? palette.secondary
        : palette.primary;

  return (
    <div
      className="
        flex
        items-center
        justify-between
        rounded-2xl
        border
        border-[var(--border-soft)]
        bg-[var(--card)]
        px-4
        py-3.5
        shadow-sm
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
            h-9
            w-9
            items-center
            justify-center
            rounded-xl
          "
          style={{
            background:
              `color-mix(
                in srgb,
                ${color} 12%,
                transparent
              )`,
            color,
          }}
        >
          <Icon size={16} />
        </div>

        <span
          className="
            text-xs
            font-medium
            text-[var(--text-soft)]
          "
        >
          {label}
        </span>

      </div>

      <span
        className="
          text-sm
          font-bold
          text-[var(--fg)]
        "
      >
        {value}
      </span>

    </div>
  );
}


/* ============================================================
   INFO BLOCK
============================================================ */

function InfoBlock({
  label,
  value,
  success = false,
}: {
  label: string;
  value: string;
  success?: boolean;
}) {
  return (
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
          tracking-[0.13em]
          text-[var(--text-soft)]
        "
      >
        {label}
      </p>

      <div
        className="
          mt-2
          flex
          items-center
          gap-2
        "
      >

        {success && (
          <span
            className="
              h-1.5
              w-1.5
              rounded-full
              bg-[var(--success)]
            "
          />
        )}

        <p
          className={`
            truncate
            text-sm
            font-semibold
            ${
              success
                ? "text-[var(--success)]"
                : "text-[var(--fg)]"
            }
          `}
        >
          {value}
        </p>

      </div>

    </div>
  );
}


/* ============================================================
   EMPTY STATE
============================================================ */

function EmptyState({
  icon: Icon,
  text,
}: {
  icon: React.ElementType;
  text: string;
}) {
  return (
    <div
      className="
        flex
        flex-col
        items-center
        justify-center
        py-8
        text-center
      "
    >

      <div
        className="
          flex
          h-10
          w-10
          items-center
          justify-center
          rounded-2xl
          bg-[var(--surface-soft)]
          text-[var(--text-muted)]
        "
      >
        <Icon size={18} />
      </div>

      <p
        className="
          mt-3
          text-xs
          font-medium
          text-[var(--text-soft)]
        "
      >
        {text}
      </p>

    </div>
  );
}