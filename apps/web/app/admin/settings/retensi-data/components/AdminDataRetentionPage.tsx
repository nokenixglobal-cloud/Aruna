"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Activity, ArrowLeft, CalendarClock, Check, Clock3, Database, FileClock, History, LockKeyhole, Save, ShieldCheck, Trash2 } from "lucide-react";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import DataTable, { type DataTableColumn } from "@/components/ui/forms/DataTable";
import TextInput from "@/components/ui/forms/TextInput";
import ActionButton from "@/components/ui/buttons/ActionButton";
import Drawer from "@/components/Drawer";
import BaseModal from "@/components/modals/BaseModal";
import { useAdminSettingsModuleAccess } from "../../hooks/useAdminSettingsModuleAccess";
import { useAdminDataRetention } from "../hooks/useAdminDataRetention";
import type { AdminDataRetentionPolicy } from "../types/admin-data-retention.types";
import { formatRetentionDate, formatRetentionDays } from "../utils/admin-data-retention.format";

const POLICY_ICONS = { audit_log: FileClock, login_activity: History, admin_sessions: LockKeyhole, notification_reads: Activity } as const;

export default function AdminDataRetentionPage() {
  const router = useRouter();
  const access = useAdminSettingsModuleAccess();
  const { settings, loading, saving, error, update } = useAdminDataRetention();
  const [selected, setSelected] = useState<AdminDataRetentionPolicy | null>(null);
  const [daysValue, setDaysValue] = useState("");
  const [confirmSave, setConfirmSave] = useState(false);
  const [notice, setNotice] = useState("");

  const minimumDays = settings?.minimum_days ?? 30;
  const maximumDays = settings?.maximum_days ?? 3650;
  const policies = settings?.data ?? [];
  const averageDays = policies.length ? Math.round(policies.reduce((sum, item) => sum + item.retention_days, 0) / policies.length) : 0;
  const shortestDays = policies.length ? Math.min(...policies.map((item) => item.retention_days)) : 0;
  const longestDays = policies.length ? Math.max(...policies.map((item) => item.retention_days)) : 0;

  const openEditor = (policy: AdminDataRetentionPolicy) => {
    setSelected(policy);
    setDaysValue(String(policy.retention_days));
    setNotice("");
  };
  const parsedDays = Number(daysValue);
  const validDays = Number.isInteger(parsedDays) && parsedDays >= minimumDays && parsedDays <= maximumDays;
  const hasChanged = Boolean(selected && parsedDays !== selected.retention_days);

  const columns: DataTableColumn<AdminDataRetentionPolicy>[] = useMemo(() => [
    {
      key: "title", label: "Jenis Data", width: 250, headerClassName: "!pl-5 sm:!pl-6", cellClassName: "!pl-5 sm:!pl-6",
      render: (row) => {
        const Icon = POLICY_ICONS[row.key];
        return <div className="flex items-center gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)]"><Icon size={17} /></span><div className="min-w-0"><p className="font-semibold text-[var(--fg)]">{row.title}</p><p className="mt-0.5 text-[10px] text-[var(--text-soft)]">Pembersihan otomatis harian</p></div></div>;
      },
    },
    { key: "description", label: "Cakupan Retensi", render: (row) => <span className="block max-w-xl text-xs leading-5 text-[var(--text-soft)]">{row.description}</span> },
    { key: "retention_days", label: "Masa Simpan", align: "right", width: 175, render: (row) => <div className="text-right"><span className="text-base font-bold tabular-nums text-[var(--fg)]">{row.retention_days.toLocaleString("id-ID")}</span><span className="ml-1 text-xs text-[var(--text-soft)]">hari</span><p className="mt-0.5 text-[10px] text-[var(--text-soft)]">{formatRetentionDays(row.retention_days)}</p></div> },
    { key: "updated_at", label: "Terakhir Diubah", width: 180, render: (row) => <span className="text-xs text-[var(--text-soft)]">{formatRetentionDate(row.updated_at)}</span> },
    { key: "action", label: "Pengaturan", align: "center", width: 115, headerClassName: "!pr-5 sm:!pr-6", cellClassName: "!pr-5 sm:!pr-6", render: (row) => settings?.can_manage ? <ActionButton size="xs" variant="outline" icon={Save} onClick={() => openEditor(row)}>Atur</ActionButton> : <span className="text-[10px] text-[var(--text-soft)]">Hanya baca</span> },
  ], [settings?.can_manage]);

  const confirmUpdate = async () => {
    if (!selected || !validDays || !hasChanged) return;
    const success = await update(selected.key, parsedDays);
    if (success) {
      setConfirmSave(false);
      setSelected(null);
      setNotice(`Masa simpan ${selected.title} diperbarui menjadi ${parsedDays.toLocaleString("id-ID")} hari.`);
    }
  };

  return (
    <div className="space-y-6 pb-4">
      <PageHeader title="Retensi Data Admin" subtitle="Atur berapa lama catatan operasional Admin disimpan sebelum dibersihkan otomatis." icon={Database} actions={<ActionButton variant="outline" size="sm" icon={ArrowLeft} onClick={() => router.push("/admin/settings")}>Kembali</ActionButton>} />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard icon={<Database size={20} />} title="Kebijakan aktif" value={loading ? "…" : policies.length.toLocaleString("id-ID")} description="Jenis data dengan masa simpan" tone="info" variant="glass" />
        <SummaryCard icon={<CalendarClock size={20} />} title="Pembersihan" value={settings?.cleanup_schedule ?? "Harian"} description="Berjalan otomatis di server" tone="success" variant="glass" />
        <SummaryCard icon={<Clock3 size={20} />} title="Masa simpan terpendek" value={loading ? "…" : (shortestDays ? `${shortestDays.toLocaleString("id-ID")} hari` : "—")} description="Tidak dapat diatur kurang dari 30 hari" tone="warning" variant="glass" />
        <SummaryCard icon={<ShieldCheck size={20} />} title="Rata-rata masa simpan" value={loading ? "…" : (averageDays ? `${averageDays.toLocaleString("id-ID")} hari` : "—")} description={longestDays ? `Maksimum saat ini ${longestDays.toLocaleString("id-ID")} hari` : "Kebijakan retensi sistem"} tone="neutral" variant="glass" />
      </div>

      {notice && <div role="status" className="flex items-center gap-2 rounded-xl border border-[var(--success)]/20 bg-[var(--success)]/10 px-4 py-3 text-sm text-[var(--success)]"><Check size={16} />{notice}</div>}
      {error && <div role="alert" className="rounded-xl border border-[var(--danger)]/20 bg-[var(--danger)]/10 px-4 py-3 text-sm text-[var(--danger)]">{error}{error.toLowerCase().includes("does not exist") && <p className="mt-1 text-xs">Jalankan <code>admin-data-retention.sql</code> setelah <code>admin-settings-operational.sql</code>.</p>}</div>}

      {access !== "allowed" ? <GlassCard mode="glass" className="p-5 text-center text-sm text-[var(--text-soft)]">{access === "checking" ? "Memeriksa hak akses…" : "Role Anda belum memiliki izin baca Retensi Data Admin."}</GlassCard> : (
        <section className="space-y-3">
          <div className="flex flex-col gap-2 px-1 sm:flex-row sm:items-end sm:justify-between">
            <div><h2 className="text-base font-bold text-[var(--fg)]">Kebijakan penyimpanan</h2><p className="mt-1 text-xs text-[var(--text-soft)]">Batas yang dapat diatur {minimumDays}–{maximumDays.toLocaleString("id-ID")} hari. Penghapusan dilakukan bertahap setiap hari.</p></div>
            <span className="inline-flex items-center gap-2 self-start rounded-full border border-[var(--border-soft)] bg-[var(--surface)]/70 px-3 py-1.5 text-[10px] font-semibold text-[var(--text-soft)] sm:self-auto"><Trash2 size={13} />Pembersihan aman per batch</span>
          </div>
          <DataTable columns={columns} data={policies} getRowKey={(row) => row.key} loading={loading} minWidth={1050} emptyText="Kebijakan retensi belum tersedia." headerVariant="theme" stickyHeader />
          <div className="flex items-start gap-3 rounded-xl border border-[var(--border-soft)] bg-[var(--surface)]/45 px-4 py-3.5"><span className="mt-0.5 text-[var(--primary)]"><ShieldCheck size={16} /></span><p className="text-xs leading-5 text-[var(--text-soft)]">Sesi yang masih aktif tidak pernah dihapus. Data dibersihkan berdasarkan tanggal kedaluwarsa/kegiatan, dalam batch terbatas agar proses rutin tidak membebani database. Perubahan masa simpan berlaku pada siklus pembersihan berikutnya.</p></div>
        </section>
      )}

      <Drawer open={Boolean(selected)} onClose={() => { if (!saving) setSelected(null); }} title="Atur masa simpan" description={selected?.title} size="sm" footer={<div className="flex gap-3"><ActionButton className="flex-1" variant="outline" disabled={saving} onClick={() => setSelected(null)}>Batal</ActionButton><ActionButton className="flex-1" icon={Save} disabled={!validDays || !hasChanged || saving} onClick={() => setConfirmSave(true)}>Simpan</ActionButton></div>}>
        {selected && <div className="space-y-5 px-2 py-4">
          <div className="flex items-start gap-3 rounded-xl border border-[var(--border-soft)] bg-[var(--surface)]/50 p-4"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)]">{(() => { const Icon = POLICY_ICONS[selected.key]; return <Icon size={18} />; })()}</span><div><p className="text-sm font-semibold text-[var(--fg)]">{selected.title}</p><p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">{selected.description}</p></div></div>
          <TextInput label="Masa simpan (hari)" type="number" min={minimumDays} max={maximumDays} step={1} inputMode="numeric" value={daysValue} onChange={setDaysValue} iconLeft={<Clock3 size={16} />} error={daysValue && !validDays ? `Masukkan bilangan bulat ${minimumDays}–${maximumDays.toLocaleString("id-ID")} hari.` : undefined} helperText={`Saat ini ${selected.retention_days.toLocaleString("id-ID")} hari · setara sekitar ${formatRetentionDays(Number(daysValue) || 0)}.`} />
          <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3.5"><p className="text-xs font-semibold text-[var(--fg)]">Catatan perubahan</p><p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">Masa simpan yang lebih pendek dapat membuat data lama terhapus pada siklus pembersihan berikutnya. Pastikan nilai ini sesuai kebijakan operasional.</p></div>
        </div>}
      </Drawer>

      <BaseModal open={confirmSave} onClose={() => { if (!saving) setConfirmSave(false); }} title="Simpan kebijakan retensi?" subtitle={selected ? `${selected.title} · ${parsedDays.toLocaleString("id-ID")} hari` : undefined} icon={<Save size={20} />} footer={<div className="flex gap-3"><ActionButton className="flex-1" variant="outline" disabled={saving} onClick={() => setConfirmSave(false)}>Periksa Lagi</ActionButton><ActionButton className="flex-1" loading={saving} icon={Save} onClick={() => void confirmUpdate()}>Ya, Simpan</ActionButton></div>}>
        <p className="text-sm leading-6 text-[var(--text-soft)]">Kebijakan baru akan digunakan pada pembersihan otomatis harian berikutnya. Data yang masih berada dalam masa simpan tetap tersedia.</p>
      </BaseModal>
    </div>
  );
}
