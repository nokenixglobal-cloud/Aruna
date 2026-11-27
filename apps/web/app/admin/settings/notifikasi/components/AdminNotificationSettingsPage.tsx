"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BellRing,
  Building2,
  CheckCircle2,
  CircleAlert,
  Headphones,
  Package,
  Play,
  RefreshCw,
  ShieldCheck,
  Store,
  WalletCards,
  Volume2,
} from "lucide-react";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import PageHeader from "@/components/ui/common/PageHeader";
import EmptyState from "@/components/ui/common/EmptyState";
import Toggle from "@/components/ui/forms/Toggle";
import RadioGroup from "@/components/ui/forms/RadioGroup";
import BaseModal from "@/components/modals/BaseModal";
import { useAdminSettingsModuleAccess } from "../../hooks/useAdminSettingsModuleAccess";
import { useAdminNotificationSettings } from "../hooks/useAdminNotificationSettings";
import type { AdminNotificationSourceSetting } from "../types/admin-notification-settings.types";
import { formatNotificationSettingDate } from "../utils/admin-notification-settings.utils";
import { ADMIN_NOTIFICATION_SOUND_OPTIONS, playAdminNotificationSound, unlockAdminNotificationAudio, type AdminNotificationSoundType } from "../../../components/admin-notification-sound";

interface PendingChange {
  source: AdminNotificationSourceSetting;
  enabled: boolean;
}

export default function AdminNotificationSettingsPage() {
  const access = useAdminSettingsModuleAccess();
  const { settings, loading, savingKey, savingSound, error, load, update, updateSound } = useAdminNotificationSettings();
  const [pendingChange, setPendingChange] = useState<PendingChange | null>(null);
  const [notice, setNotice] = useState("");

  const confirmChange = async () => {
    if (!pendingChange) return;
    const { source, enabled } = pendingChange;
    const success = await update(source, enabled);
    if (success) {
      setNotice(`${source.title} ${enabled ? "diaktifkan" : "dinonaktifkan"}.`);
      setPendingChange(null);
    }
  };

  const changeSoundEnabled = async (enabled: boolean) => {
    const type = settings?.notification_sound.type ?? "soft_chime";
    if (enabled) unlockAdminNotificationAudio();
    const success = await updateSound(enabled, type);
    if (success) setNotice(`Suara notifikasi ${enabled ? "diaktifkan" : "dinonaktifkan"}.`);
  };

  const changeSoundType = async (value: string) => {
    const type = value as AdminNotificationSoundType;
    const enabled = settings?.notification_sound.enabled ?? false;
    const success = await updateSound(enabled, type);
    if (success) setNotice(`Jenis suara diubah menjadi ${ADMIN_NOTIFICATION_SOUND_OPTIONS.find((option) => option.value === type)?.label ?? "pilihan baru"}.`);
  };

  const enabledCount = settings?.data.filter((source) => source.is_enabled).length ?? 0;
  const sources = settings?.data ?? [];
  const sourceIcon = (key: string) => {
    if (key === "payment_received") return WalletCards;
    if (key === "unit_usaha") return Package;
    if (key === "tenant_seller") return Store;
    if (key === "tenant_company") return Building2;
    if (key === "company_addon") return BellRing;
    return ShieldCheck;
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifikasi Admin"
        subtitle="Pilih sumber operasional yang menghasilkan notifikasi pada TopBar dan sidebar Admin."
        icon={BellRing}
        backButton={
          <Link href="/admin/settings" aria-label="Kembali ke Pengaturan Admin" className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--surface)] text-[var(--fg)] transition hover:border-[var(--primary)] hover:text-[var(--primary)]">
            <ArrowLeft size={18} />
          </Link>
        }
        actions={<ActionButton variant="outline" size="sm" icon={RefreshCw} loading={loading} onClick={() => void load()}>Muat ulang</ActionButton>}
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <SummaryCard icon={<BellRing size={20} />} title="Sumber notifikasi" value={loading ? "…" : sources.length} description="Modul operasional yang terdaftar" tone="info" variant="glass" />
        <SummaryCard icon={<CheckCircle2 size={20} />} title="Aktif" value={loading ? "…" : enabledCount} description="Notifikasi ditampilkan di inbox Admin" tone="success" variant="glass" />
        <SummaryCard icon={<CircleAlert size={20} />} title="Nonaktif" value={loading ? "…" : Math.max(0, sources.length - enabledCount)} description="Pencatatan modul tetap berjalan" tone="warning" variant="glass" />
      </div>

      {notice && (
        <div role="status" className="flex items-center gap-2 rounded-2xl border border-[var(--success)]/20 bg-[var(--success)]/10 px-4 py-3 text-sm font-medium text-[var(--success)]">
          <CheckCircle2 size={17} /> {notice}
        </div>
      )}
      {error && (
        <div role="alert" className="rounded-2xl border border-[var(--danger)]/20 bg-[var(--danger)]/10 px-4 py-3 text-sm text-[var(--danger)]">
          {error}
          {error.toLowerCase().includes("does not exist") && <span className="mt-1 block">Jalankan `admin-settings-operational.sql` dan `admin-notification-preferences.sql` pada database terlebih dahulu.</span>}
        </div>
      )}

      {access === "allowed" && !loading && settings && (
        <GlassCard mode="glass" className="overflow-hidden p-0">
          <div className="flex flex-col gap-4 border-b border-[var(--border-soft)] px-5 py-4 sm:flex-row sm:items-center sm:px-6">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)]"><Headphones size={19} /></span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2"><h2 className="text-sm font-bold text-[var(--fg)]">Suara notifikasi</h2><span className="rounded-full bg-[var(--surface-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--text-soft)]">Preferensi akun Anda</span></div>
              <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">Pilih bunyi yang diputar saat notifikasi baru masuk. Pengaturan ini hanya berlaku untuk akun Admin yang sedang digunakan.</p>
            </div>
            <div className="flex items-center gap-2 self-start sm:self-center">
              <span className="text-xs font-medium text-[var(--text-soft)]">{settings.notification_sound.enabled ? "Aktif" : "Nonaktif"}</span>
              <Toggle checked={settings.notification_sound.enabled} size="sm" loading={savingSound} onCheckedChange={(enabled) => { setNotice(""); void changeSoundEnabled(enabled); }} aria-label="Aktifkan suara notifikasi" />
            </div>
          </div>
          <div className="space-y-4 px-5 py-5 sm:px-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div><h3 className="text-xs font-bold text-[var(--fg)]">Pilih jenis suara</h3><p className="mt-1 text-[10px] text-[var(--text-soft)]">Tekan pratinjau untuk mendengarkan sebelum memilih.</p></div>
              <ActionButton variant="outline" size="sm" icon={Play} disabled={savingSound} onClick={() => { unlockAdminNotificationAudio(); playAdminNotificationSound(settings.notification_sound.type); }}>Pratinjau suara</ActionButton>
            </div>
            <RadioGroup
              name="admin-notification-sound"
              value={settings.notification_sound.type}
              onChange={(value) => { setNotice(""); void changeSoundType(value); }}
              disabled={savingSound}
              size="sm"
              columns={2}
              options={ADMIN_NOTIFICATION_SOUND_OPTIONS.map((option) => ({
                value: option.value,
                label: option.label,
                description: option.description,
                icon: <Volume2 size={15} />,
              }))}
            />
            <p className="text-[10px] leading-5 text-[var(--text-soft)]">Jika suara belum terdengar, izinkan interaksi audio dengan menekan tombol pratinjau. Browser membatasi pemutaran otomatis sebelum ada interaksi pengguna.</p>
          </div>
        </GlassCard>
      )}

      {access === "checking" || loading ? (
        <GlassCard mode="glass" className="space-y-4 p-5">
          {[0, 1, 2].map((row) => <div key={row} className="h-20 animate-pulse rounded-xl bg-[var(--surface-soft)]" />)}
        </GlassCard>
      ) : access !== "allowed" ? (
        <GlassCard mode="glass" className="p-4 sm:p-6">
          <EmptyState title="Pengaturan tidak dapat dibuka" description="Role Anda belum memiliki izin baca pada menu Notifikasi Admin." icon={<ShieldCheck size={28} />} />
        </GlassCard>
      ) : sources.length === 0 ? (
        <GlassCard mode="glass" className="p-4 sm:p-6">
          <EmptyState title="Sumber notifikasi belum tersedia" description="Periksa koneksi API atau penerapan konfigurasi sumber notifikasi." icon={<BellRing size={28} />} actionLabel="Muat ulang" onAction={() => void load()} />
        </GlassCard>
      ) : (
        <GlassCard mode="glass" className="overflow-hidden p-0">
          <div className="flex flex-col gap-2 border-b border-[var(--border-soft)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <h2 className="text-sm font-bold text-[var(--fg)]">Sumber notifikasi operasional</h2>
              <p className="mt-1 text-xs text-[var(--text-soft)]">Pengaturan ini hanya mengendalikan Inbox Admin, bukan proses atau data modul.</p>
            </div>
            <span className="w-fit rounded-full border border-[var(--border-soft)] bg-[var(--surface-soft)] px-3 py-1 text-[10px] font-bold text-[var(--text-soft)]">
              {settings?.can_manage ? "Dapat mengubah" : "Hanya lihat · ubah oleh Super Admin"}
            </span>
          </div>

          <div className="divide-y divide-[var(--border-soft)]">
            {sources.map((source) => {
              const Icon = sourceIcon(source.key);
              return (
                <div key={source.key} className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)]"><Icon size={18} /></span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-[var(--fg)]">{source.title}</h3>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${source.is_enabled ? "bg-[var(--success)]/10 text-[var(--success)]" : "bg-[var(--surface-soft)] text-[var(--text-soft)]"}`}>
                        {source.is_enabled ? "Aktif" : "Nonaktif"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">{source.description}</p>
                    <p className="mt-1.5 text-[10px] text-[var(--text-soft)]">Pembaruan terakhir: {formatNotificationSettingDate(source.updated_at)}</p>
                  </div>
                  <Toggle
                    checked={source.is_enabled}
                    size="sm"
                    onCheckedChange={(enabled) => {
                      setNotice("");
                      setPendingChange({ source, enabled });
                    }}
                    disabled={!settings?.can_manage || savingKey === source.key}
                    loading={savingKey === source.key}
                    aria-label={`${source.is_enabled ? "Nonaktifkan" : "Aktifkan"} notifikasi ${source.title}`}
                  />
                </div>
              );
            })}
          </div>
        </GlassCard>
      )}

      <BaseModal
        open={Boolean(pendingChange)}
        onClose={() => setPendingChange(null)}
        title={`${pendingChange?.enabled ? "Aktifkan" : "Nonaktifkan"} notifikasi?`}
        subtitle={pendingChange?.source.title}
        icon={<BellRing size={20} />}
        footer={
          <div className="flex gap-3">
            <ActionButton className="flex-1" variant="outline" onClick={() => setPendingChange(null)}>Batal</ActionButton>
            <ActionButton className="flex-1" loading={Boolean(savingKey)} onClick={() => void confirmChange()}>
              {pendingChange?.enabled ? "Aktifkan" : "Nonaktifkan"}
            </ActionButton>
          </div>
        }
      >
        <p className="text-sm leading-6 text-[var(--text-soft)]">
          {pendingChange?.enabled
            ? "Notifikasi dari sumber ini akan kembali muncul sesuai cakupan akses administrator."
            : "Notifikasi dari sumber ini tidak akan muncul. Data dan proses pada modul tetap berjalan seperti biasa."}
        </p>
      </BaseModal>
    </div>
  );
}
