import { Banknote, ClipboardClock, UserRoundCheck, UsersRound } from "lucide-react";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import type { HrDashboardSummary as Summary } from "../types/hrDashboard";
import { formatRupiah } from "../utils/hrDashboard";

export function HrDashboardSummary({ summary, loading = false }: { summary: Summary; loading?: boolean }) {
  const value = (current: number | string) => loading ? "—" : current;
  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      <SummaryCard icon={UsersRound} title="Total Karyawan" value={value(summary.totalEmployees)} accent="blue" description="Seluruh data manpower" />
      <SummaryCard icon={UserRoundCheck} title="Karyawan Aktif" value={value(summary.activeEmployees)} accent="emerald" description="Status kepegawaian aktif" />
      <SummaryCard icon={ClipboardClock} title="Pengajuan Menunggu" value={value(summary.pendingRequests)} accent="amber" description="Izin, cuti, dan lembur" />
      <SummaryCard icon={Banknote} title="Estimasi Bruto" value={loading ? "—" : formatRupiah(summary.estimatedGross)} accent="primary" description="Pratinjau payroll bulan ini" />
    </div>
  );
}
