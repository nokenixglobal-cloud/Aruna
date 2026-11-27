//===================================================================
// apps\web\components\company\units\setting\SettingsHomeTemplate.tsx
//===================================================================

"use client";

import type { LucideIcon } from "lucide-react";
import { Info, Settings, Sparkles } from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import QuickAction from "@/components/ui/buttons/QuickAction";
import GlassCard from "@/components/ui/cards/GlassCard";

/* ===================================================== */
/* TYPES                                                 */
/* ===================================================== */

export type SettingsMenuItem = {
  label: string;
  desc?: string;
  href: string;
  icon: LucideIcon;
};

export type SettingsSummaryItem = {
  icon: LucideIcon;
  label: string;
  value: string;
};

type Props = {
  title: string;
  subtitle: string;
  menu: SettingsMenuItem[];
  summary: SettingsSummaryItem[];
  scopeDescription?: string[];
};

/* ===================================================== */
/* COMPONENT                                             */
/* ===================================================== */

export default function SettingsHomeTemplate({
  title,
  subtitle,
  menu,
  summary,
  scopeDescription,
}: Props) {
  return (
    <div className="space-y-6 px-2 pb-28">
      {/* ============================================================
          HEADER
      ============================================================ */}

      <PageHeader
        title={title}
        subtitle={subtitle}
        icon={<Settings size={24} />}
        gradient
        className="mt-3"
      />

      {/* ============================================================
          SUMMARY
      ============================================================ */}

      {summary.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {summary.map((item, index) => (
            <SummaryCard
              key={`${item.label}-${index}`}
              icon={item.icon}
              label={item.label}
              value={item.value}
            />
          ))}
        </div>
      )}

      {/* ============================================================
          QUICK SETTINGS
      ============================================================ */}

      {menu.length > 0 && (
        <GlassCard
          className="
            overflow-hidden
            rounded-3xl
            p-6
            md:p-7
          "
        >
          <div className="flex flex-col gap-5">
            {/* SECTION HEADER */}

            <div className="flex items-start gap-4">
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
                <Sparkles size={18} />
              </div>

              <div>
                <h2 className="text-sm font-semibold text-[var(--fg)]">
                  Akses Cepat Pengaturan
                </h2>

                <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
                  Kelola konfigurasi utama unit usaha dari menu
                  pengaturan berikut.
                </p>
              </div>
            </div>

            {/* QUICK ACTIONS */}

            <div
              className="
                grid
                grid-cols-1
                gap-3
                sm:grid-cols-2
                lg:grid-cols-3
                xl:grid-cols-4
              "
            >
              {menu.map((item, index) => (
                <QuickAction
                  key={item.href}
                  href={item.href}
                  icon={item.icon}
                  label={item.label}
                  primary={index === 0}
                />
              ))}
            </div>
          </div>
        </GlassCard>
      )}

      {/* ============================================================
          SCOPE
      ============================================================ */}

      {scopeDescription && scopeDescription.length > 0 && (
        <GlassCard
          className="
            overflow-hidden
            rounded-3xl
            p-6
            md:p-7
          "
        >
          <div className="space-y-5">
            {/* SECTION HEADER */}

            <div className="flex items-start gap-4">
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
                  bg-[var(--surface-soft)]
                  text-[var(--text-soft)]
                "
              >
                <Info size={18} />
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[var(--fg)]">
                  Ruang Lingkup Pengaturan
                </h3>

                <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
                  Pengaturan yang tersedia dan area operasional
                  yang terdampak.
                </p>
              </div>
            </div>

            {/* SCOPE ITEMS */}

            <div
              className="
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                p-4
                md:p-5
              "
            >
              <ul className="space-y-3">
                {scopeDescription.map((text, index) => (
                  <li
                    key={`${text}-${index}`}
                    className="flex items-start gap-3"
                  >
                    <span
                      className="
                        mt-2
                        h-1.5
                        w-1.5
                        shrink-0
                        rounded-full
                        bg-[var(--brand-primary)]
                      "
                    />

                    <span className="text-sm leading-6 text-[var(--text-soft)]">
                      {text}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </GlassCard>
      )}

      {/* ============================================================
          GLOBAL INFORMATION
      ============================================================ */}

      <GlassCard
        className="
          rounded-3xl
          border
          border-[var(--brand-primary-soft)]
          bg-[var(--brand-primary-soft)]
          p-5
          md:p-6
        "
      >
        <div className="flex items-start gap-3">
          <div
            className="
              mt-0.5
              flex
              h-8
              w-8
              shrink-0
              items-center
              justify-center
              rounded-lg
              bg-[var(--surface)]
              text-[var(--brand-primary)]
            "
          >
            <Settings size={15} />
          </div>

          <p className="text-xs leading-6 text-[var(--fg)]">
            Pengaturan ini dapat memengaruhi proses transaksi,
            produk, dan operasional usaha secara real-time.
            Pastikan konfigurasi yang dipilih sesuai dengan
            kebutuhan operasional unit.
          </p>
        </div>
      </GlassCard>
    </div>
  );
}