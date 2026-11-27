//==================================================================================================
//apps\web\shared\base-features\rfq-center\execution-shared\components\RFQExecutionProgressPanel.tsx
//==================================================================================================

import { Download, FileCheck2, FileText, Gauge, Paperclip, RefreshCw, Send, ShieldCheck, Wrench, X, Check, ClipboardCheck } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import StatusPill from "@/components/ui/common/StatusPill";
import QuickAction from "@/components/ui/buttons/QuickAction";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import UploadGalleryField from "@/components/ui/forms/UploadGalleryField";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import type { RFQExecutionDetail } from "../types/rfq-execution.types";
import { mutateExecution } from "../services/rfq-execution.service";
import { useRFQExecutionWorkspace } from "../hooks/useRFQExecutionWorkspace";
import { dateLabel, handoverLabel, milestoneApprovalLimit, money } from "../utils/rfq-execution.utils";
import { fileHref } from "../../rfq-marketplace/utils/rfq-marketplace.utils";

type Workspace = ReturnType<typeof useRFQExecutionWorkspace>;

export default function RFQExecutionProgressPanel({ detail, workspace }: { detail: RFQExecutionDetail; workspace: Workspace }) {
  const { execution, permissions, milestones, reports, handover } = detail;
  const {
    saving, downloading, activeProgressPanel, reportFormOpen, formVersion, submitReport, reportTitle, selectedMilestone,
    reportMilestoneId, selectedStageReportLimitReached, selectedStageReportCount, selectedStageApprovalLimit,
    reportBody, setReportBody, reportProgress, setReportProgress, reportPhotos, setReportPhotos, reportDocuments,
    setReportDocuments, selectedStageNeedsRevision, selectedStageIsCompleted, selectedStagePendingReview,
    reportJustSubmittedTitle, setReportJustSubmittedTitle, setReportFormOpen, selectedMilestoneId, stageApprovalCounts,
    setError, setHandoverPhotos, handoverDocuments, setHandoverDocuments,
    review, revisionTarget, setRevisionTarget, setRevisionNote, revisionNote, submitRevisionNote, handoverFormOpen,
    setHandoverFormOpen, handoverSummary, setHandoverSummary, handoverConfirmed, setHandoverConfirmed,
    handoverPhotos, submitHandover, downloadBAST, approvedAddenda, approvedTimeChanges,
  } = workspace;
  const handoverImageAttachments = handover?.attachments?.filter((file) => file.mime_type?.startsWith("image/")) ?? [];
  return (        <GlassCard id="execution-progress-panel" className="!rounded-3xl !p-5 sm:!p-6"><div className="mb-4 flex items-center gap-3"><span className={`grid h-10 w-10 place-items-center rounded-xl ${activeProgressPanel === "HANDOVER" ? "bg-emerald-500/10 text-emerald-700" : "bg-cyan-500/10 text-cyan-700"}`}>{activeProgressPanel === "HANDOVER" ? <FileCheck2 size={18}/> : <Wrench size={18}/>}</span><div className="min-w-0 flex-1"><h3 className="font-bold">{activeProgressPanel === "HANDOVER" ? (permissions.isSupplier ? "Serah terima akhir / BAST" : "Pemeriksaan serah terima / BAST") : "Laporan progres"}</h3><p className="text-xs text-[var(--text-soft)]">{activeProgressPanel === "HANDOVER" ? (permissions.isSupplier ? "Ajukan hasil akhir pekerjaan untuk diperiksa pemilik RFQ." : "Tinjau pengajuan penyedia sebelum menutup SPK.") : permissions.isSupplier ? "Catat progres secara berkala untuk pemilik RFQ." : "Tinjau laporan progres dari penyedia."}</p></div></div>
          {activeProgressPanel === "REPORT" && permissions.isSupplier && reportFormOpen ? <form id="execution-report-form" key={`report-${formVersion}`} onSubmit={(e) => void submitReport(e)} className="space-y-2">
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/50 p-3">
                <p className="flex items-center gap-2 text-[10px] font-semibold text-[var(--text-soft)]"><FileText size={13} />Judul laporan otomatis</p>
                <p className="mt-1 text-sm font-bold text-[var(--fg)]">{reportTitle || "Pilih tahapan pekerjaan"}</p>
              </div>
              <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/50 p-3">
                <p className="flex items-center gap-2 text-[10px] font-semibold text-[var(--text-soft)]"><ClipboardCheck size={13} />Tahapan terkait</p>
                <div className="mt-1 flex items-center justify-between gap-2"><p className="text-sm font-bold text-[var(--fg)]">{selectedMilestone?.title || "Belum dipilih"}</p>{reportMilestoneId&&<span className={`shrink-0 text-[10px] font-semibold ${selectedStageReportLimitReached?"text-[var(--success)]":"text-[var(--text-soft)]"}`}>{selectedStageReportCount}/{selectedStageApprovalLimit} persetujuan</span>}</div>
              </div>
            </div>
            <input type="hidden" name="title" value={reportTitle} />
            <input type="hidden" name="milestone_id" value={reportMilestoneId} />
            {!reportMilestoneId && <p className="rounded-lg border border-dashed border-[var(--border-soft)] px-3 py-2 text-[11px] leading-5 text-[var(--text-soft)]">Klik item pada card Jadwal dan progres. Judul laporan dan tahapan akan terisi otomatis.</p>}
            {reportMilestoneId&&selectedStageReportLimitReached&&<p role="status" className="rounded-lg border border-[var(--success)]/20 bg-[var(--success)]/5 px-3 py-2 text-[11px] leading-5 text-[var(--success)]">Batas persetujuan tahapan ini sudah tercapai.</p>}
            <TextAreaInput label="Catatan progres" value={reportBody} onChange={setReportBody} required rows={3} placeholder="Pekerjaan yang dilakukan, kendala, dan rencana berikutnya" />
            <input type="hidden" name="body" value={reportBody} />
            <TextInput name="progress_percent" type="text" inputMode="decimal" format="decimal2" min={0} max={100} label="Progres keseluruhan (%)" value={reportProgress} onChange={(value) => { const normalized = value.replace(/,/g, "").trim(); if (!normalized) { setReportProgress(""); return; } const numeric = Number(normalized); if (Number.isFinite(numeric)) setReportProgress(numeric > 100 ? "100" : value); }} placeholder="0,00" suffix="%" iconLeft={<Gauge size={15} />} size="md" className="text-right tabular-nums" />
            <div className="space-y-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/30 p-3">
              <UploadGalleryField label="Foto bukti progres (opsional)" files={reportPhotos} onChange={(files) => { const validFiles = files.filter((file) => ["image/jpeg", "image/png", "image/webp"].includes(file.type) && file.size <= 2 * 1024 * 1024); setReportPhotos(validFiles.slice(0, Math.max(0, 8 - reportDocuments.length))); if (validFiles.length !== files.length) setError("Foto harus JPG, PNG, atau WebP dengan ukuran maksimal 2 MB per file."); }} maxFiles={Math.max(0, 8 - reportDocuments.length)} maxPreview={4} imageOnly disabled={saving} />
              <div className="space-y-2">
                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-[var(--border-soft)] bg-[var(--card)] px-3 py-2.5 text-xs text-[var(--text-soft)]"><Paperclip size={15} /><span className="flex-1">Dokumen bukti tambahan (opsional)</span><input type="file" multiple accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv" disabled={saving || reportPhotos.length >= 8} onChange={(event) => { const selected = Array.from(event.currentTarget.files ?? []); const validFiles = selected.filter((file) => file.size <= 2 * 1024 * 1024); const remaining = Math.max(0, 8 - reportPhotos.length); setReportDocuments(validFiles.slice(0, remaining)); if (validFiles.length !== selected.length) setError("Setiap dokumen bukti maksimal 2 MB."); }} className="max-w-[145px] text-[10px]" /></label>
                {reportDocuments.length > 0 && <ul className="space-y-1">{reportDocuments.map((file, index) => <li key={`${file.name}-${index}`} className="flex items-center gap-2 rounded-lg border border-[var(--border-soft)] bg-[var(--card)] px-2.5 py-1.5 text-[10px]"><Paperclip size={12} className="shrink-0 text-[var(--text-soft)]"/><span className="min-w-0 flex-1 truncate">{file.name}</span><button type="button" aria-label={`Hapus ${file.name}`} onClick={() => setReportDocuments((current) => current.filter((_, fileIndex) => fileIndex !== index))} className="rounded p-1 text-[var(--text-soft)] transition hover:bg-[var(--surface-soft)] hover:text-[var(--danger)]"><X size={13}/></button></li>)}</ul>}
                <p className="text-[10px] text-[var(--text-soft)]">Maksimal 8 file per laporan, ukuran tiap file maksimal 2 MB.</p>
              </div>
            </div>
            <QuickAction type="submit" label={selectedStageNeedsRevision?"Kirim laporan perbaikan":"Kirim laporan progres"} icon={Send} variant="primary" size="sm" loading={saving} disabled={!reportMilestoneId || !reportBody.trim() || selectedStageReportLimitReached || selectedStageIsCompleted || selectedStagePendingReview || saving} fullWidth />
          </form> : activeProgressPanel === "REPORT" && permissions.isSupplier ? <div role={reportJustSubmittedTitle ? "status" : undefined} className={`rounded-xl border p-4 text-xs leading-5 ${reportJustSubmittedTitle ? "border-emerald-500/25 bg-emerald-500/5 text-emerald-800" : "border-dashed border-[var(--border-soft)] text-[var(--text-soft)]"}`}>
            {reportJustSubmittedTitle&&<><p className="font-bold">Laporan terkirim</p><p className="mt-1">Laporan “{reportJustSubmittedTitle}” berhasil dikirim.</p></>}
            {reportMilestoneId&&selectedStageIsCompleted&&<p className="mt-1 font-semibold">Persetujuan tahap sudah lengkap ({selectedStageReportCount}/{selectedStageApprovalLimit}). Tahap berikutnya kini dapat dikerjakan.</p>}
            {reportMilestoneId&&selectedStagePendingReview&&<p className="mt-2 font-semibold">Laporan terkirim dan sedang menunggu pemeriksaan pemilik RFQ. Persetujuan saat ini {selectedStageReportCount}/{selectedStageApprovalLimit}.</p>}
            {reportMilestoneId&&!selectedStageIsCompleted&&!selectedStagePendingReview&&!selectedStageReportLimitReached&&<div className="mt-2 flex flex-wrap items-center justify-between gap-2"><p>{selectedStageNeedsRevision?"Laporan perlu diperbaiki.":reportJustSubmittedTitle?`Laporan terkirim · persetujuan ${selectedStageReportCount}/${selectedStageApprovalLimit}.`:`Tahap ini memerlukan ${selectedStageApprovalLimit} persetujuan; saat ini ${selectedStageReportCount}/${selectedStageApprovalLimit}.`}</p><QuickAction type="button" label={selectedStageNeedsRevision?"Kirim Laporan Perbaikan":"+ Laporan Progres"} icon={Send} variant="secondary" size="sm" onClick={()=>{setReportJustSubmittedTitle("");setReportProgress(String(execution.progress_percent ?? ""));setReportFormOpen(true);window.setTimeout(()=>document.getElementById("execution-report-form")?.scrollIntoView({behavior:"smooth",block:"center"}),0);}}/></div>}
            {!reportMilestoneId&&<p>Pilih tahapan pekerjaan pada jadwal untuk membuka formulir laporan. Formulir akan ditutup otomatis setelah laporan berhasil dikirim.</p>}
          </div> : activeProgressPanel === "REPORT" && permissions.isOwner ? <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/40 p-4 text-xs leading-5 text-[var(--text-soft)]">
            {selectedMilestoneId ? <><p className="font-semibold text-[var(--fg)]">{milestones.find((milestone) => milestone.id === selectedMilestoneId)?.title}</p><p className="mt-1">{reports.filter((report) => report.milestone_id === selectedMilestoneId).length ? `Tahapan ini memiliki ${reports.filter((report) => report.milestone_id === selectedMilestoneId).length} laporan dari penyedia; ${stageApprovalCounts.get(selectedMilestoneId) ?? 0}/${milestoneApprovalLimit(milestones.find((milestone) => milestone.id === selectedMilestoneId)?.title)} persetujuan tercatat. Semua laporan tetap tersedia di Riwayat pelaksanaan.` : "Tahapan ini belum memiliki laporan dari penyedia."}</p></> : <p>Pilih tahapan pada jadwal untuk melihat ringkasan laporannya. Penyedia mengirim laporan; Anda dapat meminta perbaikan atau menyetujui laporan di Riwayat pelaksanaan.</p>}
          </div> : activeProgressPanel === "REPORT" ? <div className="rounded-xl border border-dashed border-[var(--border-soft)] p-4 text-xs leading-5 text-[var(--text-soft)]">Penyedia mengirim pembaruan progres di sini. Pemilik RFQ dapat memeriksa setiap milestone dan memberi tanggapan.</div> : <div className="space-y-3">
            {handover ? <div className="rounded-2xl border border-[var(--border-soft)] p-4"><div className="flex items-center justify-between gap-2"><p className="text-sm font-bold">Pengajuan serah terima</p><StatusPill size="xs" label={handoverLabel[handover.status]||handover.status} color={handover.status==="ACCEPTED"?"green":handover.status==="REVISION_REQUIRED"?"orange":"amber"}/></div><p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-[var(--text-soft)]">{handover.summary}</p>{Boolean(handover.attachments?.length) && <div className="mt-3 space-y-2 border-t border-[var(--border-soft)] pt-3"><p className="text-[10px] font-bold text-[var(--fg)]">Bukti serah terima</p><div className="flex flex-wrap gap-2">{handover.attachments?.filter((file) => file.mime_type?.startsWith("image/")).map((file) => <a key={file.id} href={fileHref(file.file_url)} target="_blank" rel="noreferrer" title={file.original_name} className="h-16 w-16 overflow-hidden rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)]"><img src={fileHref(file.file_url)} alt={file.original_name} className="h-full w-full object-cover" /></a>)}</div>{handover.attachments?.filter((file) => !file.mime_type?.startsWith("image/")).map((file) => <a key={file.id} href={fileHref(file.file_url)} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-lg border border-[var(--border-soft)] bg-[var(--surface-soft)]/40 px-2.5 py-2 text-[10px] font-semibold text-[var(--fg)]"><Paperclip size={13} className="shrink-0 text-[var(--brand-primary)]"/><span className="min-w-0 flex-1 truncate">{file.original_name}</span><Download size={12} className="shrink-0 text-[var(--text-soft)]"/></a>)}</div>}{permissions.isOwner && handover.status === "SUBMITTED" && <div className="mt-3 space-y-3 border-t border-[var(--border-soft)] pt-3"><div className="flex flex-wrap gap-2"><QuickAction type="button" label="Setujui & tutup SPK" icon={Check} variant="primary" size="sm" loading={saving} onClick={() => void review(() => mutateExecution(execution.id, "handover/review", { status: "ACCEPTED" }), "Serah terima disetujui; pelaksanaan ditutup.")}/><QuickAction type="button" label={revisionTarget?.type === "HANDOVER" ? "Tutup formulir" : "Minta Perbaikan"} icon={RefreshCw} variant="secondary" size="sm" disabled={saving} className="!border-amber-500/30 !text-amber-700" onClick={() => { if (revisionTarget?.type === "HANDOVER") { setRevisionTarget(null); setRevisionNote(""); } else { setRevisionTarget({ type: "HANDOVER", id: execution.id }); setRevisionNote(""); } }}/></div>{revisionTarget?.type === "HANDOVER" && <form onSubmit={(event) => void submitRevisionNote(event)} className="space-y-2 rounded-xl border border-amber-500/25 bg-amber-500/5 p-3"><div><p className="text-xs font-bold text-[var(--fg)]">Minta perbaikan BAST</p><p className="mt-0.5 text-[10px] text-[var(--text-soft)]">Penyedia dapat memperbaiki dan mengajukan BAST kembali.</p></div><TextAreaInput label="Catatan perbaikan" value={revisionNote} onChange={setRevisionNote} required rows={3} placeholder="Jelaskan bagian yang perlu diperbaiki atau dilengkapi."/><div className="flex justify-end"><QuickAction type="submit" label="Kirim permintaan perbaikan" icon={Send} variant="primary" size="sm" loading={saving} disabled={!revisionNote.trim() || saving}/></div></form>}</div>}{permissions.isOwner && handover.status === "REVISION_REQUIRED" && <p className="mt-3 rounded-xl border border-amber-500/25 bg-amber-500/5 px-3 py-2 text-[10px] leading-5 text-amber-800">Permintaan perbaikan sudah dikirim. Menunggu pengajuan BAST ulang dari penyedia.</p>}{handover.status==="ACCEPTED"&&(permissions.isSupplier||permissions.isOwner)&&<QuickAction type="button" label={downloading ? "Menyiapkan BAST..." : "Unduh BAST (PDF)"} icon={Download} variant="secondary" size="sm" loading={downloading} onClick={()=>void downloadBAST()} className="mt-3"/>}</div> : permissions.isOwner ? <p className="rounded-xl border border-dashed border-[var(--border-soft)] p-4 text-xs leading-5 text-[var(--text-soft)]">Belum ada pengajuan BAST dari penyedia.</p> : null}
            {permissions.isSupplier && handover?.status !== "ACCEPTED" && <>
              {handover?.status === "REVISION_REQUIRED" && <QuickAction type="button" label={handoverFormOpen ? "Tutup formulir" : "Perbaiki pengajuan BAST"} icon={FileCheck2} variant="secondary" size="sm" onClick={() => setHandoverFormOpen((open) => !open)} />}
              {(!handover || handoverFormOpen) && <form key={`handover-${formVersion}`} onSubmit={(e)=>void submitHandover(e)} className="space-y-3">
                <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/40 p-3.5">
                  <div className="mb-2 flex items-center gap-2"><ShieldCheck size={15} className="text-[var(--brand-primary)]"/><p className="text-xs font-bold">Informasi SPK otomatis</p></div>
                  <div className="grid grid-cols-2 gap-x-5 gap-y-2.5 text-left sm:gap-x-8 sm:gap-y-3">
                    {[
                      ["Nomor SPK", execution.spk_number],
                      ["Tanggal SPK", dateLabel(execution.spk_date)],
                      ["Pekerjaan", execution.rfq_title],
                      ["Pemilik RFQ", execution.owner_name],
                      ["Penyedia", execution.supplier_name],
                      ["Nilai SPK", money(execution.grand_total)],
                    ].map(([label, value]) => <div key={label} className={`min-w-0 text-left ${label === "Pekerjaan" ? "col-span-2" : ""}`}>
                      <p className="text-[9px] font-medium text-[var(--text-soft)] sm:text-[10px]">{label}</p>
                      <p className="mt-0.5 break-words text-[11px] font-semibold leading-4 text-[var(--fg)] sm:text-xs">{value}</p>
                    </div>)}
                    {handover && <div className="min-w-0 text-left">
                      <p className="text-[9px] font-medium text-[var(--text-soft)] sm:text-[10px]">Tanggal pengajuan BAST</p>
                      <p className="mt-0.5 break-words text-[11px] font-semibold leading-4 text-[var(--fg)] sm:text-xs">{dateLabel(handover.submitted_at)}</p>
                    </div>}
                    <div className="min-w-0 text-left">
                      <p className="text-[9px] font-medium text-[var(--text-soft)] sm:text-[10px]">Target selesai</p>
                      <p className="mt-0.5 break-words text-[11px] font-semibold leading-4 text-[var(--fg)] sm:text-xs">{dateLabel(execution.target_end_date)}</p>
                    </div>
                  </div>
                  {(approvedAddenda.length > 0 || approvedTimeChanges.length > 0) && <div className="mt-3 space-y-2 border-t border-[var(--border-soft)] pt-2.5">
                    <div className="flex items-center gap-2"><FileText size={13} className="text-[var(--brand-primary)]"/><p className="text-[10px] font-bold text-[var(--fg)]">Addendum disetujui</p></div>
                    {approvedAddenda.map((item) => <div key={item.id} className="border-b border-[var(--border-soft)]/70 py-1.5 text-left last:border-0">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5"><p className="text-[10px] font-semibold text-[var(--fg)]">{item.addendum_number} · {item.title}</p><span className="text-[9px] text-[var(--text-soft)]">{dateLabel(item.accepted_at ?? item.responded_at ?? item.created_at)}</span></div>
                      <div className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-[9px] sm:text-[10px]"><span><span className="text-[var(--text-soft)]">Perubahan nilai: </span><span className="font-semibold tabular-nums">{Number(item.grand_total_delta) > 0 ? "+" : ""}{money(item.grand_total_delta)}</span></span>{item.new_total != null && <span><span className="text-[var(--text-soft)]">Nilai SPK baru: </span><span className="font-semibold tabular-nums">{money(item.new_total)}</span></span>}</div>
                      {item.reason && <p className="mt-0.5 text-[9px] leading-4 text-[var(--text-soft)]">{item.reason}</p>}
                    </div>)}
                    {approvedTimeChanges.map((item) => <div key={item.id} className="border-b border-[var(--border-soft)]/70 py-1.5 text-left last:border-0">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5"><p className="text-[10px] font-semibold text-[var(--fg)]">Perpanjangan waktu pelaksanaan</p><span className="text-[9px] text-[var(--text-soft)]">{dateLabel(item.created_at)}</span></div>
                      <p className="mt-1 text-[9px] leading-4 text-[var(--text-soft)] sm:text-[10px]">Target selesai: {dateLabel(item.current_target_end_date)} → {dateLabel(item.proposed_target_end_date)}{item.extension_days ? ` · tambah ${item.extension_days} hari` : ""}{item.response_note ? ` · ${item.response_note}` : ""}</p>
                    </div>)}
                  </div>}
                </div>
                <TextAreaInput label="Ringkasan hasil pekerjaan" value={handoverSummary} onChange={setHandoverSummary} required rows={4} placeholder="Jelaskan hasil yang telah diselesaikan, barang/dokumen yang diserahkan, dan kesesuaiannya dengan ruang lingkup SPK." />
                <div className="space-y-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/30 p-3">
                  <UploadGalleryField label="Foto bukti hasil pekerjaan (opsional)" files={handoverPhotos} onChange={(files) => { const validFiles = files.filter((file) => ["image/jpeg", "image/png", "image/webp"].includes(file.type) && file.size <= 2 * 1024 * 1024); setHandoverPhotos(validFiles.slice(0, Math.max(0, 8 - handoverDocuments.length))); if (validFiles.length !== files.length) setError("Foto bukti harus JPG, PNG, atau WebP dengan ukuran maksimal 2 MB per file."); }} maxFiles={Math.max(0, 8 - handoverDocuments.length)} maxPreview={4} imageOnly disabled={saving} />
                  <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-[var(--border-soft)] bg-[var(--card)] px-3 py-2.5 text-xs text-[var(--text-soft)]"><Paperclip size={15} /><span className="flex-1">Dokumen bukti serah terima (opsional)</span><input type="file" multiple accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv" disabled={saving || handoverPhotos.length >= 8} onChange={(event) => { const selected = Array.from(event.currentTarget.files ?? []); const validFiles = selected.filter((file) => file.size <= 2 * 1024 * 1024); const remaining = Math.max(0, 8 - handoverPhotos.length); setHandoverDocuments(validFiles.slice(0, remaining)); if (validFiles.length !== selected.length) setError("Setiap dokumen bukti maksimal 2 MB."); }} className="max-w-[145px] text-[10px]" /></label>
                  {handoverDocuments.length > 0 && <ul className="space-y-1">{handoverDocuments.map((file, index) => <li key={`${file.name}-${index}`} className="flex items-center gap-2 rounded-lg border border-[var(--border-soft)] bg-[var(--card)] px-2.5 py-1.5 text-[10px]"><Paperclip size={12} className="shrink-0 text-[var(--text-soft)]"/><span className="min-w-0 flex-1 truncate">{file.name}</span><button type="button" aria-label={`Hapus ${file.name}`} onClick={() => setHandoverDocuments((current) => current.filter((_, fileIndex) => fileIndex !== index))} className="rounded p-1 text-[var(--text-soft)] hover:text-[var(--danger)]"><X size={13}/></button></li>)}</ul>}
                  <p className="text-[10px] text-[var(--text-soft)]">Maksimal 8 lampiran gabungan, 2 MB per file. Tanggal pengajuan dicatat otomatis saat dikirim.</p>
                </div>
                <div className="rounded-2xl border border-[var(--brand-primary)]/25 bg-gradient-to-br from-[var(--brand-primary-soft)]/70 via-[var(--card)] to-[var(--surface-soft)] p-3.5 sm:p-4">
                  <div className="flex items-start gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--brand-primary)]/10 text-[var(--brand-primary)]"><ShieldCheck size={17}/></span>
                    <div className="min-w-0 pt-0.5">
                      <p className="text-xs font-bold text-[var(--fg)]">Konfirmasi penyelesaian pekerjaan</p>
                      <p className="mt-0.5 text-[10px] leading-4 text-[var(--text-soft)]">Pastikan pekerjaan sudah sesuai SPK dan siap diperiksa sebelum mengajukan BAST.</p>
                    </div>
                  </div>
                  <div className="mt-3 rounded-xl border border-[var(--border-soft)] bg-[var(--card)]/80 px-1">
                    <CheckboxFilterItem
                      label="Saya menyatakan pekerjaan telah diselesaikan sesuai ruang lingkup dan ketentuan SPK, serta siap diperiksa oleh pemilik RFQ."
                      checked={handoverConfirmed}
                      onChange={setHandoverConfirmed}
                      size="sm"
                      fullWidth
                      disabled={saving}
                    />
                  </div>
                </div>
                <QuickAction type="submit" label="Ajukan BAST" icon={Check} variant="primary" size="sm" loading={saving} disabled={!handoverSummary.trim() || !handoverConfirmed || saving} fullWidth />
              </form>}
            </>}
          </div>}
        </GlassCard>
  );
}
