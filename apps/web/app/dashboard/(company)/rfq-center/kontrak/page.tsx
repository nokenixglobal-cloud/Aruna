//============================================================
//apps\web\app\dashboard\(company)\rfq-center\kontrak\page.tsx
//============================================================
"use client";

import { AlertCircle, LoaderCircle } from "lucide-react";
import { useDashboard } from "@/app/dashboard/_core";
import { RFQContractsPage } from "@/shared/base-features/rfq-center/kontrak";

export default function RFQKontrak() {
  const { company, user, loading } = useDashboard();
  const companyId = [company?.company_uuid, user?.company?.company_uuid, user?.company_uuid, user?.company_id]
    .find((value): value is string => typeof value === "string" && value.trim().length > 0)?.trim();

  if (loading) return <main className="grid min-h-[35vh] place-items-center text-sm text-[var(--text-soft)]"><span><LoaderCircle size={17} className="mr-2 inline animate-spin text-[var(--brand-primary)]" />Memuat konteks company...</span></main>;
  if (!companyId) return <main className="mx-auto w-full max-w-3xl py-8" role="alert"><div className="flex gap-3 rounded-2xl border border-amber-500/25 bg-amber-500/5 p-5"><AlertCircle size={20} className="mt-0.5 shrink-0 text-amber-600" /><div><h1 className="font-semibold">Konteks company belum tersedia</h1><p className="mt-1 text-sm text-[var(--text-soft)]">Masuk ke dashboard company untuk melihat kesepakatan RFQ.</p></div></div></main>;
  return <RFQContractsPage mode="COMPANY" contextId={companyId} />;
  /*
  return (
    <div className="space-y-5">
      <GlassCard className="!rounded-3xl !p-5 sm:!p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-indigo-500/10 text-indigo-600"><FileText size={21} /></span><div><h2 className="text-lg font-extrabold">Dokumen kontrak</h2><p className="mt-1 text-sm text-[var(--text-soft)]">Simpan dokumen kesepakatan sebelum pekerjaan dimulai.</p></div></div>
          <StatusPill color="amber" label="Menunggu finalisasi" icon={<LockKeyhole size={13} />} />
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {[["Supplier", "PT Visual Media Papua"], ["Nilai disepakati", "Rp 8.500.000"], ["Target mulai", "Menunggu kontrak"]].map(([label, value]) => <div key={label} className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/50 p-4"><p className="text-xs text-[var(--text-soft)]">{label}</p><p className="mt-1 text-sm font-bold">{value}</p></div>)}
        </div>
      </GlassCard>

      <GlassCard className="!rounded-3xl !p-5 sm:!p-6">
        <div className="flex items-start justify-between gap-4"><div><h3 className="font-bold">Berkas pengadaan</h3><p className="mt-1 text-sm text-[var(--text-soft)]">Format PDF, maksimum 10 MB per dokumen.</p></div><span className="hidden h-10 w-10 place-items-center rounded-xl bg-emerald-500/10 text-emerald-600 sm:grid"><ShieldCheck size={19} /></span></div>
        <div className="mt-4 space-y-3">
          {documents.map(({ title, detail, status, icon: Icon }) => <div key={title} className="flex flex-col gap-3 rounded-2xl border border-[var(--border-soft)] p-4 sm:flex-row sm:items-center sm:justify-between"><div className="flex min-w-0 items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--surface-soft)] text-[var(--brand-primary)]"><Icon size={18} /></span><div><p className="text-sm font-bold">{title}</p><p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">{detail}</p></div></div><div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end"><StatusPill color={status === "Draft contoh" ? "blue" : "gray"} label={status} size="xs" /><button type="button" disabled aria-label={`Unduh ${title}`} className="grid h-9 w-9 place-items-center rounded-xl border border-[var(--border-soft)] text-[var(--text-soft)] opacity-50"><ArrowDownToLine size={16} /></button></div></div>)}
        </div>
        <div className="mt-5 flex flex-col items-start justify-between gap-4 rounded-2xl border border-dashed border-[var(--brand-primary)]/35 bg-[var(--brand-primary)]/5 p-4 sm:flex-row sm:items-center sm:p-5">
          <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--card)] text-[var(--brand-primary)] shadow-sm"><UploadCloud size={19} /></span><div><p className="text-sm font-bold">Unggah SPK yang telah disepakati</p><p className="mt-1 text-xs text-[var(--text-soft)]">Fitur unggah akan aktif setelah endpoint dokumen tersedia.</p></div></div>
          <button type="button" disabled className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-xs font-bold text-[var(--primary-foreground)] opacity-55"><UploadCloud size={15} />Pilih dokumen</button>
        </div>
        <p className="mt-4 flex items-center gap-2 text-xs text-[var(--text-soft)]"><CalendarDays size={14} />Pastikan nilai, ruang lingkup, dan jadwal pada SPK sesuai hasil negosiasi.</p>
      </GlassCard>
    </div>
  );
  */
}
