//==============================================================================
//apps\web\shared\base-features\pengaturan\notification-settings\components\NotificationSettingsPage.tsx
//==============================================================================
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bell,
  BellRing,
  CheckCircle2,
  CircleAlert,
  MessageCircle,
  Play,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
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
import { getUserPreferences, updateUserPreferences } from "@/lib/api/user-preferences";
import type {
  BusinessNotificationSource,
  NotificationSettingsScope,
} from "../types/notification-settings.types";
import { useNotificationSettings } from "../hooks/useNotificationSettings";
import { formatBusinessNotificationDate } from "../utils/notification-settings.constants";
import {
  NOTIFICATION_SOUND_OPTIONS,
  playNotificationSound,
  unlockNotificationAudio,
} from "../utils/notification-sound";
import type { NotificationSoundType } from "../utils/notification-sound";
import { NOTIFICATION_SOUND_PREFERENCE_EVENT } from "./NotificationSoundProvider";

const SOURCE_ICONS = {
  transaksi: ShoppingBag,
  chat: MessageCircle,
  promo: Sparkles,
  system: ShieldCheck,
} as const;

export default function NotificationSettingsPage({
  scope,
  contextId,
}: {
  scope: NotificationSettingsScope;
  contextId?: string;
}) {
  const router = useRouter();
  const { settings, loading, savingKey, error, load, update } = useNotificationSettings(scope, contextId);
  const [pending, setPending] = useState<{ source: BusinessNotificationSource; enabled: boolean } | null>(null);
  const [notice, setNotice] = useState("");
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [soundType, setSoundType] = useState<NotificationSoundType>("soft_chime");
  const [soundLoading, setSoundLoading] = useState(true);
  const [soundSaving, setSoundSaving] = useState(false);
  const [soundError, setSoundError] = useState("");
  const sources = settings?.data ?? [];
  const enabledCount = sources.filter((source) => source.is_enabled).length;
  const title = scope === "company" ? "Notifikasi Company" : "Notifikasi Tenant";

  useEffect(() => {
    let active = true;
    void getUserPreferences()
      .then((preferences) => {
        if (!active) return;
        setSoundEnabled(preferences.notification_sound_enabled);
        setSoundType(preferences.notification_sound_type);
      })
      .catch((cause) => {
        if (active) setSoundError(cause instanceof Error ? cause.message : "Preferensi suara gagal dimuat.");
      })
      .finally(() => { if (active) setSoundLoading(false); });
    return () => { active = false; };
  }, []);

  const saveSoundPreference = async (enabled: boolean, type: NotificationSoundType) => {
    setSoundSaving(true);
    setSoundError("");
    try {
      const saved = await updateUserPreferences({
        notification_sound_enabled: enabled,
        notification_sound_type: type,
      });
      setSoundEnabled(saved.notification_sound_enabled);
      setSoundType(saved.notification_sound_type);
      window.dispatchEvent(new CustomEvent(NOTIFICATION_SOUND_PREFERENCE_EVENT, {
        detail: { enabled: saved.notification_sound_enabled, type: saved.notification_sound_type },
      }));
    } catch (cause) {
      setSoundError(cause instanceof Error ? cause.message : "Preferensi suara gagal disimpan.");
    } finally {
      setSoundSaving(false);
    }
  };

  const confirmUpdate = async () => {
    if (!pending) return;
    const changed = pending;
    if (await update(changed.source, changed.enabled)) {
      setNotice(`${changed.source.title} ${changed.enabled ? "diaktifkan" : "dinonaktifkan"}.`);
      setPending(null);
    }
  };

  return (
    <div className="space-y-6 px-2 pb-24 text-[var(--fg)]">
      <PageHeader
        title={title}
        subtitle="Atur pemberitahuan operasional yang diterima anggota pada konteks bisnis ini."
        icon={<BellRing size={21} />}
        gradient
        actions={
          <ActionButton variant="outline" size="sm" icon={ArrowLeft} onClick={() => router.back()}>
            Kembali
          </ActionButton>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <SummaryCard icon={<Bell size={19} />} title="Kategori" value={loading ? "…" : sources.length} description="Jenis notifikasi operasional" tone="info" variant="glass" />
        <SummaryCard icon={<CheckCircle2 size={19} />} title="Aktif" value={loading ? "…" : enabledCount} description="Kategori yang dapat dikirim" tone="success" variant="glass" />
        <SummaryCard icon={<CircleAlert size={19} />} title="Dijeda" value={loading ? "…" : Math.max(0, sources.length - enabledCount)} description="Pengiriman notifikasi kategori ini dijeda" tone="warning" variant="glass" />
      </div>

      <GlassCard mode="glass" className="flex items-start gap-3 !p-4 sm:!p-5">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)]"><BellRing size={17} /></span>
        <div>
          <h2 className="text-sm font-bold">Pengaturan untuk bisnis ini</h2>
          <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
            Saklar mengatur notifikasi operasional yang dikirim ke anggota Company atau Tenant ini. Proses bisnis tetap berjalan, dan preferensi notifikasi pribadi setiap anggota tetap berlaku.
          </p>
        </div>
      </GlassCard>

      <GlassCard mode="glass" className="overflow-hidden !p-0">
        <div className="flex flex-col gap-4 border-b border-[var(--border-soft)] px-5 py-4 sm:flex-row sm:items-center sm:px-6">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)]"><Volume2 size={19} /></span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2"><h2 className="text-sm font-bold">Suara notifikasi</h2><span className="rounded-full bg-[var(--surface-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--text-soft)]">Preferensi akun Anda</span></div>
            <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">Pilih bunyi untuk notifikasi baru di dashboard. Pengaturan ini hanya berlaku untuk akun Anda, bukan anggota lain.</p>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-center">
            <span className="text-xs font-medium text-[var(--text-soft)]">{soundEnabled ? "Aktif" : "Nonaktif"}</span>
            <Toggle
              checked={soundEnabled}
              size="sm"
              loading={soundSaving || soundLoading}
              disabled={soundLoading || soundSaving}
              onCheckedChange={(enabled) => {
                if (enabled) unlockNotificationAudio();
                void saveSoundPreference(enabled, soundType);
              }}
              aria-label="Aktifkan suara notifikasi"
            />
          </div>
        </div>
        <div className="space-y-4 px-5 py-5 sm:px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div><h3 className="text-xs font-bold">Pilih jenis suara</h3><p className="mt-1 text-[10px] text-[var(--text-soft)]">Pratinjau suara sebelum memilih.</p></div>
            <ActionButton variant="outline" size="sm" icon={Play} disabled={soundLoading || soundSaving} onClick={() => { unlockNotificationAudio(); playNotificationSound(soundType); }}>Pratinjau suara</ActionButton>
          </div>
          <RadioGroup
            name="business-notification-sound"
            value={soundType}
            onChange={(value) => void saveSoundPreference(soundEnabled, value as NotificationSoundType)}
            disabled={soundLoading || soundSaving}
            size="sm"
            columns={2}
            options={NOTIFICATION_SOUND_OPTIONS.map((option) => ({
              value: option.value,
              label: option.label,
              description: option.description,
              icon: <Volume2 size={15} />,
            }))}
          />
          {soundError && <p role="alert" className="rounded-xl border border-[var(--danger)]/20 bg-[var(--danger)]/10 px-3 py-2 text-xs text-[var(--danger)]">{soundError}{soundError.toLowerCase().includes("column") && <span className="mt-1 block">Jalankan `user-notification-sound-preferences.sql` terlebih dahulu.</span>}</p>}
          <p className="text-[10px] leading-5 text-[var(--text-soft)]">Suara mengikuti pengaturan volume perangkat. Browser dapat meminta interaksi awal; tombol pratinjau akan mengaktifkan audio.</p>
        </div>
      </GlassCard>

      {notice && <div role="status" className="flex items-center gap-2 rounded-2xl border border-[var(--success)]/20 bg-[var(--success)]/10 px-4 py-3 text-sm font-medium text-[var(--success)]"><CheckCircle2 size={17} />{notice}</div>}
      {error && <div role="alert" className="rounded-2xl border border-[var(--danger)]/20 bg-[var(--danger)]/10 px-4 py-3 text-sm text-[var(--danger)]">{error}{error.toLowerCase().includes("does not exist") && <span className="mt-1 block">Jalankan `business-notification-settings.sql` pada database terlebih dahulu.</span>}</div>}

      {loading ? (
        <GlassCard mode="glass" className="space-y-3 !p-5">{[0, 1, 2, 3].map((row) => <div key={row} className="h-[92px] animate-pulse rounded-2xl bg-[var(--surface-soft)]" />)}</GlassCard>
      ) : !settings ? (
        <GlassCard mode="glass" className="!p-5"><EmptyState title="Pengaturan tidak dapat dimuat" description="Periksa koneksi, cakupan akun, dan izin Anda, lalu coba lagi." icon={<ShieldCheck size={26} />} actionLabel="Coba lagi" onAction={() => void load()} /></GlassCard>
      ) : (
        <GlassCard mode="glass" className="overflow-hidden !p-0">
          <div className="flex flex-col gap-2 border-b border-[var(--border-soft)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div><h2 className="text-sm font-bold">Kategori notifikasi operasional</h2><p className="mt-1 text-xs text-[var(--text-soft)]">Perubahan tersimpan langsung setelah dikonfirmasi.</p></div>
            <span className="w-fit rounded-full border border-[var(--border-soft)] bg-[var(--surface-soft)] px-3 py-1 text-[10px] font-bold text-[var(--text-soft)]">Cakupan: {scope === "company" ? "Company" : "Tenant"}</span>
          </div>
          <div className="divide-y divide-[var(--border-soft)]">
            {sources.map((source) => {
              const Icon = SOURCE_ICONS[source.key];
              return <div key={source.key} className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)]"><Icon size={18} /></span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2"><h3 className="text-sm font-semibold">{source.title}</h3><span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${source.is_enabled ? "bg-[var(--success)]/10 text-[var(--success)]" : "bg-[var(--surface-soft)] text-[var(--text-soft)]"}`}>{source.is_enabled ? "Aktif" : "Dijeda"}</span></div>
                  <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">{source.description}</p>
                  <p className="mt-1.5 text-[10px] text-[var(--text-soft)]">Pembaruan terakhir: {formatBusinessNotificationDate(source.updated_at)}</p>
                </div>
                <Toggle checked={source.is_enabled} size="sm" loading={savingKey === source.key} disabled={savingKey !== null} onCheckedChange={(enabled) => { setNotice(""); setPending({ source, enabled }); }} aria-label={`${source.is_enabled ? "Jeda" : "Aktifkan"} ${source.title}`} />
              </div>;
            })}
          </div>
        </GlassCard>
      )}

      <BaseModal
        open={Boolean(pending)}
        onClose={() => setPending(null)}
        title={`${pending?.enabled ? "Aktifkan" : "Jeda"} notifikasi?`}
        subtitle={pending?.source.title}
        icon={<BellRing size={20} />}
        footer={<div className="flex gap-3"><ActionButton className="flex-1" variant="outline" disabled={Boolean(savingKey)} onClick={() => setPending(null)}>Batal</ActionButton><ActionButton className="flex-1" loading={Boolean(savingKey)} onClick={() => void confirmUpdate()}>{pending?.enabled ? "Aktifkan" : "Jeda notifikasi"}</ActionButton></div>}
      >
        <p className="text-sm leading-6 text-[var(--text-soft)]">{pending?.enabled ? "Anggota bisnis dapat kembali menerima notifikasi dari kategori ini, sesuai preferensi akun masing-masing." : "Notifikasi operasional kategori ini akan dijeda untuk bisnis ini. Aktivitas dan data bisnis tetap tercatat."}</p>
      </BaseModal>
    </div>
  );
}
