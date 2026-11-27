//============================================================================================
//apps\web\shared\base-features\rfq-center\execution-shared\components\RFQExecutionHistory.tsx
//============================================================================================

import type { FormEvent } from "react";
import { Download, Image as ImageIcon, Paperclip, Send, ShieldCheck, X } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import StatusPill from "@/components/ui/common/StatusPill";
import QuickAction from "@/components/ui/buttons/QuickAction";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import type { RFQExecutionDetail } from "../types/rfq-execution.types";
import type { RFQExecutionRevisionTarget } from "../hooks/useRFQExecutionWorkspace";
import { dateLabel, handoverLabel } from "../utils/rfq-execution.utils";
import { fileHref } from "../../rfq-marketplace/utils/rfq-marketplace.utils";

type Props = {
  detail: RFQExecutionDetail;
  revisionTarget: RFQExecutionRevisionTarget;
  revisionNote: string;
  saving: boolean;
  onRevisionNoteChange: (value: string) => void;
  onCancelRevision: () => void;
  onSubmitRevision: (event: FormEvent<HTMLFormElement>) => void;
};

export default function RFQExecutionHistory({ detail, revisionTarget, revisionNote, saving, onRevisionNoteChange, onCancelRevision, onSubmitRevision }: Props) {
  const { execution, milestones, reports, handover, permissions } = detail;
  const milestoneOrder = new Map(milestones.map((milestone) => [milestone.id, Number(milestone.sort_order ?? 0)]));
  const historyReports = [...reports].sort((left, right) => {
    const leftOrder = left.milestone_id ? milestoneOrder.get(left.milestone_id) ?? Number.MAX_SAFE_INTEGER : Number.MAX_SAFE_INTEGER;
    const rightOrder = right.milestone_id ? milestoneOrder.get(right.milestone_id) ?? Number.MAX_SAFE_INTEGER : Number.MAX_SAFE_INTEGER;
    return leftOrder - rightOrder || new Date(left.created_at).getTime() - new Date(right.created_at).getTime();
  });
  const handoverImages = handover?.attachments?.filter((file) => file.mime_type?.startsWith("image/")) ?? [];
  const handoverDocuments = handover?.attachments?.filter((file) => !file.mime_type?.startsWith("image/")) ?? [];

  return <GlassCard id="execution-report-history" className="!rounded-3xl !p-5 sm:!p-6">
    <div className="mb-4 flex items-center gap-3">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--brand-primary)]/10 text-[var(--brand-primary)]"><ShieldCheck size={18}/></span>
      <div className="min-w-0 flex-1"><h3 className="font-bold">Riwayat pelaksanaan</h3><p className="text-xs text-[var(--text-soft)]">Jejak progres, pemeriksaan, dan serah terima.</p></div>
    </div>
    {historyReports.length || handover ? <ol className="space-y-2">
      {historyReports.map((report, index) => {
        const imageAttachments = report.attachments?.filter((file) => file.mime_type?.startsWith("image/")) ?? [];
        const documentAttachments = report.attachments?.filter((file) => !file.mime_type?.startsWith("image/")) ?? [];
        const reviewLabel = report.review_status === "COMPLETED" ? "Disetujui" : report.review_status === "REVISION_REQUIRED" ? "Minta perbaikan" : report.review_status ? "Sudah diperiksa" : "Menunggu pemeriksaan";
        const reviewText = report.review_note || (report.review_status === "COMPLETED" ? "Laporan disetujui." : report.review_status === "REVISION_REQUIRED" ? "Laporan perlu diperbaiki oleh penyedia." : report.review_status ? "Pemeriksaan telah dicatat." : "Menunggu pemeriksaan pemilik RFQ.");
        return <li key={report.id} className="grid grid-cols-[auto_auto_minmax(0,1fr)] items-start gap-2.5 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/25 p-3 sm:gap-4 sm:p-3.5">
          <span className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[var(--brand-primary)]/10 text-[10px] font-bold text-[var(--brand-primary)]">{index + 1}</span>
          <div className="flex w-16 shrink-0 flex-col gap-1.5 sm:w-[76px]">
            {imageAttachments.length ? imageAttachments.slice(0, 2).map((file) => <a key={file.id} href={fileHref(file.file_url)} target="_blank" rel="noreferrer" title={file.original_name} className="group h-16 w-16 overflow-hidden rounded-xl border border-[var(--border-soft)] bg-[var(--card)] sm:h-[76px] sm:w-[76px]"><img src={fileHref(file.file_url)} alt={file.original_name} className="h-full w-full object-cover transition group-hover:scale-105"/></a>) : <span className="grid h-16 w-16 place-items-center rounded-xl border border-dashed border-[var(--border-soft)] bg-[var(--card)] text-[var(--text-soft)] sm:h-[76px] sm:w-[76px]"><ImageIcon size={17}/></span>}
            {imageAttachments.length > 2 && <span className="text-center text-[9px] font-semibold text-[var(--text-soft)]">+{imageAttachments.length - 2} foto</span>}
          </div>
          <div className="min-w-0">
            <div className="flex min-w-0 items-center gap-2"><p className="min-w-0 flex-1 truncate text-xs font-bold">{report.milestone_id ? milestones.find((milestone) => milestone.id === report.milestone_id)?.title ?? report.title : report.title}</p>{report.progress_percent != null && <span className="shrink-0 rounded-lg bg-[var(--brand-primary)]/10 px-2 py-1 text-[10px] font-bold tabular-nums text-[var(--brand-primary)]">{report.progress_percent}%</span>}</div>
            <div className="mt-2 space-y-1.5">
              <div className="grid min-w-0 gap-1 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start sm:gap-3"><p className="min-w-0 text-[11px] leading-5"><span className="mr-1 font-bold text-[var(--fg)]">{execution.supplier_name}:</span><span className="whitespace-pre-wrap text-[var(--text-soft)]">{report.body}</span></p><span className="shrink-0 text-left text-[10px] text-[var(--text-soft)] sm:pt-0.5 sm:text-right">{dateLabel(report.created_at)}</span></div>
              <div className="grid min-w-0 gap-1 border-t border-[var(--border-soft)]/70 pt-1.5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start sm:gap-3"><p className="min-w-0 text-[11px] leading-5"><span className="mr-1 font-bold text-[var(--brand-primary)]">{execution.owner_name}:</span><span className={report.review_status === "REVISION_REQUIRED" ? "text-amber-700" : "text-[var(--text-soft)]"}>{reviewText}</span><span className="ml-1.5 text-[9px] font-semibold text-[var(--text-soft)]">{reviewLabel}</span></p><span className="shrink-0 text-left text-[10px] text-[var(--text-soft)] sm:pt-0.5 sm:text-right">{report.reviewed_at ? dateLabel(report.reviewed_at) : "—"}</span></div>
            </div>
            {documentAttachments.length > 0 && <div className="mt-2 flex flex-wrap gap-1.5">{documentAttachments.map((file) => <a key={file.id} href={fileHref(file.file_url)} target="_blank" rel="noreferrer" title={file.original_name} className="inline-flex max-w-full items-center gap-1 rounded-lg border border-[var(--border-soft)] bg-[var(--card)] px-2 py-1 text-[10px] font-medium text-[var(--brand-primary)]"><Paperclip size={11}/><span className="max-w-[220px] truncate">{file.original_name}</span></a>)}</div>}
          </div>
        </li>;
      })}
      {handover && <li className="grid grid-cols-[auto_auto_minmax(0,1fr)] items-start gap-2.5 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/25 p-3 sm:gap-4 sm:p-3.5">
        <span className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[var(--brand-primary)]/10 text-[10px] font-bold text-[var(--brand-primary)]">{historyReports.length + 1}</span>
        {handoverImages.length ? <a href={fileHref(handoverImages[0].file_url)} target="_blank" rel="noreferrer" title={handoverImages[0].original_name} className="block h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-[var(--border-soft)] bg-[var(--card)] sm:h-[76px] sm:w-[76px]"><img src={fileHref(handoverImages[0].file_url)} alt={handoverImages[0].original_name} className="h-full w-full object-cover"/></a> : <span className="grid h-16 w-16 shrink-0 place-items-center rounded-xl border border-dashed border-[var(--border-soft)] bg-[var(--card)] text-[var(--text-soft)] sm:h-[76px] sm:w-[76px]"><ImageIcon size={17}/></span>}
        <div className="min-w-0"><div className="flex items-center justify-between gap-2"><p className="truncate text-xs font-bold">Serah terima akhir (BAST)</p><StatusPill size="xs" label={handoverLabel[handover.status] || handover.status} color={handover.status === "ACCEPTED" ? "green" : handover.status === "REVISION_REQUIRED" ? "orange" : "amber"}/></div>
          <div className="mt-2 space-y-1.5"><div className="grid min-w-0 gap-1 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start sm:gap-3"><p className="min-w-0 text-[11px] leading-5"><span className="mr-1 font-bold text-[var(--fg)]">{execution.supplier_name}:</span><span className="whitespace-pre-wrap text-[var(--text-soft)]">{handover.summary}</span></p><span className="shrink-0 text-[10px] text-[var(--text-soft)] sm:text-right">{dateLabel(handover.submitted_at)}</span></div>
            <div className="grid min-w-0 gap-1 border-t border-[var(--border-soft)]/70 pt-1.5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start sm:gap-3"><p className="min-w-0 text-[11px] leading-5"><span className="mr-1 font-bold text-[var(--brand-primary)]">{execution.owner_name}:</span><span className="text-[var(--text-soft)]">{handover.review_note || (handover.status === "ACCEPTED" ? "Serah terima disetujui." : handover.status === "REVISION_REQUIRED" ? "Permintaan perbaikan menunggu tindak lanjut penyedia." : "Menunggu pemeriksaan.")}</span><span className="ml-1.5 text-[9px] font-semibold text-[var(--text-soft)]">{handover.status === "ACCEPTED" ? "Disetujui" : handover.status === "REVISION_REQUIRED" ? "Minta perbaikan" : "Menunggu pemeriksaan"}</span></p><span className="shrink-0 text-[10px] text-[var(--text-soft)] sm:text-right">{handover.reviewed_at ? dateLabel(handover.reviewed_at) : "—"}</span></div>
          </div>
          {handoverDocuments.length > 0 && <div className="mt-2 flex flex-wrap gap-1.5">{handoverDocuments.map((file) => <a key={file.id} href={fileHref(file.file_url)} target="_blank" rel="noreferrer" className="inline-flex max-w-full items-center gap-1 rounded-lg border border-[var(--border-soft)] bg-[var(--card)] px-2 py-1 text-[10px] font-medium text-[var(--brand-primary)]"><Download size={11}/><span className="max-w-[220px] truncate">{file.original_name}</span></a>)}</div>}
        </div>
      </li>}
    </ol> : <p className="rounded-xl border border-dashed border-[var(--border-soft)] p-4 text-xs text-[var(--text-soft)]">Belum ada aktivitas.</p>}
    {permissions.isOwner && revisionTarget?.type === "MILESTONE" && <form onSubmit={onSubmitRevision} className="mt-4 space-y-3 rounded-2xl border border-amber-500/25 bg-amber-500/5 p-4">
      <div><p className="text-xs font-bold text-[var(--fg)]">Minta perbaikan laporan</p><p className="mt-1 text-[11px] text-[var(--text-soft)]">Untuk tahap: {milestones.find((milestone) => milestone.id === revisionTarget.id)?.title ?? "Tahapan pekerjaan"}. Permintaan ini belum dihitung sebagai persetujuan tahap.</p></div>
      <TextAreaInput label="Catatan perbaikan" value={revisionNote} onChange={onRevisionNoteChange} required rows={3} placeholder="Jelaskan bagian laporan atau pekerjaan yang perlu diperbaiki." />
      <div className="flex flex-wrap justify-end gap-2"><QuickAction type="button" label="Batal" icon={X} variant="secondary" size="sm" disabled={saving} onClick={onCancelRevision} /><QuickAction type="submit" label="Kirim permintaan perbaikan" icon={Send} variant="primary" size="sm" loading={saving} disabled={!revisionNote.trim() || saving} /></div>
    </form>}
  </GlassCard>;
}
