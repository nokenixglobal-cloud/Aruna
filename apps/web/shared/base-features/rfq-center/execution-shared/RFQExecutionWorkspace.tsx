//=========================================================================
//apps\web\shared\base-features\rfq-center\pelaksanaan\RFQExecutionPage.tsx
//=========================================================================

"use client";

import Link from "next/link";
import { ArrowLeft, Building2, CalendarDays, Check, ClipboardCheck, Clock3, FileCheck2, FileText, Gauge, HardHat, Image as ImageIcon, LoaderCircle } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import PageHeader from "@/components/ui/common/PageHeader";
import StatusPill from "@/components/ui/common/StatusPill";
import type { RFQMode } from "../rfq-create/types/rfq.types";
import { respondChange, reviewMilestone } from "./services/rfq-execution.service";
import { useRFQExecutionWorkspace, type RFQExecutionRole } from "./hooks/useRFQExecutionWorkspace";
import { dateLabel, money, statusColor, statusLabel } from "./utils/rfq-execution.utils";
import ExecutionAddendaPanel from "../pelaksanaan/components/ExecutionAddendaPanel";
import ProgressAddendaPanel from "../pantauan-progres/components/ProgressAddendaPanel";
import { fileHref } from "../rfq-marketplace/utils/rfq-marketplace.utils";
import RFQExecutionHistory from "./components/RFQExecutionHistory";
import RFQExecutionTimeline from "./components/RFQExecutionTimeline";
import RFQExecutionProgressPanel from "./components/RFQExecutionProgressPanel";

export type { RFQExecutionRole } from "./hooks/useRFQExecutionWorkspace";

export default function RFQExecutionPage({ mode, basePath, executionId, viewRole = "SUPPLIER", completedOnly = false }: { mode: RFQMode; basePath: string; executionId?: string; viewRole?: RFQExecutionRole; completedOnly?: boolean }) {
  const workspace = useRFQExecutionWorkspace({ mode, executionId, viewRole, completedOnly });
  const {
    roleItems, visibleItems, detail, loading, saving, downloading, error, notice,
    selectedMilestoneId, revisionTarget, setRevisionTarget, revisionNote, setRevisionNote, submitRevisionNote,
    createChangeRequest, review, createAddendum, respondAddendum, downloadAddendum,
    handoverMilestone, scheduleMilestones, stageApprovalCounts, milestoneViewStatuses, firstIncompleteStageIndex,
    handoverLocked, timelineStepCount, completedMilestones, activeProgressPanel, selectMilestone, selectHandover,
  } = workspace;
  if (loading) return <div className="grid min-h-[35vh] place-items-center text-sm text-[var(--text-soft)]"><LoaderCircle className="mr-2 inline animate-spin" size={18} />Memuat pelaksanaan RFQ...</div>;
  if (error && !detail && !executionId) return <GlassCard role="alert" className="!rounded-3xl !p-6 text-sm text-red-600">{error}</GlassCard>;

  if (!executionId) return <div className="space-y-5">
    <PageHeader title={viewRole === "OWNER" ? "Pantauan Progres" : completedOnly ? "Riwayat Pelaksanaan Selesai" : "Pelaksanaan SPK"} subtitle={viewRole === "OWNER" ? "Pantau progres, perubahan, dan serah terima pekerjaan dari RFQ yang Anda terbitkan." : completedOnly ? "Riwayat pekerjaan yang telah diserahterimakan dan ditutup." : "Kelola pekerjaan dan pemenuhan SPK yang Anda laksanakan sebagai penyedia."} icon={Gauge} />
    {error && <p role="alert" className="rounded-xl border border-red-500/20 bg-red-500/5 p-3 text-sm text-red-600">{error}</p>}
    <div className="grid gap-3 sm:grid-cols-3">
      {[
        {
          label: "Total SPK",
          value: roleItems.length,
          icon: FileCheck2,
          description: "Jumlah seluruh SPK di ruang kerja ini.",
        },
        {
          label: "Sedang berjalan",
          value: roleItems.filter((item) => !["COMPLETED", "CANCELLED"].includes(item.status)).length,
          icon: Gauge,
          description: "Belum selesai atau dibatalkan.",
        },
        {
          label: "Selesai",
          value: roleItems.filter((item) => item.status === "COMPLETED").length,
          icon: Check,
          description: "Berstatus selesai.",
        },
      ].map(({ label, value, icon, description }) => (
        <SummaryCard
          key={label}
          title={label}
          value={value}
          icon={icon}
          description={description}
          tone="neutral"
          variant="glass"
        />
      ))}
    </div>
    {!visibleItems.length ? <GlassCard className="!rounded-3xl !p-10 text-center"><span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[var(--brand-primary)]/10 text-[var(--brand-primary)]"><ClipboardCheck size={25} /></span><h2 className="mt-4 font-bold">{completedOnly?"Belum ada pekerjaan yang selesai":viewRole === "OWNER" ? "Belum ada pekerjaan untuk dipantau" : "Belum ada SPK yang perlu dikerjakan"}</h2><p className="mx-auto mt-1 max-w-lg text-sm leading-6 text-[var(--text-soft)]">{completedOnly?"Pekerjaan yang sudah diserahterimakan akan masuk ke riwayat ini.":viewRole === "OWNER" ? "SPK dari RFQ yang Anda buat akan muncul di sini setelah penawaran disetujui." : "SPK yang Anda terima sebagai penyedia akan muncul di sini setelah penawaran disetujui."}</p></GlassCard> : <div className="space-y-3">{visibleItems.map((item) => {
      const isOwnerSide = item.current_role === "OWNER";
      const RoleIcon = isOwnerSide ? Building2 : HardHat;
      return <Link key={item.id} href={`${basePath}/${item.id}`} className="block rounded-3xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">
        <GlassCard hover className="!overflow-hidden !rounded-3xl !p-3.5 transition hover:shadow-lg sm:!p-4">
          <div className="flex items-stretch gap-3 sm:gap-4">
            <div className="relative h-[144px] w-[136px] shrink-0 overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] sm:h-[152px] sm:w-44">
              <div className={`absolute inset-0 grid place-items-center bg-gradient-to-br ${isOwnerSide ? "from-sky-500/10" : "from-violet-500/10"} to-[var(--surface-soft)] text-[var(--brand-primary)]`}><ImageIcon size={25}/></div>
              {item.cover_image_url && <img src={fileHref(item.cover_image_url)} alt={item.cover_image_name || `Foto acuan ${item.rfq_title}`} onError={(event) => { event.currentTarget.style.display = "none"; }} className="absolute inset-0 h-full w-full object-cover"/>}
            </div>
            <div className="min-w-0 flex-1 py-0.5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className={`mb-1.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ${isOwnerSide ? "bg-sky-500/10 text-sky-700" : "bg-violet-500/10 text-violet-700"}`}><RoleIcon size={12}/>{isOwnerSide ? "Anda · Pemilik Pekerjaan" : "Anda · Penyedia / Pelaksana"}</div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--brand-primary)]">{item.spk_number}</p>
                  <h2 className="mt-0.5 line-clamp-1 text-base font-extrabold">{item.rfq_title}</h2>
                  <p className="mt-0.5 text-[10px] text-[var(--text-soft)]">Referensi RFQ · {item.internal_reference}</p>
                </div>
                <div className="shrink-0 text-right">
                  <StatusPill label={statusLabel[item.status] ?? item.status} color={statusColor[item.status] ?? "gray"} size="sm" />
                  <p className="mt-1.5 text-[9px] font-semibold text-[var(--text-soft)]">Nilai SPK aktif</p>
                  <p className="text-sm font-extrabold text-[var(--brand-primary)]">{money(item.grand_total)}</p>
                </div>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-[var(--text-soft)]"><span className="truncate"><strong className="font-semibold text-[var(--fg)]">Pemilik:</strong> {item.owner_name}{isOwnerSide ? " (Anda)" : ""}</span><span className="truncate"><strong className="font-semibold text-[var(--fg)]">Penyedia:</strong> {item.supplier_name}{!isOwnerSide ? " (Anda)" : ""}</span></div>
              <div className="mt-2 flex items-center justify-between gap-3 border-t border-[var(--border-soft)] pt-2"><div className="min-w-0 flex-1"><div className="mb-1 flex justify-between gap-2 text-[10px] text-[var(--text-soft)]"><span>Progres · target {dateLabel(item.target_end_date)}</span><span className="shrink-0">{item.progress_percent}% · {item.completed_milestones}/{item.milestone_count}</span></div><div className="h-1.5 overflow-hidden rounded-full bg-[var(--surface-soft)]"><div className={`h-full rounded-full transition-all ${isOwnerSide ? "bg-sky-600" : "bg-violet-600"}`} style={{ width: `${item.progress_percent}%` }} /></div></div></div>
            </div>
          </div>
        </GlassCard>
      </Link>;
    })}</div>}
  </div>;

  if (!detail) return <div role="alert" className="rounded-2xl border border-amber-500/25 bg-amber-500/5 p-5 text-sm">{error || "Data pelaksanaan tidak ditemukan."}<div className="mt-3"><Link className="font-semibold text-[var(--brand-primary)]" href={basePath}>Kembali ke daftar pelaksanaan</Link></div></div>;
  const { execution, changeRequests, addenda, permissions } = detail;
  const AddendaPanel = viewRole === "SUPPLIER" ? ExecutionAddendaPanel : ProgressAddendaPanel;
  return <div className="space-y-5">
    <PageHeader title={viewRole === "OWNER" ? "Detail Pantauan Progres" : "Detail Pelaksanaan SPK"} subtitle={viewRole === "OWNER" ? "Pantau pekerjaan dan pemenuhan kesepakatan SPK sebagai pemilik RFQ." : "Kelola pekerjaan dan pemenuhan kesepakatan SPK sebagai penyedia."} icon={ClipboardCheck} actions={<Link href={basePath} className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-soft)] px-3 py-2 text-sm font-semibold hover:bg-[var(--surface-soft)]"><ArrowLeft size={15} />Kembali</Link>} />
    <GlassCard className="!rounded-3xl !p-5 sm:!p-6"><div className="flex flex-wrap items-start justify-between gap-4"><div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-[.16em] text-[var(--text-soft)]">Surat Perintah Kerja</p><h2 className="mt-1 text-xl font-extrabold">{execution.rfq_title}</h2><div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs"><p className="font-bold text-[var(--brand-primary)]">Nomor SPK · {execution.spk_number}</p><p className="inline-flex items-center gap-1.5 text-[var(--text-soft)]"><CalendarDays size={13}/>Tanggal SPK · {dateLabel(execution.spk_date)}</p></div><p className="mt-1 text-[11px] text-[var(--text-soft)]">Referensi RFQ · {execution.internal_reference} · {execution.owner_name} bekerja sama dengan {execution.supplier_name}</p></div><StatusPill label={statusLabel[execution.status] ?? execution.status} color={statusColor[execution.status] ?? "gray"} /></div><div className="mt-5 grid gap-3 sm:grid-cols-4">{[{ label: "Nilai kontrak", value: money(execution.grand_total), icon: FileText },{ label: "Durasi", value: `${execution.duration_days} hari`, icon: Clock3 },{ label: "Mulai", value: dateLabel(execution.spk_date), icon: CalendarDays },{ label: "Target selesai", value: dateLabel(execution.target_end_date), icon: CalendarDays }].map(({label,value,icon:Icon})=><div key={label} className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/40 p-3"><div className="flex items-center gap-2 text-[var(--text-soft)]"><Icon size={14}/><span className="text-[10px]">{label}</span></div><p className="mt-1 text-sm font-bold">{value}</p></div>)}</div></GlassCard>
    {error && <p role="alert" className="rounded-xl border border-red-500/20 bg-red-500/5 p-3 text-sm text-red-600">{error}</p>}{notice && <p role="status" className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-sm text-emerald-700">{notice}</p>}
    <AddendaPanel execution={execution} requests={changeRequests} addenda={addenda ?? []} scopeItems={detail.scope_items ?? []} currentTotal={execution.grand_total} ppnRate={execution.ppn_rate ?? 0} isOwner={permissions.isOwner} isSupplier={permissions.isSupplier} saving={saving || downloading} onCreateVolume={createAddendum} onRespondVolume={respondAddendum} onDownloadVolume={downloadAddendum} onCreateTime={createChangeRequest} onRespondTime={(id,status)=>void review(()=>respondChange(execution.id,id,{status}),"Tanggapan addendum waktu disimpan.")}/>
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(320px,.9fr)]">
      <div>
        <RFQExecutionTimeline
          detail={detail}
          scheduleMilestones={scheduleMilestones}
          handoverMilestone={handoverMilestone}
          stageApprovalCounts={stageApprovalCounts}
          milestoneViewStatuses={milestoneViewStatuses}
          firstIncompleteStageIndex={firstIncompleteStageIndex}
          handoverLocked={handoverLocked}
          timelineStepCount={timelineStepCount}
          completedMilestones={completedMilestones}
          selectedMilestoneId={selectedMilestoneId}
          activeProgressPanel={activeProgressPanel}
          saving={saving}
          onSelectMilestone={selectMilestone}
          onSelectHandover={selectHandover}
          onApprove={(milestoneId, approvedCount, approvalLimit) => void review(
            () => reviewMilestone(execution.id, milestoneId, { status: "COMPLETED" }),
            approvedCount + 1 >= approvalLimit
              ? "Tahap disetujui selesai; tahap berikutnya kini dapat dikerjakan."
              : "Persetujuan " + (approvedCount + 1) + "/" + approvalLimit + " dicatat. Tahap tetap berjalan.",
          )}
          onRequestRevision={(milestoneId) => {
            setRevisionTarget({ type: "MILESTONE", id: milestoneId });
            setRevisionNote("");
            selectMilestone(milestoneId);
          }}
        />
      </div>
      <RFQExecutionProgressPanel detail={detail} workspace={workspace} />
    </div>
    <RFQExecutionHistory
      detail={detail}
      revisionTarget={revisionTarget}
      revisionNote={revisionNote}
      saving={saving}
      onRevisionNoteChange={setRevisionNote}
      onCancelRevision={() => { setRevisionTarget(null); setRevisionNote(""); }}
      onSubmitRevision={(event) => void submitRevisionNote(event)}
    />
  </div>;
}

