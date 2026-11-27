//====================================================================================
//apps\web\shared\base-features\rfq-center\rfq-overview\components\RFQOverviewHero.tsx
//====================================================================================

"use client";

import { ClipboardList, Sparkles } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import { useTheme } from "@/components/ui/theme";

export default function RFQOverviewHero({ modeLabel }: { modeLabel: string }) {
  const { palette } = useTheme();

  return (
    <GlassCard className="group relative overflow-hidden !rounded-[28px] !p-5 shadow-sm transition-all duration-500 hover:shadow-xl sm:!p-6">
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full opacity-[0.14] blur-3xl transition-transform duration-700 group-hover:scale-110" style={{ background: palette.primary }} />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 -left-20 h-56 w-56 rounded-full opacity-[0.08] blur-3xl" style={{ background: palette.accent }} />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-8 top-0 h-px opacity-60" style={{ background: `linear-gradient(90deg, transparent, ${palette.primary}, ${palette.accent}, transparent)` }} />
      <div className="relative flex items-center gap-4">
        <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-[var(--border-soft)] bg-[var(--brand-primary-soft)] text-[var(--brand-primary)] shadow-sm sm:h-16 sm:w-16">
          <ClipboardList size={27} strokeWidth={1.9} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-[var(--brand-primary-soft)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--brand-primary)]"><Sparkles size={11} />{modeLabel} · Pengadaan</div>
          <h1 className="mt-2 truncate text-2xl font-black tracking-tight text-[var(--fg)] sm:text-3xl">RFQ Center</h1>
          <p className="mt-1 text-sm text-[var(--text-soft)]">Ringkasan kebutuhan, penawaran, kesepakatan, dan pelaksanaan.</p>
        </div>
      </div>
    </GlassCard>
  );
}
