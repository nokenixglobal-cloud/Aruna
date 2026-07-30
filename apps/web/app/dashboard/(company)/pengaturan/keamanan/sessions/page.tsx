//=======================================================================
// apps\web\app\dashboard\(company)\pengaturan\keamanan\sessions\page.tsx
//=======================================================================

"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Smartphone,
  Monitor,
  Globe,
  ArrowLeft,
  LogOut,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SectionTitle from "@/components/ui/common/SectionTitle";
import StatusPill from "@/components/ui/common/StatusPill";
import ActionButton from "@/components/ui/buttons/ActionButton";

export default function SessionsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSave = () => {
    setLoading(true);
    // submit API nanti
    setTimeout(() => setLoading(false), 800);
  };

  return (
    <div className="w-full px-4 pb-28 space-y-8">
      {/* HEADER */}
      <PageHeader
        title="Sesi & Perangkat"
        subtitle="Kelola sesi login dan perangkat yang terhubung ke akun"
        icon={<Smartphone size={16} />}
        gradient
        actions={
          <ActionButton
            variant="outline"
            icon={ArrowLeft}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }
      />

      {/* ===============================
          SESI AKTIF
          =============================== */}
      <GlassCard className="p-6">
        <SectionTitle
          title="Sesi Aktif"
          subtitle="Daftar sesi login yang sedang aktif"
        />

        <div className="space-y-4 mt-4">
          {/* CURRENT SESSION */}
          <div className="flex items-center justify-between p-4 rounded-xl border border-gray-200/60 dark:border-white/10 bg-gray-50/50 dark:bg-white/5">
            <div className="flex items-center gap-3">
              <Monitor size={18} className="text-indigo-500" />
              <div>
                <p className="font-medium text-gray-800 dark:text-gray-100">
                  Perangkat Saat Ini
                </p>
                <p className="text-sm text-gray-500">
                  Chrome · Windows · IP 103.45.xxx.xxx
                </p>
              </div>
            </div>
            <StatusPill label="Aktif" color="green" variant="soft" />
          </div>

          {/* OTHER SESSION */}
          <div className="flex items-center justify-between p-4 rounded-xl border border-gray-200/60 dark:border-white/10">
            <div className="flex items-center gap-3">
              <Smartphone size={18} className="text-emerald-500" />
              <div>
                <p className="font-medium text-gray-800 dark:text-gray-100">
                  Android · Mobile
                </p>
                <p className="text-sm text-gray-500">
                  Login terakhir: 10 Jan 2026 · 08:20
                </p>
              </div>
            </div>
            <ActionButton variant="outline" size="sm" icon={LogOut}>
              Akhiri
            </ActionButton>
          </div>

          {/* OTHER SESSION */}
          <div className="flex items-center justify-between p-4 rounded-xl border border-gray-200/60 dark:border-white/10">
            <div className="flex items-center gap-3">
              <Globe size={18} className="text-sky-500" />
              <div>
                <p className="font-medium text-gray-800 dark:text-gray-100">
                  Firefox · Linux
                </p>
                <p className="text-sm text-gray-500">
                  Login terakhir: 9 Jan 2026 · 22:11
                </p>
              </div>
            </div>
            <ActionButton variant="outline" size="sm" icon={LogOut}>
              Akhiri
            </ActionButton>
          </div>
        </div>
      </GlassCard>

      {/* ===============================
          KEBIJAKAN SESI
          =============================== */}
      <GlassCard className="p-6">
        <SectionTitle
          title="Kebijakan Sesi"
          subtitle="Aturan pengelolaan sesi login pengguna"
        />

        <div className="space-y-4 mt-4 text-sm text-gray-600 dark:text-gray-400">
          <ul className="list-disc pl-5 space-y-2">
            <li>Maksimal jumlah sesi aktif per user</li>
            <li>Auto logout jika tidak aktif</li>
            <li>Logout otomatis saat ganti password</li>
            <li>Paksa logout semua sesi jika terdeteksi risiko</li>
          </ul>
        </div>
      </GlassCard>

      {/* ===============================
          ACTION
          =============================== */}
      <div className="flex justify-end gap-2">
        <ActionButton variant="outline" onClick={() => router.back()}>
          Batal
        </ActionButton>
        <ActionButton
          variant="primary"
          onClick={handleSave}
          disabled={loading}
        >
          Simpan Perubahan
        </ActionButton>
      </div>
    </div>
  );
}
