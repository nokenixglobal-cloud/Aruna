//=============================================================================================
//apps\web\shared\base-features\rfq-center\execution-shared\components\RFQExecutionTimeline.tsx
//=============================================================================================

import { CalendarDays, Check, FileCheck2, LockKeyhole, RefreshCw } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import StatusPill from "@/components/ui/common/StatusPill";
import QuickAction from "@/components/ui/buttons/QuickAction";
import type { RFQExecutionDetail } from "../types/rfq-execution.types";
import { dateLabel, handoverLabel, milestoneApprovalLimit, milestoneLabel } from "../utils/rfq-execution.utils";

type Props = {
  detail: RFQExecutionDetail;
  scheduleMilestones: RFQExecutionDetail["milestones"];
  handoverMilestone: RFQExecutionDetail["milestones"][number] | null;
  stageApprovalCounts: Map<string, number>;
  milestoneViewStatuses: Map<string, string>;
  firstIncompleteStageIndex: number;
  handoverLocked: boolean;
  timelineStepCount: number;
  completedMilestones: number;
  selectedMilestoneId: string;
  activeProgressPanel: "REPORT" | "HANDOVER";
  saving: boolean;
  onSelectMilestone: (id: string) => void;
  onSelectHandover: () => void;
  onApprove: (id: string, approvedCount: number, approvalLimit: number) => void;
  onRequestRevision: (id: string) => void;
};

export default function RFQExecutionTimeline({ detail, scheduleMilestones, handoverMilestone, stageApprovalCounts, milestoneViewStatuses, firstIncompleteStageIndex, handoverLocked, timelineStepCount, completedMilestones, selectedMilestoneId, activeProgressPanel, saving, onSelectMilestone, onSelectHandover, onApprove, onRequestRevision }: Props) {
  const { reports, handover, permissions } = detail;
  const handoverReport = handoverMilestone ? reports.filter((report) => report.milestone_id === handoverMilestone.id).reduce<RFQExecutionDetail["reports"][number] | null>((latest, report) => !latest || new Date(report.created_at).getTime() > new Date(latest.created_at).getTime() ? report : latest, null) : null;
  return <GlassCard className="!rounded-3xl !p-5 sm:!p-6">
    <div className="mb-5 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--brand-primary)]/10 text-[var(--brand-primary)]"><CalendarDays size={18}/></span><div className="min-w-0 flex-1"><h3 className="font-bold">Jadwal dan progres</h3></div><span className="shrink-0 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] px-3 py-2 text-[10px] font-semibold text-[var(--text-soft)]">{completedMilestones}/{timelineStepCount} selesai</span></div>
    <div className="mb-4 flex items-center justify-between gap-3"><div><p className="text-xs font-bold">Tahapan pekerjaan</p><p className="text-[10px] text-[var(--text-soft)]">Pelaksanaan memerlukan 3 persetujuan; tahap lain 1. Tahap selanjutnya terbuka setelah persyaratannya terpenuhi.</p></div><div className="h-1.5 w-24 overflow-hidden rounded-full bg-[var(--surface-soft)]"><div className="h-full rounded-full bg-[var(--brand-primary)]" style={{ width: `${Math.round((completedMilestones / timelineStepCount) * 100)}%` }}/></div></div>
    <ol className="space-y-0">
      {scheduleMilestones.map((milestone, index) => {
        const stageReports = reports.filter((report) => report.milestone_id === milestone.id);
        const latestReport = stageReports.reduce<RFQExecutionDetail["reports"][number] | null>((latest, report) => !latest || new Date(report.created_at).getTime() > new Date(latest.created_at).getTime() ? report : latest, null);
        const approvedCount = stageApprovalCounts.get(milestone.id) ?? 0;
        const approvalLimit = milestoneApprovalLimit(milestone.title);
        const latestNeedsReview = Boolean(latestReport && !latestReport.review_status);
        const displayStatus = milestoneViewStatuses.get(milestone.id) ?? milestone.status;
        const completed = displayStatus === "COMPLETED";
        const isLocked = firstIncompleteStageIndex !== -1 && index > firstIncompleteStageIndex;
        const isSelected = selectedMilestoneId === milestone.id;
        return <li key={milestone.id} className="relative flex gap-3 pb-3">
          {index < scheduleMilestones.length && <span aria-hidden="true" className={`absolute left-[15px] top-8 h-[calc(100%-1rem)] w-0.5 ${completed ? "bg-[var(--success)]/55" : "bg-[var(--border-soft)]"}`}/>}
          <span className={`relative z-10 mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full border text-[10px] font-bold ${completed ? "border-[var(--success)] bg-[var(--success)] text-white" : isLocked ? "border-[var(--border-soft)] bg-[var(--surface-soft)] text-[var(--text-soft)]" : displayStatus === "SUBMITTED" ? "border-amber-500 bg-amber-500 text-white" : isSelected ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white" : "border-[var(--border-soft)] bg-[var(--card)] text-[var(--text-soft)]"}`}>{completed ? <Check size={14}/> : isLocked ? <LockKeyhole size={13}/> : String(index + 1).padStart(2, "0")}</span>
          <div className={`min-w-0 flex-1 rounded-xl px-3 py-2 transition ${isLocked ? "cursor-not-allowed bg-[var(--surface-soft)]/45 opacity-60" : isSelected ? "bg-[var(--brand-primary)]/5 ring-1 ring-[var(--brand-primary)]/25" : "hover:bg-[var(--surface-soft)]/50"}`}>
            <button type="button" disabled={isLocked} onClick={() => onSelectMilestone(milestone.id)} aria-label={isLocked ? `${milestone.title}, menunggu tahap sebelumnya disetujui` : `${permissions.isSupplier ? "Buat laporan untuk" : "Lihat laporan"} ${milestone.title}`} className={`w-full text-left outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]/40 ${isLocked ? "cursor-not-allowed" : "cursor-pointer"}`}>
              <div className="flex flex-wrap items-start justify-between gap-2"><h4 className={`text-sm font-bold ${isLocked ? "text-[var(--text-soft)]" : "text-[var(--fg)]"}`}>{milestone.title}</h4><StatusPill size="xs" label={isLocked ? "Menunggu tahap sebelumnya" : milestoneLabel[displayStatus] || displayStatus} color={completed ? "green" : isLocked ? "gray" : displayStatus === "IN_PROGRESS" ? "blue" : displayStatus === "SUBMITTED" ? "amber" : "gray"}/></div>
              <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">{milestone.description || "Tidak ada uraian tambahan."}</p>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-[var(--text-soft)]"><span>Tenggat: {dateLabel(milestone.due_date)}</span><span>{latestReport ? `Laporan terakhir: ${dateLabel(latestReport.created_at)}` : "Belum ada laporan"}</span><span className={approvedCount >= approvalLimit ? "font-semibold text-[var(--success)]" : ""}>Persetujuan {approvedCount}/{approvalLimit}</span></div>
              {completed && <p className="mt-1 text-[10px] font-semibold text-[var(--success)]">Laporan tahapan ini sudah selesai.</p>}
              {isLocked && <p className="mt-1 text-[10px] font-medium text-[var(--text-soft)]">Aktif setelah tahap sebelumnya disetujui selesai.</p>}
            </button>
            {permissions.isOwner && !isLocked && !completed && latestNeedsReview && <div className="mt-2 flex flex-wrap gap-2"><QuickAction label={approvalLimit > 1 ? `Setujui tahap (${approvedCount + 1}/${approvalLimit})` : "Setujui tahap"} icon={Check} variant="primary" size="sm" loading={saving} onClick={() => onApprove(milestone.id, approvedCount, approvalLimit)}/><QuickAction label="Minta Perbaikan" icon={RefreshCw} variant="secondary" size="sm" disabled={saving} className="!border-amber-500/30 !text-amber-700" onClick={() => onRequestRevision(milestone.id)}/></div>}
          </div>
        </li>;
      })}
      <li className="relative flex gap-3">
        <span className={`relative z-10 mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full border text-[10px] font-bold ${handover?.status === "ACCEPTED" ? "border-[var(--success)] bg-[var(--success)] text-white" : handoverLocked ? "border-[var(--border-soft)] bg-[var(--surface-soft)] text-[var(--text-soft)]" : handover?.status === "SUBMITTED" ? "border-amber-500 bg-amber-500 text-white" : activeProgressPanel === "HANDOVER" ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white" : "border-[var(--border-soft)] bg-[var(--card)] text-[var(--text-soft)]"}`}>{handover?.status === "ACCEPTED" ? <Check size={14}/> : handoverLocked ? <LockKeyhole size={13}/> : String(timelineStepCount).padStart(2, "0")}</span>
        <div className={`min-w-0 flex-1 rounded-xl px-3 py-2 transition ${handoverLocked ? "cursor-not-allowed bg-[var(--surface-soft)]/45 opacity-60" : activeProgressPanel === "HANDOVER" ? "bg-[var(--brand-primary)]/5 ring-1 ring-[var(--brand-primary)]/25" : "hover:bg-[var(--surface-soft)]/50"}`}>
          <button type="button" disabled={handoverLocked} onClick={onSelectHandover} aria-label={handoverLocked ? "Serah terima akhir menunggu seluruh tahapan disetujui" : "Buka serah terima akhir atau BAST"} className={`w-full text-left outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]/40 ${handoverLocked ? "cursor-not-allowed" : "cursor-pointer"}`}>
            <div className="flex flex-wrap items-start justify-between gap-2"><h4 className={`text-sm font-bold ${handoverLocked ? "text-[var(--text-soft)]" : "text-[var(--fg)]"}`}>Serah terima akhir (BAST)</h4><div className="flex items-center gap-2">{permissions.isOwner && handover && handover.status !== "ACCEPTED" && <span className="inline-flex items-center gap-1 text-[9px] font-semibold text-[var(--brand-primary)]"><FileCheck2 size={12}/>Periksa pengajuan</span>}<StatusPill size="xs" label={handoverLocked ? "Menunggu seluruh tahap selesai" : handover ? handoverLabel[handover.status] || handover.status : "Belum diajukan"} color={handover?.status === "ACCEPTED" ? "green" : handoverLocked ? "gray" : handover?.status === "REVISION_REQUIRED" ? "orange" : handover ? "amber" : "gray"}/></div></div>
            <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">{handoverMilestone?.description || "Pengajuan dan persetujuan hasil akhir pekerjaan."}</p>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-[var(--text-soft)]">{handoverMilestone?.due_date && <span>Tenggat: {dateLabel(handoverMilestone.due_date)}</span>}{handoverReport && <span>Laporan terakhir: {dateLabel(handoverReport.created_at)}</span>}{handover?.submitted_at && <span>Diajukan: {dateLabel(handover.submitted_at)}</span>}{handoverLocked && <span>Aktif setelah semua tahap pekerjaan disetujui.</span>}</div>
          </button>
        </div>
      </li>
    </ol>
  </GlassCard>;
}
