//==================================================================================
//apps\web\app\profile\preferensi\notifications\components\NotificationsSettings.tsx
//==================================================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Bell, BellRing, MessageCircle, Tag, Shield } from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import PreferencesSectionHeader from "@/shared/profile/preferences/components/PreferencesSectionHeader";
import {
  DEFAULT_NOTIFICATION_CATEGORIES,
  getUserPreferences,
  updateUserPreferences,
  type NotificationCategories,
} from "@/lib/api/user-preferences";

export default function NotificationsSettings({ embedded = false }: { embedded?: boolean }) {
  const router = useRouter();
  const [prefs, setPrefs] = useState<NotificationCategories>(DEFAULT_NOTIFICATION_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  useEffect(() => {
    let active = true;
    void getUserPreferences()
      .then((result) => {
        if (active) {
          setPrefs(result.notification_categories);
          setNotificationsEnabled(result.notifications_enabled);
        }
      })
      .catch((reason) => {
        if (active) setError(reason instanceof Error ? reason.message : "Gagal memuat preferensi notifikasi.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const update = (key: keyof NotificationCategories, value: boolean) => {
    setPrefs((p) => ({ ...p, [key]: value }));
    setSaved(false);
  };

  const updateNotificationsEnabled = (enabled: boolean) => {
    setNotificationsEnabled(enabled);
    setSaved(false);
  };

  const save = async () => {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const result = await updateUserPreferences({
        notifications_enabled: notificationsEnabled,
        notification_categories: prefs,
      });
      setPrefs(result.notification_categories);
      setNotificationsEnabled(result.notifications_enabled);
      setSaved(true);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Gagal menyimpan preferensi notifikasi.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PreferencesSectionHeader
        icon={<Bell size={21} strokeWidth={1.8} />}
        title="Notifikasi"
        description="Atur pemberitahuan umum dan pilih jenis notifikasi yang ingin Anda terima."
      />

      <GlassCard className="!p-5 sm:!p-6">
        {loading && <p className="mb-3 text-sm text-[var(--text-soft)]">Memuat pengaturan notifikasi…</p>}
        <CheckboxFilterItem
          id="profile-notifications-master"
          icon={<BellRing size={18} />}
          label="Aktifkan semua notifikasi"
          description="Matikan untuk berhenti menerima semua notifikasi aplikasi. Pilihan kategori Anda tetap tersimpan."
          checked={notificationsEnabled}
          onChange={updateNotificationsEnabled}
          disabled={loading || saving}
          variant="soft"
          fullWidth
        />
        {!notificationsEnabled && !loading && (
          <p className="mt-3 rounded-xl border border-amber-500/20 bg-amber-500/10 p-3 text-sm text-amber-800 dark:text-amber-300">
            Notifikasi sedang dijeda. Kategori di bawah tetap tersimpan dan berlaku kembali setelah notifikasi diaktifkan.
          </p>
        )}
      </GlassCard>

      <GlassCard className="space-y-5 !p-5 sm:!p-6">
        <div>
          <h3 className="text-sm font-semibold text-[var(--fg)]">Jenis Notifikasi</h3>
          <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">Pilih pemberitahuan yang ingin tetap Anda terima saat notifikasi umum aktif.</p>
        </div>
        <CheckboxFilterItem
          id="profile-notification-transactions"
          icon={<Tag size={18} />}
          label="Transaksi"
          description="Update status pesanan, pembayaran, dan pengiriman"
          checked={prefs.transaksi}
          onChange={(v: boolean) => update("transaksi", v)}
          disabled={loading || saving || !notificationsEnabled}
        />

        <CheckboxFilterItem
          id="profile-notification-chat"
          icon={<MessageCircle size={18} />}
          label="Pesan & Chat"
          description="Notifikasi pesan dari penjual atau pembeli"
          checked={prefs.chat}
          onChange={(v: boolean) => update("chat", v)}
          disabled={loading || saving || !notificationsEnabled}
        />

        <CheckboxFilterItem
          id="profile-notification-promotions"
          icon={<Bell size={18} />}
          label="Promo & Informasi"
          description="Diskon, promo spesial, dan pengumuman marketplace"
          checked={prefs.promo}
          onChange={(v: boolean) => update("promo", v)}
          disabled={loading || saving || !notificationsEnabled}
        />

        <CheckboxFilterItem
          id="profile-notification-security"
          icon={<Shield size={18} />}
          label="Sistem & Keamanan"
          description="Login, perubahan password, dan aktivitas penting akun"
          checked={prefs.system}
          onChange={(v: boolean) => update("system", v)}
          disabled={loading || saving || !notificationsEnabled}
        />

        {error && (
          <p role="alert" className="rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
        {saved && (
          <p role="status" className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-400">
            Preferensi notifikasi berhasil disimpan.
          </p>
        )}

      </GlassCard>

      <StickyActionCard
        icon={<BellRing size={17} />}
        title="Preferensi notifikasi"
        description="Simpan saklar notifikasi umum dan pilihan kategori Anda."
        className="w-full"
        actionsClassName="flex-col-reverse sm:flex-row [&>button]:w-full sm:[&>button]:w-auto"
        actions={
          <>
            {!embedded && (
              <ActionButton
                variant="outline"
                icon={ArrowLeft}
                disabled={saving}
                onClick={() => router.push("/profile/preferensi")}
              >
                Batal
              </ActionButton>
            )}
            <ActionButton
              variant="primary"
              icon={Bell}
              onClick={save}
              disabled={loading || saving}
              loading={saving}
            >
              Simpan Preferensi
            </ActionButton>
          </>
        }
      />
    </div>
  );
}
