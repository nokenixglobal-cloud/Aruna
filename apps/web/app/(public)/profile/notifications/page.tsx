//==============================================================
// D:\aruna\apps\web\app\(public)\profile\notifications\page.tsx
//==============================================================

"use client";

import { useState } from "react";
import { ArrowLeft, Bell, MessageCircle, Tag, Shield } from "lucide-react";
import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import QuickAction from "@/components/ui/buttons/QuickAction";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";

export default function NotificationsPage() {
  const router = useRouter();
  const [prefs, setPrefs] = useState({
    transaksi: true,
    chat: true,
    promo: true,
    system: true,
  });

  const update = (key: keyof typeof prefs, value: boolean) => {
    setPrefs((p) => ({ ...p, [key]: value }));
  };

  const save = async () => {
    await fetch("/api/user/notification-settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(prefs),
    });
  };

  return (
    <div className="space-y-10">
      <div className="-mt-4 flex items-center justify-between">
        <PageHeader
          title="Notifikasi"
          subtitle="Kelola preferensi notifikasi akun Anda"
          className="!mb-0"
        />
        <QuickAction
          icon={ArrowLeft}
          label="Kembali"
          onClick={() => router.push("/profile/preferensi")}
        />
      </div>

      {/* INFO BANNER */}
      <GlassCard className="p-6 flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-500/10 flex items-center justify-center">
          <Bell size={22} />
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Anda dapat mengatur jenis notifikasi yang ingin diterima. Perubahan akan langsung berlaku setelah disimpan.
        </p>
      </GlassCard>

      {/* SETTINGS PANEL */}
      <GlassCard className="p-6 space-y-6">

        <CheckboxFilterItem
          icon={<Tag size={18} />}
          label="Transaksi"
          description="Update status pesanan, pembayaran, dan pengiriman"
          checked={prefs.transaksi}
          onChange={(v: boolean) => update("transaksi", v)}
        />

        <CheckboxFilterItem
          icon={<MessageCircle size={18} />}
          label="Pesan & Chat"
          description="Notifikasi pesan dari penjual atau pembeli"
          checked={prefs.chat}
          onChange={(v: boolean) => update("chat", v)}
        />

        <CheckboxFilterItem
          icon={<Bell size={18} />}
          label="Promo & Informasi"
          description="Diskon, promo spesial, dan pengumuman marketplace"
          checked={prefs.promo}
          onChange={(v: boolean) => update("promo", v)}
        />

        <CheckboxFilterItem
          icon={<Shield size={18} />}
          label="Sistem & Keamanan"
          description="Login, perubahan password, dan aktivitas penting akun"
          checked={prefs.system}
          onChange={(v: boolean) => update("system", v)}
        />

      </GlassCard>

      {/* ACTION */}
      <div className="flex justify-end">
        <ActionButton variant="primary" onClick={save}>
          Simpan Preferensi
        </ActionButton>
      </div>

    </div>
  );
}
