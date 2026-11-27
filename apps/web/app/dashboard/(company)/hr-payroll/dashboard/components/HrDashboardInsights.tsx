import Link from "next/link";
import { AlertTriangle, ArrowRight, CheckCircle2, FileClock, FileWarning } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import type { HrDashboardData } from "../types/hrDashboard";

export function HrDashboardInsights({ data }: { data: HrDashboardData }) {
  const pending = data.requests.filter((row) => ["pending", "waiting", "menunggu"].includes(row.approval_status.toLowerCase())).length;
  const pendingMutations = data.mutations.filter((row) => ["pending", "waiting", "menunggu"].includes(row.status.toLowerCase())).length;
  const expiring = data.contracts?.expiring ?? 0;
  const incomplete = Math.max(0, (data.payroll?.employee_count ?? 0) - (data.payroll?.ready_count ?? 0));
  const hasAlerts = pending > 0 || pendingMutations > 0 || expiring > 0 || incomplete > 0;

  return (
    <GlassCard className="p-4 sm:p-5">
      <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--fg)]">
        {hasAlerts ? <AlertTriangle size={17} className="text-[var(--warning)]" /> : <CheckCircle2 size={17} className="text-emerald-600" />}
        Perhatian & Insight
      </div>
      {!hasAlerts ? (
        <p className="text-sm text-[var(--text-soft)]">Tidak ada hal prioritas yang perlu ditindaklanjuti dari data HR periode ini.</p>
      ) : (
        <ul className="space-y-2.5">
          {pending > 0 && <li className="flex items-start gap-2 text-sm text-[var(--text-soft)]"><FileClock size={15} className="mt-0.5 shrink-0 text-amber-600" /><span><strong className="text-[var(--fg)]">{pending} pengajuan</strong> menunggu keputusan.</span><Link className="ml-auto inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--brand-primary)]" href="/dashboard/hr-payroll/absensi-cuti">Tinjau <ArrowRight size={13} /></Link></li>}
          {pendingMutations > 0 && <li className="flex items-start gap-2 text-sm text-[var(--text-soft)]"><FileClock size={15} className="mt-0.5 shrink-0 text-amber-600" /><span><strong className="text-[var(--fg)]">{pendingMutations} mutasi</strong> menunggu keputusan.</span><Link className="ml-auto inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--brand-primary)]" href="/dashboard/hr-payroll/mutasi-karyawan">Tinjau <ArrowRight size={13} /></Link></li>}
          {expiring > 0 && <li className="flex items-start gap-2 text-sm text-[var(--text-soft)]"><FileWarning size={15} className="mt-0.5 shrink-0 text-amber-600" /><span><strong className="text-[var(--fg)]">{expiring} kontrak</strong> mendekati tanggal berakhir.</span><Link className="ml-auto inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--brand-primary)]" href="/dashboard/hr-payroll/kontrak-dokumen">Lihat <ArrowRight size={13} /></Link></li>}
          {incomplete > 0 && <li className="flex items-start gap-2 text-sm text-[var(--text-soft)]"><AlertTriangle size={15} className="mt-0.5 shrink-0 text-amber-600" /><span><strong className="text-[var(--fg)]">{incomplete} karyawan</strong> perlu dilengkapi pada pengaturan payroll.</span><Link className="ml-auto inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--brand-primary)]" href="/dashboard/hr-payroll/payroll-gaji">Periksa <ArrowRight size={13} /></Link></li>}
        </ul>
      )}
    </GlassCard>
  );
}
