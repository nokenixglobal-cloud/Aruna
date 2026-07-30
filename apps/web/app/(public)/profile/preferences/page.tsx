//===================================================
// apps\web\app\(public)\profile\preferences\page.tsx
//===================================================

"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Monitor, Bell, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import QuickAction from "@/components/ui/buttons/QuickAction";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";

type PreferencesData = {
  dark_mode: boolean;
  notifications_enabled: boolean;
};

export default function PreferencesPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [prefs, setPrefs] = useState<PreferencesData>({
    dark_mode: false,
    notifications_enabled: true,
  });

  // ================= FETCH =================
  useEffect(() => {
    fetch("/api/user/preferences", { credentials: "include" })
      .then((res) => res.json())
      .then((data) => {
        const dark = !!data?.dark_mode;

        setPrefs({
          dark_mode: dark,
          notifications_enabled: data?.notifications_enabled ?? true,
        });

        document.documentElement.classList.toggle("dark", dark);
      })
      .finally(() => setLoading(false));
  }, []);

  // ================= HANDLERS =================
  const updatePref = (key: keyof PreferencesData, value: boolean) => {
    setPrefs((p) => ({ ...p, [key]: value }));

    if (key === "dark_mode") {
      document.documentElement.classList.toggle("dark", value);
      localStorage.setItem("theme", value ? "dark" : "light");
    }
  };

  // ================= SAVE =================
  const savePreferences = async () => {
    setSaving(true);
    await fetch("/api/user/preferences", {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(prefs),
    });
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        Memuat preferensi...
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <div className="-mt-4 flex items-center justify-between">
        <PageHeader
          title="Tampilan & Sistem"
          subtitle="Sesuaikan pengalaman penggunaan sesuai preferensi Anda"
          className="!mb-0"
        />
        <QuickAction
          icon={ArrowLeft}
          label="Kembali"
          onClick={() => router.push("/profile/preferensi")}
        />
      </div>

      {/* ================= HERO INFO ================= */}
      <GlassCard className="p-6 flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-500/10 flex items-center justify-center">
          <Sparkles size={22} />
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Pengaturan ini hanya memengaruhi pengalaman pribadi Anda dan tidak akan mengubah pengaturan pengguna lain.
        </p>
      </GlassCard>

      {/* ================= APPEARANCE ================= */}
      <GlassCard className="p-6 space-y-5">
        <div className="flex items-center gap-3">
          <Monitor className="text-emerald-500" />
          <h3 className="font-semibold text-sm">Tampilan</h3>
        </div>

        <CheckboxFilterItem
          label="Mode Gelap"
          description="Aktifkan tampilan gelap untuk kenyamanan mata"
          checked={prefs.dark_mode}
          onChange={(v: boolean) => updatePref("dark_mode", v)}
        />
      </GlassCard>

      {/* ================= NOTIFICATION ================= */}
      <GlassCard className="p-6 space-y-5">
        <div className="flex items-center gap-3">
          <Bell className="text-emerald-500" />
          <h3 className="font-semibold text-sm">Notifikasi</h3>
        </div>

        <CheckboxFilterItem
          label="Aktifkan Notifikasi"
          description="Izinkan aplikasi mengirimkan pemberitahuan penting"
          checked={prefs.notifications_enabled}
          onChange={(v: boolean) => updatePref("notifications_enabled", v)}
        />
      </GlassCard>

      {/* ================= ACTION ================= */}
      <div className="flex justify-end pt-2">
        <ActionButton variant="primary" loading={saving} onClick={savePreferences}>
          Simpan Perubahan
        </ActionButton>
      </div>

    </div>
  );
}
