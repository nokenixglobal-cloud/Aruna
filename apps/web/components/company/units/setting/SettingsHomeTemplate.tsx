//===========================================================================
// D:\aruna\apps\web\components\company\units\setting\SettingsHomeTemplate.tsx
//===========================================================================

"use client";

import { Settings, Info } from "lucide-react";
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
  icon: any;
};

export type SettingsSummaryItem = {
  icon: any;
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
    <div className="px-2 pb-24 space-y-6">

      {/* ================= HEADER ================= */}
      <PageHeader
        title={title}
        subtitle={subtitle}
        icon={<Settings size={16} />}
        gradient
        className="mt-3"
      />

      {/* ================= RINGKASAN ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {summary.map((s, i) => (
          <SummaryCard key={i} icon={s.icon} label={s.label} value={s.value} />
        ))}
      </div>

      {/* ================= QUICK MENU ================= */}
      <GlassCard className="p-5">
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">
          Akses Cepat Pengaturan
        </h2>

        <div className="flex flex-wrap gap-3">
          {menu.map((m, i) => (
            <QuickAction
              key={m.href}
              href={m.href}
              icon={m.icon}
              label={m.label}
              primary={i === 0}
            />
          ))}
        </div>
      </GlassCard>

      {/* ================= RUANG LINGKUP ================= */}
      {scopeDescription && (
        <GlassCard className="p-5 space-y-4">
          <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-2">
            <Info size={16} />
            Ruang Lingkup Pengaturan
          </h3>

          <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-2 leading-relaxed">
            {scopeDescription.map((text, i) => (
              <li key={i}>• {text}</li>
            ))}
          </ul>
        </GlassCard>
      )}

      {/* ================= INFO GLOBAL ================= */}
      <GlassCard className="p-5">
        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <Settings size={14} />
          Pengaturan ini memengaruhi seluruh transaksi, produk, dan operasional usaha secara real-time.
        </div>
      </GlassCard>
    </div>
  );
}
