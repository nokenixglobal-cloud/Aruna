import type { LucideIcon } from "lucide-react";

type Props = {
  icon: LucideIcon;
  label: string;
  value?: string | null;
};

export default function MutasiDetailRow({ icon: Icon, label, value }: Props) {
  return (
    <div className="grid grid-cols-[34px_minmax(100px,0.7fr)_12px_minmax(0,1.3fr)] items-center gap-2 border-b border-[var(--border-soft)] py-3 last:border-b-0">
      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)]">
        <Icon size={15} aria-hidden="true" />
      </span>
      <span className="text-xs font-medium text-[var(--text-soft)]">{label}</span>
      <span className="text-xs text-[var(--text-soft)]">:</span>
      <span className="break-words text-sm font-semibold text-[var(--fg)]">{value?.trim() || "—"}</span>
    </div>
  );
}
