// ============================================================
// apps\web\shared\profile\preferences\components\ThemePreview.tsx
// ============================================================

"use client";

import {
  Activity,
  CheckCircle2,
  CreditCard,
  Layers3,
  ShieldCheck,
  TrendingUp,
  Users,
} from "lucide-react";

import clsx from "clsx";

import GlassCard from "@/components/ui/cards/GlassCard";
import InteractiveCard from "@/components/ui/cards/InteractiveCard";
import StatCard from "@/components/ui/cards/StatCard";
import StatusPill from "@/components/ui/common/StatusPill";
import SectionTitle from "@/components/ui/common/SectionTitle";

/* ============================================================
   TYPES
============================================================ */

export interface ThemePreviewPalette {
  name?: string;
  primary: string;
  primaryForeground?: string;
  secondary: string;
  secondaryForeground?: string;
  accent: string;
  accentForeground?: string;
}

export interface ThemePreviewProps {
  palette: ThemePreviewPalette;
  className?: string;
}

/* ============================================================
   COMPONENT
============================================================ */

export default function ThemePreview({
  palette,

  className,
}: ThemePreviewProps) {
  const primaryForeground =
    palette.primaryForeground ||
    "#ffffff";

  const secondaryForeground =
    palette.secondaryForeground ||
    "#ffffff";

  const accentForeground =
    palette.accentForeground ||
    "#ffffff";

  return (
    <GlassCard
      className={clsx(
        "overflow-hidden p-6 sm:p-8",
        className,
      )}
    >
      {/* ======================================================
          HEADER
      ====================================================== */}

      <SectionTitle
        title="Live Preview"
        subtitle="Lihat bagaimana warna tema diterapkan pada komponen aplikasi."
        divider={false}
        variant="bold"
        className="mb-8"
      />

      {/* ======================================================
          PREVIEW SHELL
      ====================================================== */}

      <div
        className="
          relative
          overflow-hidden
          rounded-[26px]
          border
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          p-3
          shadow-inner

          sm:p-4
        "
      >
        {/* ====================================================
            PREVIEW TOPBAR
        ==================================================== */}

        <div
          className="
            relative
            overflow-hidden
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--card)]
            px-4
            py-3
            shadow-sm
          "
        >
          {/* TOP ACCENT */}

          <div
            className="
              absolute
              left-0
              right-0
              top-0
              h-[2px]
            "
            style={{
              background: `
                linear-gradient(
                  90deg,
                  ${palette.primary},
                  ${palette.secondary},
                  ${palette.accent}
                )
              `,
            }}
          />

          <div
            className="
              flex
              items-center
              justify-between
              gap-4
            "
          >
            {/* BRAND */}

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
                  text-xs
                  font-black
                "
                style={{
                  background:
                    palette.primary,

                  color:
                    primaryForeground,
                }}
              >
                A
              </div>

              <div className="min-w-0">
                <p
                  className="
                    truncate
                    text-[10px]
                    font-bold
                    uppercase
                    tracking-[0.14em]
                    text-[var(--text-soft)]
                  "
                >
                  Workspace
                </p>

                <p
                  className="
                    truncate
                    text-xs
                    font-bold
                    text-[var(--fg)]
                  "
                >
                  Aruna Dashboard
                </p>
              </div>
            </div>

            {/* TOPBAR STATUS */}

            <StatusPill
              status="active"
              size="xs"
              variant="soft"
              icon={
                <CheckCircle2
                  size={10}
                />
              }
            />
          </div>
        </div>

        {/* ====================================================
            BODY
        ==================================================== */}

        <div
          className="
            mt-3
            grid
            gap-3
            lg:grid-cols-[190px_1fr]
          "
        >
          {/* ==================================================
              MINI SIDEBAR
          ================================================== */}

          <div
            className="
              hidden
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--card)]
              p-3
              lg:block
            "
          >
            <div className="space-y-1.5">
              <MiniNavItem
                icon={
                  <Activity size={13} />
                }
                label="Overview"
                active
                color={palette.primary}
              />

              <MiniNavItem
                icon={
                  <Layers3 size={13} />
                }
                label="Projects"
                color={palette.secondary}
              />

              <MiniNavItem
                icon={
                  <Users size={13} />
                }
                label="Members"
                color={palette.accent}
              />

              <MiniNavItem
                icon={
                  <ShieldCheck
                    size={13}
                  />
                }
                label="Security"
              />
            </div>
          </div>

          {/* ==================================================
              MAIN CONTENT
          ================================================== */}

          <div className="min-w-0 space-y-3">
            {/* MINI HEADER */}

            <div
              className="
                flex
                flex-col
                gap-3
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--card)]
                p-4

                sm:flex-row
                sm:items-center
                sm:justify-between
              "
            >
              <div>
                <p
                  className="
                    text-[9px]
                    font-bold
                    uppercase
                    tracking-[0.18em]
                    text-[var(--text-soft)]
                  "
                >
                  Dashboard
                </p>

                <h3
                  className="
                    mt-1
                    text-sm
                    font-black
                    tracking-tight
                    text-[var(--fg)]
                  "
                >
                  Ringkasan Aktivitas
                </h3>
              </div>

              <StatusPill
                status="approved"
                size="xs"
              />
            </div>

            {/* =================================================
                STAT CARDS
            ================================================= */}

            <div
              className="
                grid
                grid-cols-2
                gap-3
              "
            >
              <StatCard
                title="Pengguna"
                value="1,248"
                note="Pengguna aktif"
                variant="governance"
                icon={Users}
                size="sm"
                trend="up"
                trendValue="+12%"
              />

              <StatCard
                title="Transaksi"
                value="8,421"
                note="Bulan berjalan"
                variant="success"
                icon={TrendingUp}
                size="sm"
                trend="up"
                trendValue="+8.4%"
              />
            </div>

            {/* =================================================
                INTERACTIVE CARDS
            ================================================= */}

            <div
              className="
                grid
                gap-3
                sm:grid-cols-2
              "
            >
              <InteractiveCard
                title="Keamanan"
                description="Semua sistem berjalan normal."
                icon={
                  <ShieldCheck />
                }
                variant="success"
              />

              <InteractiveCard
                title="Pembayaran"
                description="Tidak ada transaksi bermasalah."
                icon={
                  <CreditCard />
                }
                variant="info"
              />
            </div>

            {/* =================================================
                COLOR ACTIONS
            ================================================= */}

            <div
              className="
                grid
                gap-2
                sm:grid-cols-3
              "
            >
              <ColorAction
                label="Primary"
                color={
                  palette.primary
                }
                foreground={
                  primaryForeground
                }
              />

              <ColorAction
                label="Secondary"
                color={
                  palette.secondary
                }
                foreground={
                  secondaryForeground
                }
              />

              <ColorAction
                label="Accent"
                color={
                  palette.accent
                }
                foreground={
                  accentForeground
                }
              />
            </div>
          </div>
        </div>

        {/* ====================================================
            FOOTER
        ==================================================== */}

        <div
          className="
            mt-3
            flex
            items-center
            justify-between
            gap-3
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--card)]
            px-4
            py-3
          "
        >
          <div
            className="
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
              "
              style={{
                background:
                  palette.accent,
              }}
            />

            <span
              className="
                text-[10px]
                font-medium
                text-[var(--text-soft)]
              "
            >
              Theme preview aktif
            </span>
          </div>

          <span
            className="
              truncate
              text-[10px]
              font-bold
              text-[var(--fg)]
            "
          >
            {palette.name ||
              "Current Theme"}
          </span>
        </div>
      </div>
    </GlassCard>
  );
}

/* ============================================================
   MINI NAV ITEM
============================================================ */

function MiniNavItem({
  icon,

  label,

  active = false,

  color,
}: {
  icon: React.ReactNode;

  label: string;

  active?: boolean;

  color?: string;
}) {
  return (
    <div
      className={clsx(
        `
          flex
          items-center
          gap-2
          rounded-xl
          px-2.5
          py-2
          text-[10px]
          font-medium
          transition-colors
        `,

        active
          ? `
              bg-[var(--brand-primary-soft)]
              text-[var(--brand-primary)]
            `
          : `
              text-[var(--text-soft)]
            `,
      )}
      style={
        active && color
          ? {
              color,
            }
          : undefined
      }
    >
      <span className="shrink-0">
        {icon}
      </span>

      <span className="truncate">
        {label}
      </span>
    </div>
  );
}

/* ============================================================
   COLOR ACTION
============================================================ */

function ColorAction({
  label,

  color,

  foreground,
}: {
  label: string;

  color: string;

  foreground: string;
}) {
  return (
    <div
      className="
        relative
        overflow-hidden
        rounded-xl
        p-3
        shadow-sm
      "
      style={{
        background: color,
        color: foreground,
      }}
    >
      <div
        className="
          absolute
          -right-3
          -top-3
          h-12
          w-12
          rounded-full
          bg-white/20
          blur-xl
        "
      />

      <div className="relative">
        <p
          className="
            text-[8px]
            font-bold
            uppercase
            tracking-[0.16em]
            opacity-70
          "
        >
          {label}
        </p>

        <p
          className="
            mt-1
            text-[11px]
            font-bold
          "
        >
          Active Color
        </p>
      </div>
    </div>
  );
}