//===========================================================
//apps\web\app\admin\approvals\[id]\components\DetailRows.tsx
//===========================================================
import { displayValue } from "../utils/approval-detail.utils";

export default function DetailRows({ entries }: { entries: Array<[string, unknown]> }) {
  const visible = entries.filter(([, value]) => value !== null && value !== undefined && value !== "");
  if (!visible.length) {
    return <p className="rounded-xl bg-[var(--surface-soft)] p-4 text-sm text-[var(--text-soft)]">Informasi belum tersedia.</p>;
  }

  return (
    <dl className="grid gap-3 rounded-2xl bg-[var(--surface-soft)] p-4 sm:grid-cols-[minmax(130px,0.7fr)_1.3fr]">
      {visible.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="text-xs text-[var(--text-soft)]">{label}</dt>
          <dd className="min-w-0 break-words text-sm font-semibold text-[var(--fg)]">{displayValue(value, label)}</dd>
        </div>
      ))}
    </dl>
  );
}
