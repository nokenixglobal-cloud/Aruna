import Link from "next/link";
import { ArrowRight, Building2 } from "lucide-react";

import type { DashboardUnit } from "@/app/dashboard/_core/types";
import GlassCard from "@/components/ui/cards/GlassCard";

type UnitListCardProps = {
  units: DashboardUnit[];
  loading: boolean;
};

export default function UnitListCard({ units, loading }: UnitListCardProps) {
  return (
    <GlassCard className="p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold">Unit usaha</p>
          <p className="mt-1 text-xs text-[var(--text-soft)]">
            Akses dashboard masing-masing unit.
          </p>
        </div>
        <Building2 size={18} className="text-[var(--primary)]" />
      </div>

      {loading ? (
        <div className="mt-5 space-y-3">
          {[1, 2].map((item) => (
            <div key={item} className="h-14 animate-pulse rounded-xl bg-[var(--surface-soft)]" />
          ))}
        </div>
      ) : units.length ? (
        <div className="mt-4 max-h-[300px] space-y-2 overflow-y-auto pr-1">
          {units.map((unit) => (
            <Link
              key={unit.id}
              href={`/dashboard/${unit.id}`}
              className="group flex items-center gap-3 rounded-xl border border-[var(--border-soft)] p-3 transition hover:border-[var(--primary)]/40 hover:bg-[var(--surface-soft)]"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--primary)]/10 text-[var(--primary)]">
                <Building2 size={16} />
              </span>
              <span className="min-w-0 flex-1 truncate text-sm font-semibold">
                {unit.nama_unit || "Unit usaha"}
              </span>
              <ArrowRight size={15} className="shrink-0 text-[var(--text-soft)] transition group-hover:translate-x-0.5" />
            </Link>
          ))}
        </div>
      ) : (
        <div className="mt-5 rounded-xl border border-dashed border-[var(--border-soft)] p-5 text-center text-xs text-[var(--text-soft)]">
          Belum ada unit usaha yang terhubung ke akun ini.
        </div>
      )}
    </GlassCard>
  );
}
