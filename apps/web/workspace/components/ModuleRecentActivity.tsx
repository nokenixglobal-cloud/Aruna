//======================================================
// apps\web\workspace\components\ModuleRecentActivity.tsx
//======================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  CircleDollarSign,
  Clock3,
  CreditCard,
  ShoppingBag,
  ReceiptText,
  RefreshCw,
  ShoppingCart,
  Sparkles,
  Wallet,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { useDashboard } from "@/app/dashboard/_core";
import GlassCard from "@/components/ui/cards/GlassCard";
import { useTheme } from "@/components/ui/theme";

import { loadDashboardSummary } from "../services/workspace.service";
import type { WorkspaceActivity } from "../types/workspace.types";

/* =====================================================
   ICON MAP
===================================================== */

const ACTIVITY_ICONS: Record<string, typeof Activity> = {
  SALE: ShoppingCart,
  PAYMENT: CreditCard,
  TRANSACTION: ReceiptText,
  CASH: Wallet,
  REFUND: CircleDollarSign,
  MARKETPLACE_ORDER: ShoppingBag,
};

/* =====================================================
   MODULE RECENT ACTIVITY
===================================================== */

export default function ModuleRecentActivity() {
  const pathname = usePathname();

  const { activeUnit } = useDashboard();

  const { palette } = useTheme();

  const contextUuid = useMemo(() => {
    // UNIT MODE
    // Gunakan UUID unit aktif.
    if (activeUnit?.id) {
      return activeUnit.id;
    }

    // TENANT / COMPANY MODE
    const match =
      pathname.match(
        /^\/dashboard\/([^/]+)/,
      );

    const segment =
      match?.[1];

    if (
      !segment ||
      segment === "master"
    ) {
      return null;
    }

    return segment;
  }, [
    pathname,
    activeUnit,
  ]);

  const [activities, setActivities] = useState<WorkspaceActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  /* ===================================================
     LOAD ACTIVITY
  =================================================== */

  useEffect(() => {
    let mounted = true;

    async function load() {
      if (!contextUuid) {
        if (!mounted) return;

        setActivities([]);
        setLoading(false);
        setError(false);

        return;
      }

      setLoading(true);
      setError(false);
      setActivities([]);

      try {
        const summary = await loadDashboardSummary(contextUuid);

        if (!mounted) return;

        setActivities(
          Array.isArray(summary.activities)
            ? summary.activities.slice(0, 8)
            : [],
        );
      } catch {
        if (!mounted) return;

        setActivities([]);
        setError(true);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      mounted = false;
    };
  }, [contextUuid]);

  /* ===================================================
     RENDER
  =================================================== */

  return (
    <GlassCard
      className="
        group
        relative
        overflow-hidden
        rounded-[28px]
        border
        border-[var(--border-soft)]
        bg-[var(--card)]
        p-5
        shadow-sm
        transition-all
        duration-500
        hover:shadow-xl
        sm:p-6
      "
    >
      {/* =================================================
          AMBIENT GLOW
      ================================================= */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          -right-24
          -top-24
          h-64
          w-64
          rounded-full
          opacity-[0.11]
          blur-3xl
          transition-transform
          duration-700
          group-hover:scale-110
        "
        style={{
          background: palette.primary,
        }}
      />

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          -bottom-28
          -left-24
          h-56
          w-56
          rounded-full
          opacity-[0.06]
          blur-3xl
        "
        style={{
          background: palette.accent,
        }}
      />

      {/* =================================================
          SUBTLE COLOR WASH
      ================================================= */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          inset-0
          opacity-[0.025]
        "
        style={{
          background: `
            linear-gradient(
              135deg,
              ${palette.primary},
              transparent 42%,
              ${palette.secondary}
            )
          `,
        }}
      />

      {/* =================================================
          TOP EDGE
      ================================================= */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          left-8
          right-8
          top-0
          h-px
          opacity-60
        "
        style={{
          background: `
            linear-gradient(
              90deg,
              transparent,
              ${palette.primary},
              ${palette.accent},
              transparent
            )
          `,
        }}
      />

      {/* =================================================
          HEADER
      ================================================= */}

      <div
        className="
          relative
          mb-6
          flex
          items-center
          justify-between
          gap-4
        "
      >
        {/* =================================================
            TITLE AREA
        ================================================= */}

        <div
          className="
            flex
            min-w-0
            items-center
            gap-3
          "
        >
          {/* ICON */}

          <div
            className="
              relative
              flex
              h-11
              w-11
              shrink-0
              items-center
              justify-center
              overflow-hidden
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--brand-primary-soft)]
              shadow-sm
              transition-all
              duration-300
              group-hover:shadow-md
            "
          >
            <span
              aria-hidden="true"
              className="
                pointer-events-none
                absolute
                inset-0
                opacity-70
              "
              style={{
                background: `
                  linear-gradient(
                    135deg,
                    ${palette.primary}16,
                    transparent 55%,
                    ${palette.accent}10
                  )
                `,
              }}
            />

            <Activity
              size={21}
              strokeWidth={2.15}
              className="relative z-10"
              style={{
                color: palette.primary,
              }}
            />

            <span
              aria-hidden="true"
              className="
                absolute
                bottom-1.5
                right-1.5
                h-1.5
                w-1.5
                rounded-full
              "
              style={{
                background: palette.success,
                boxShadow: `
                  0 0 0 3px
                  ${palette.success}12,
                  0 0 12px
                  ${palette.success}55
                `,
              }}
            />
          </div>

          {/* TITLE */}

          <div className="min-w-0">
            <div
              className="
                flex
                items-center
                gap-2
              "
            >
              <h2
                className="
                  truncate
                  text-base
                  font-black
                  tracking-tight
                  text-[var(--fg)]
                  sm:text-lg
                "
              >
                Aktivitas Terbaru
              </h2>

              <Sparkles
                size={12}
                className="hidden sm:block"
                style={{
                  color: palette.accent,
                }}
              />
            </div>

            <p
              className="
                mt-1
                truncate
                text-[11px]
                leading-4
                text-[var(--text-soft)]
                sm:text-xs
              "
            >
              Aktivitas bisnis terbaru
            </p>
          </div>
        </div>

        {/* =================================================
            STATUS / TIME
        ================================================= */}

        <div
          className="
            flex
            shrink-0
            items-center
            gap-2
            rounded-full
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            px-2.5
            py-1.5
            shadow-sm
          "
        >
          <span
            className="
              relative
              flex
              h-5
              w-5
              items-center
              justify-center
              rounded-full
            "
            style={{
              background: `${palette.primary}10`,
              color: palette.primary,
            }}
          >
            <Clock3 size={12} strokeWidth={2.2} />
          </span>

          <span
            className="
              hidden
              text-[9px]
              font-bold
              uppercase
              tracking-[0.12em]
              text-[var(--text-soft)]
              sm:inline
            "
          >
            Live
          </span>
        </div>
      </div>

      {/* =================================================
          CONTENT
      ================================================= */}

      <div className="relative">
        {loading ? (
          <ActivitySkeleton />
        ) : error ? (
          <ActivityError
            onRetry={() => window.location.reload()}
          />
        ) : activities.length === 0 ? (
          <EmptyActivity />
        ) : (
          <div className="space-y-1">
            {activities.map((activity, index) => (
              <ActivityItem
                key={activity.id}
                activity={activity}
                isLast={index === activities.length - 1}
              />
            ))}
          </div>
        )}
      </div>

      {/* =================================================
          BOTTOM EDGE
      ================================================= */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          bottom-0
          left-8
          right-8
          h-px
          opacity-30
        "
        style={{
          background: `
            linear-gradient(
              90deg,
              transparent,
              ${palette.primary},
              ${palette.accent},
              transparent
            )
          `,
        }}
      />
    </GlassCard>
  );
}

/* =====================================================
   ACTIVITY ITEM
===================================================== */

function ActivityItem({
  activity,
  isLast,
}: {
  activity: WorkspaceActivity;
  isLast: boolean;
}) {
  const { palette } = useTheme();

  const Icon =
    ACTIVITY_ICONS[
      String(activity.type ?? "").toUpperCase()
    ] ?? ReceiptText;

  return (
    <div
      className={`
        group/item
        relative
        flex
        gap-3
        rounded-2xl
        px-2
        py-3
        transition-all
        duration-300
        hover:-translate-y-[1px]
        hover:bg-[var(--surface-soft)]
        hover:shadow-sm
        ${
          !isLast
            ? "border-b border-[var(--border-soft)]"
            : ""
        }
      `}
    >
      {/* =================================================
          HOVER WASH
      ================================================= */}

      <span
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          inset-0
          rounded-2xl
          opacity-0
          transition-opacity
          duration-300
          group-hover/item:opacity-100
        "
        style={{
          background: `
            radial-gradient(
              circle at 5% 50%,
              ${palette.primary}08,
              transparent 48%
            )
          `,
        }}
      />

      {/* =================================================
          TIMELINE RAIL
      ================================================= */}

      {!isLast && (
        <span
          aria-hidden="true"
          className="
            pointer-events-none
            absolute
            left-[19px]
            top-[52px]
            bottom-[-1px]
            w-px
          "
          style={{
            background: `
              linear-gradient(
                180deg,
                ${palette.primary}22,
                transparent
              )
            `,
          }}
        />
      )}

      {/* =================================================
          ICON
      ================================================= */}

      <div
        className="
          relative
          flex
          h-9
          w-9
          shrink-0
          items-center
          justify-center
          overflow-hidden
          rounded-xl
          border
          border-[var(--border-soft)]
          bg-[var(--brand-primary-soft)]
          shadow-sm
          transition-all
          duration-300
          group-hover/item:scale-105
          group-hover/item:shadow-md
        "
      >
        <span
          aria-hidden="true"
          className="
            pointer-events-none
            absolute
            inset-0
            opacity-0
            transition-opacity
            duration-300
            group-hover/item:opacity-100
          "
          style={{
            background: `
              linear-gradient(
                135deg,
                ${palette.primary}18,
                transparent 60%
              )
            `,
          }}
        />

        <Icon
          size={17}
          strokeWidth={2}
          className="relative z-10"
          style={{
            color: palette.primary,
          }}
        />
      </div>

      {/* =================================================
          CONTENT
      ================================================= */}

      <div className="relative min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <p
            className="
              truncate
              text-sm
              font-bold
              tracking-tight
              text-[var(--fg)]
              transition-colors
              duration-300
              group-hover/item:text-[var(--primary)]
            "
          >
            {activity.title}
          </p>

          <div
            className="
              flex
              h-6
              w-6
              shrink-0
              items-center
              justify-center
              rounded-lg
              border
              border-transparent
              text-[var(--text-soft)]
              transition-all
              duration-300
              group-hover/item:border-[var(--border-soft)]
              group-hover/item:bg-[var(--card)]
              group-hover/item:text-[var(--primary)]
            "
          >
            <ArrowUpRight
              size={14}
              className="
                transition-transform
                duration-300
                group-hover/item:-translate-y-0.5
                group-hover/item:translate-x-0.5
              "
            />
          </div>
        </div>

        {activity.description && (
          <p
            className="
              mt-0.5
              truncate
              text-xs
              leading-relaxed
              text-[var(--text-soft)]
            "
          >
            {activity.description}
          </p>
        )}

        {activity.time && (
          <div
            className="
              mt-1.5
              flex
              items-center
              gap-1.5
            "
          >
            <span
              className="
                h-1
                w-1
                rounded-full
              "
              style={{
                background: palette.accent,
              }}
            />

            <p
              className="
                text-[10px]
                font-medium
                text-[var(--text-muted)]
              "
            >
              {formatActivityTime(activity.time)}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

/* =====================================================
   SKELETON
===================================================== */

function ActivitySkeleton() {
  const { palette } = useTheme();

  return (
    <div className="space-y-2">
      {Array.from({ length: 5 }).map((_, index) => (
        <div
          key={index}
          className="
            relative
            flex
            items-center
            gap-3
            overflow-hidden
            rounded-2xl
            px-2
            py-3
          "
        >
          {/* SHIMMER */}

          <div
            aria-hidden="true"
            className="
              pointer-events-none
              absolute
              inset-y-0
              -left-1/2
              w-1/2
              skew-x-[-18deg]
              animate-[shimmer_2s_infinite]
              opacity-30
            "
            style={{
              background: `
                linear-gradient(
                  90deg,
                  transparent,
                  ${palette.primary}10,
                  transparent
                )
              `,
            }}
          />

          <div
            className="
              h-9
              w-9
              shrink-0
              rounded-xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
            "
          />

          <div className="flex-1 space-y-2">
            <div
              className="
                h-3
                w-2/3
                rounded-full
                bg-[var(--surface-soft)]
              "
            />

            <div
              className="
                h-2.5
                w-1/2
                rounded-full
                bg-[var(--surface-soft)]
              "
            />
          </div>
        </div>
      ))}
    </div>
  );
}

/* =====================================================
   EMPTY
===================================================== */

function EmptyActivity() {
  const { palette } = useTheme();

  return (
    <div
      className="
        relative
        flex
        min-h-[220px]
        flex-col
        items-center
        justify-center
        overflow-hidden
        rounded-[22px]
        border
        border-dashed
        border-[var(--border-soft)]
        bg-[var(--surface-soft)]
        px-6
        text-center
      "
    >
      {/* AMBIENT */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          -top-16
          left-1/2
          h-32
          w-32
          -translate-x-1/2
          rounded-full
          opacity-[0.08]
          blur-3xl
        "
        style={{
          background: palette.primary,
        }}
      />

      {/* ICON */}

      <div
        className="
          relative
          mb-4
          flex
          h-14
          w-14
          items-center
          justify-center
          overflow-hidden
          rounded-2xl
          border
          border-[var(--border-soft)]
          bg-[var(--card)]
          shadow-sm
        "
      >
        <span
          aria-hidden="true"
          className="
            pointer-events-none
            absolute
            inset-0
          "
          style={{
            background: `
              linear-gradient(
                135deg,
                ${palette.primary}10,
                transparent 60%
              )
            `,
          }}
        />

        <Activity
          size={21}
          strokeWidth={2}
          className="relative z-10"
          style={{
            color: palette.primary,
          }}
        />
      </div>

      <p
        className="
          relative
          text-sm
          font-bold
          tracking-tight
          text-[var(--fg)]
        "
      >
        Belum ada aktivitas
      </p>

      <p
        className="
          relative
          mt-1
          max-w-[240px]
          text-xs
          leading-relaxed
          text-[var(--text-soft)]
        "
      >
        Aktivitas transaksi terbaru akan muncul di sini.
      </p>
    </div>
  );
}

/* =====================================================
   ERROR
===================================================== */

function ActivityError({
  onRetry,
}: {
  onRetry: () => void;
}) {
  const { palette } = useTheme();

  return (
    <div
      className="
        relative
        flex
        min-h-[180px]
        flex-col
        items-center
        justify-center
        overflow-hidden
        rounded-[22px]
        border
        border-[var(--border-soft)]
        bg-[var(--surface-soft)]
        px-6
        text-center
      "
    >
      {/* ERROR GLOW */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          -top-16
          left-1/2
          h-32
          w-32
          -translate-x-1/2
          rounded-full
          bg-rose-500/10
          blur-3xl
        "
      />

      {/* ICON */}

      <div
        className="
          relative
          mb-3
          flex
          h-12
          w-12
          items-center
          justify-center
          rounded-2xl
          border
          border-rose-500/15
          bg-rose-500/10
          text-rose-500
        "
      >
        <Activity
          size={21}
          strokeWidth={2}
        />
      </div>

      <p
        className="
          relative
          text-sm
          font-bold
          tracking-tight
          text-[var(--fg)]
        "
      >
        Aktivitas gagal dimuat
      </p>

      <p
        className="
          relative
          mt-1
          text-[11px]
          text-[var(--text-soft)]
        "
      >
        Silakan coba muat ulang data aktivitas.
      </p>

      {/* RETRY */}

      <button
        type="button"
        onClick={onRetry}
        className="
          group/retry
          relative
          mt-4
          inline-flex
          items-center
          gap-2
          overflow-hidden
          rounded-xl
          border
          border-[var(--border-soft)]
          bg-[var(--card)]
          px-3.5
          py-2
          text-xs
          font-bold
          text-[var(--fg)]
          shadow-sm
          transition-all
          duration-300
          hover:-translate-y-0.5
          hover:shadow-md
          focus:outline-none
          focus-visible:ring-2
          focus-visible:ring-[var(--primary)]
          focus-visible:ring-offset-2
          focus-visible:ring-offset-[var(--card)]
        "
      >
        <span
          aria-hidden="true"
          className="
            pointer-events-none
            absolute
            inset-0
            opacity-0
            transition-opacity
            duration-300
            group-hover/retry:opacity-100
          "
          style={{
            background: `
              linear-gradient(
                135deg,
                ${palette.primary}08,
                transparent 60%
              )
            `,
          }}
        />

        <RefreshCw
          size={13}
          className="
            relative
            z-10
            transition-transform
            duration-500
            group-hover/retry:rotate-180
          "
          style={{
            color: palette.primary,
          }}
        />

        <span className="relative z-10">
          Muat ulang
        </span>
      </button>
    </div>
  );
}

/* =====================================================
   TIME FORMAT
===================================================== */

function formatActivityTime(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}
