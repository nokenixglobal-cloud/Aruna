//=====================================================================================================
//apps\web\shared\base-features\rfq-center\execution-shared\components\RFQExecutionTimeAddendumCard.tsx
//=====================================================================================================

"use client";

import { useState, type FormEvent } from "react";
import { CalendarPlus, Check, Paperclip, Send, X } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import QuickAction from "@/components/ui/buttons/QuickAction";
import IconAction from "@/components/ui/buttons/IconAction";
import StatusPill from "@/components/ui/common/StatusPill";
import DatePicker from "@/components/ui/forms/DatePicker";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import UploadField from "@/components/ui/forms/UploadField";
import type { RFQExecutionChange, RFQExecutionRecord } from "../types/rfq-execution.types";
import { fileHref } from "../../rfq-marketplace/utils/rfq-marketplace.utils";

const dateLabel = (value?: string | null) => value ? new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(new Date(value)) : "Belum ditetapkan";
const changeStatusLabel: Record<string, string> = { PENDING: "Menunggu pihak lain", APPROVED: "Disetujui", REJECTED: "Ditolak" };

export default function RFQExecutionTimeAddendumCard({ execution, requests, saving, canCreate, onCreate, onRespond }: {
  execution: RFQExecutionRecord;
  requests: RFQExecutionChange[];
  saving: boolean;
  canCreate: boolean;
  onCreate: (data: FormData) => Promise<boolean>;
  onRespond: (id: string, status: "APPROVED" | "REJECTED") => void;
}) {
  const [formOpen, setFormOpen] = useState(false);
  const [extensionDays, setExtensionDays] = useState("");
  const [details, setDetails] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const pending = requests.some((request) => request.status === "PENDING");
  const proposedDate = (() => {
    const value = execution.target_end_date?.slice(0, 10) ?? "";
    const days = Number(extensionDays);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isInteger(days) || days < 1) return "";
    const date = new Date(`${value}T00:00:00.000Z`);
    date.setUTCDate(date.getUTCDate() + days);
    return date.toISOString().slice(0, 10);
  })();

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData();
    data.set("extension_days", extensionDays);
    data.set("details", details);
    files.forEach((file) => data.append("changeRequestFiles", file));
    if (await onCreate(data)) {
      setFormOpen(false);
      setExtensionDays("");
      setDetails("");
      setFiles([]);
    }
  };

  return <GlassCard className="!rounded-3xl !p-5 sm:!p-6">
    <div className="mb-4 flex flex-wrap items-center gap-3">
      <IconAction variant={formOpen ? "chevron-down" : "chevron-right"} style="ghost" size="sm" title={formOpen ? "Tutup addendum waktu" : "Buka addendum waktu"} className="!text-[var(--brand-primary)]" onClick={() => setFormOpen((open) => !open)}/>
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><CalendarPlus size={18}/></span>
      <div className="min-w-0 flex-1"><h3 className="font-bold">Addendum waktu</h3><p className="text-xs text-[var(--text-soft)]">Ajukan perpanjangan waktu secara terpisah dari perubahan volume pekerjaan.</p></div>
    </div>
    {formOpen && <>
    {canCreate && !pending && <form onSubmit={(event) => void submit(event)} className="grid gap-3 rounded-2xl bg-[var(--surface-soft)]/40 p-3 sm:grid-cols-2">
      <DatePicker label="Tanggal mulai (tanggal SPK)" value={execution.spk_date?.slice(0, 10) ?? ""} disabled placeholder="Tanggal SPK"/>
      <DatePicker label="Tanggal selesai saat ini" value={execution.target_end_date?.slice(0, 10) ?? ""} disabled placeholder="Tanggal selesai saat ini"/>
      <TextInput label="Tambahan waktu pelaksanaan" value={extensionDays} onChange={(value) => { const days = value.replace(/\D/g, "").slice(0, 4); setExtensionDays(Number(days) > 3650 ? "3650" : days); }} required type="text" inputMode="numeric" placeholder="Masukkan jumlah hari" suffix="hari" iconLeft={<CalendarPlus size={15}/>} size="md"/>
      <DatePicker label="Perkiraan tanggal selesai baru" value={proposedDate} disabled placeholder="Otomatis setelah jumlah hari diisi"/>
      <div className="sm:col-span-2"><TextAreaInput label="Alasan perpanjangan" value={details} onChange={setDetails} required rows={3} placeholder="Jelaskan kendala dan alasan tambahan waktu diperlukan"/></div>
      <div className="sm:col-span-2"><UploadField label="Lampiran pendukung (opsional)" description="Foto atau dokumen pendukung, maksimal 8 file dan 10 MB per file." multiple accept="image/jpeg,image/png,image/webp,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv" maxSizeMB={10} onChange={(selected: File[]) => setFiles(selected)}/></div>
      <QuickAction type="submit" label="Kirim addendum waktu" icon={Send} variant="primary" size="sm" loading={saving} disabled={saving || !Number(extensionDays) || Number(extensionDays) < 1 || Number(extensionDays) > 3650 || !details.trim()} className="sm:col-span-2"/>
    </form>}
    {pending && <p className="mb-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-xs text-amber-800">Ada addendum waktu yang menunggu persetujuan. Pengajuan baru dapat dibuat setelah ditanggapi.</p>}
    <div className="mt-3 space-y-2">{requests.length ? requests.map((request) => <div key={request.id} className="rounded-xl border border-[var(--border-soft)] p-3">
      <div className="flex items-center justify-between gap-2"><p className="text-xs font-bold">{request.title}</p><StatusPill size="xs" label={changeStatusLabel[request.status] || request.status} color={request.status === "APPROVED" ? "green" : request.status === "REJECTED" ? "red" : "amber"}/></div>
      <div className="mt-2 grid gap-2 rounded-lg bg-[var(--surface-soft)]/55 p-2 text-[10px] sm:grid-cols-3"><p><span className="text-[var(--text-soft)]">Target sebelumnya</span><br/><strong>{dateLabel(request.current_target_end_date)}</strong></p><p><span className="text-[var(--text-soft)]">Tambahan waktu</span><br/><strong>{request.extension_days} hari</strong></p><p><span className="text-[var(--text-soft)]">Target yang diajukan</span><br/><strong>{dateLabel(request.proposed_target_end_date)}</strong></p></div>
      <p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-[var(--text-soft)]">{request.details}</p>
      {request.attachments?.length ? <div className="mt-2 flex flex-wrap gap-2">{request.attachments.map((file) => <a key={file.id} href={fileHref(file.file_url)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-soft)] px-2 py-1 text-[10px] font-semibold text-[var(--brand-primary)]"><Paperclip size={11}/>{file.original_name}</a>)}</div> : null}
      {request.response_note && <p className="mt-2 rounded-lg bg-[var(--surface-soft)] p-2 text-xs">Tanggapan: {request.response_note}</p>}
      {request.status === "PENDING" && request.requested_by_me && <p className="mt-2 text-[11px] text-amber-700">Menunggu persetujuan pihak lainnya.</p>}
      {request.status === "PENDING" && !request.requested_by_me && <div className="mt-2 flex gap-2"><QuickAction label="Setujui addendum waktu" icon={Check} variant="primary" size="sm" loading={saving} onClick={() => onRespond(request.id, "APPROVED")}/><QuickAction label="Tolak" icon={X} variant="danger" size="sm" loading={saving} onClick={() => onRespond(request.id, "REJECTED")}/></div>}
      <p className="mt-2 text-[10px] text-[var(--text-soft)]">Diajukan {request.requested_by_me ? "oleh Anda" : "oleh pihak lainnya"} · {dateLabel(request.created_at)}</p>
    </div>) : <p className="rounded-xl border border-dashed border-[var(--border-soft)] p-4 text-center text-xs text-[var(--text-soft)]">Belum ada pengajuan addendum waktu.</p>}</div>
    </>}
  </GlassCard>;
}
