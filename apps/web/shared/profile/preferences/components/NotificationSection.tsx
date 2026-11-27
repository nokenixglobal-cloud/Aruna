// ============================================================
// apps\web\shared\profile\preferences\components\NotificationSection.tsx
// ============================================================

"use client";

import {
  Bell,
  BellRing,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";

import clsx from "clsx";

import GlassCard from "@/components/ui/cards/GlassCard";
import SectionTitle from "@/components/ui/common/SectionTitle";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";

/* ============================================================
   TYPES
============================================================ */

export interface NotificationSectionProps {
  enabled: boolean;
  onChange: (
    enabled: boolean,
  ) => void;
  disabled?: boolean;
  loading?: boolean;
  className?: string;

  /**
   * Bisa dipakai oleh level berbeda:
   *
   * public
   * admin
   * super_admin
   *
   * tanpa harus membuat component baru.
   */
  title?: string;

  subtitle?: string;

  label?: string;

  description?: string;
}

/* ============================================================
   COMPONENT
============================================================ */

export default function NotificationSection({
  enabled,

  onChange,

  disabled = false,

  loading = false,

  className,

  title = "Notifikasi",

  subtitle = "Atur bagaimana aplikasi memberikan pemberitahuan penting kepada Anda.",

  label = "Aktifkan Notifikasi",

  description = "Izinkan aplikasi mengirimkan pemberitahuan penting mengenai aktivitas akun dan sistem.",
}: NotificationSectionProps) {
  const isDisabled =
    disabled || loading;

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
        title={title}
        subtitle={subtitle}
        divider={false}
        className="mb-7"
      />

      {/* ======================================================
          NOTIFICATION CONTROL
      ====================================================== */}

      <div
        className="
          relative
          overflow-hidden
          rounded-2xl
          border
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          p-4
          transition-all
          duration-300

          hover:border-[var(--brand-primary-soft)]
        "
      >
        {/* ====================================================
            DECORATIVE GLOW
        ==================================================== */}

        <div
          className="
            pointer-events-none
            absolute
            -right-10
            -top-10
            h-24
            w-24
            rounded-full
            bg-[var(--brand-primary)]
            opacity-[0.05]
            blur-3xl
          "
        />

        <div
          className="
            relative
            flex
            flex-col
            gap-4
          "
        >
          {/* ==================================================
              STATUS HEADER
          ================================================== */}

          <div
            className="
              flex
              items-center
              justify-between
              gap-4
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
                  h-10
                  w-10
                  shrink-0
                  items-center
                  justify-center
                  rounded-xl
                  border
                  border-[var(--brand-primary-soft)]
                  bg-[var(--brand-primary-soft)]
                  text-[var(--brand-primary)]
                "
              >
                {enabled ? (
                  <BellRing
                    size={18}
                  />
                ) : (
                  <Bell
                    size={18}
                  />
                )}
              </div>

              <div className="min-w-0">
                <p
                  className="
                    text-[10px]
                    font-bold
                    uppercase
                    tracking-[0.16em]
                    text-[var(--text-soft)]
                  "
                >
                  Preferensi Sistem
                </p>

                <p
                  className="
                    mt-0.5
                    truncate
                    text-sm
                    font-bold
                    text-[var(--fg)]
                  "
                >
                  Pemberitahuan aplikasi
                </p>
              </div>
            </div>

            {/* STATUS */}

            <div className="shrink-0">
              {enabled ? (
                <span
                  className="
                    inline-flex
                    items-center
                    gap-1.5
                    rounded-full
                    border
                    border-emerald-500/20
                    bg-emerald-500/10
                    px-2.5
                    py-1
                    text-[10px]
                    font-bold
                    text-emerald-600
                    dark:text-emerald-300
                  "
                >
                  <CheckCircle2
                    size={11}
                  />

                  Aktif
                </span>
              ) : (
                <span
                  className="
                    inline-flex
                    items-center
                    gap-1.5
                    rounded-full
                    border
                    border-[var(--border-soft)]
                    bg-[var(--surface)]
                    px-2.5
                    py-1
                    text-[10px]
                    font-bold
                    text-[var(--text-soft)]
                  "
                >
                  Nonaktif
                </span>
              )}
            </div>
          </div>

          {/* ==================================================
              CHECKBOX
          ================================================== */}

          <div
            className="
              border-t
              border-[var(--border-soft)]
              pt-4
            "
          >
            <CheckboxFilterItem
              label={label}
              description={description}
              checked={enabled}
              onChange={onChange}
              disabled={isDisabled}
            />
          </div>

          {/* ==================================================
              SECURITY NOTE
          ================================================== */}

          <div
            className="
              flex
              items-start
              gap-2.5
              rounded-xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface)]
              px-3
              py-2.5
            "
          >
            <ShieldCheck
              size={14}
              className="
                mt-0.5
                shrink-0
                text-[var(--brand-primary)]
              "
            />

            <p
              className="
                text-[10px]
                leading-5
                text-[var(--text-soft)]
              "
            >
              Anda tetap dapat menerima
              pemberitahuan keamanan penting
              meskipun notifikasi umum
              dinonaktifkan.
            </p>
          </div>

          {/* ==================================================
              LOADING
          ================================================== */}

          {loading && (
            <div
              className="
                flex
                items-center
                gap-2
                text-[10px]
                font-medium
                text-[var(--text-soft)]
              "
            >
              <span
                className="
                  h-3
                  w-3
                  animate-spin
                  rounded-full
                  border-2
                  border-[var(--primary)]
                  border-t-transparent
                "
              />

              Menyimpan pengaturan...
            </div>
          )}
        </div>
      </div>
    </GlassCard>
  );
}