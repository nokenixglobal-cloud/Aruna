//==================================================================
//apps\web\app\profile\keamanan\components\SecuritySectionHeader.tsx
//==================================================================
import type { ReactNode } from "react";
import GlassCard from "@/components/ui/cards/GlassCard";

type SecuritySectionHeaderProps = {
  icon: ReactNode;
  title: string;
  description: string;
};

export default function SecuritySectionHeader({
  icon,
  title,
  description,
}: SecuritySectionHeaderProps) {
  return (
    <GlassCard className="!min-h-[144px] !p-5 sm:!min-h-[132px] sm:!p-6">
      <div className="flex h-full items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] text-[var(--brand-primary)]">
          {icon}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--brand-primary)]">
            Account Security
          </p>
          <h2 className="mt-1.5 text-base font-semibold tracking-tight text-[var(--fg)] sm:text-lg">
            {title}
          </h2>
          <p className="mt-1.5 max-w-none whitespace-normal text-sm leading-6 text-[var(--text-soft)] xl:whitespace-nowrap">
            {description}
          </p>
        </div>
      </div>
    </GlassCard>
  );
}
