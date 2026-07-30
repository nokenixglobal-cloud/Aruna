//===================================================
// apps\web\app\admin\settings\notifications\page.tsx
//===================================================

"use client";

import { useEffect, useState } from "react";
import AdminGuard from "../../adminGuard";
import PageHeader from "@/components/ui/common/PageHeader";
import { Bell } from "lucide-react";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import EmptyState from "@/components/ui/common/EmptyState";

interface NotificationConfig {
  id?: number;
  channel: "email" | "wa" | "telegram";
  enabled: boolean;
  sender_name?: string;
  api_key?: string;
  webhook_url?: string;
}

export default function NotificationSettingsPage() {
  const [configs, setConfigs] = useState<NotificationConfig[]>([]);
  const [loading, setLoading] = useState(true);

  const loadConfigs = async () => {
    setLoading(true);
    try {
      const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
      const res = await fetch(`${API}/admin/settings/notifications`, { credentials: "include" });
      const json = await res.json();
      if (Array.isArray(json.data)) setConfigs(json.data);
    } catch (e) {
      setConfigs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConfigs();
  }, []);

  return (
    <AdminGuard>
      <div className="space-y-8">
        <PageHeader
          title="Notifikasi & Pesan"
          subtitle="Atur saluran notifikasi untuk sistem Aruna"
          icon={<Bell className="w-10 h-10 text-teal-400" />}
        />

        {loading && <p className="text-gray-400">Memuat data...</p>}

        {!loading && configs.length === 0 && (
          <EmptyState
            title="Belum Ada Konfigurasi Notifikasi"
            description="Tambahkan konfigurasi notifikasi untuk mengirim pesan otomatis."
          />
        )}

        {!loading && configs.length > 0 && (
          <div className="space-y-6">
            {configs.map((cfg) => (
              <div
                key={cfg.id}
                className="bg-white/10 border border-white/20 backdrop-blur rounded-2xl p-6 space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <h3 className="text-xl font-semibold text-teal-300 capitalize">{cfg.channel}</h3>

                  {cfg.enabled ? (
                    <span className="bg-green-600/20 text-green-300 px-3 py-1 rounded-lg text-sm">Aktif</span>
                  ) : (
                    <span className="bg-gray-600/20 text-gray-300 px-3 py-1 rounded-lg text-sm">Nonaktif</span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <TextInput
                    label="Nama Pengirim"
                    defaultValue={cfg.sender_name}
                    placeholder="Aruna System"
                  />

                  <TextInput
                    label="API Key / Token"
                    defaultValue={cfg.api_key}
                    placeholder="••••••••••"
                  />

                  <TextInput
                    label="Webhook URL"
                    defaultValue={cfg.webhook_url}
                    placeholder="https://example.com/webhook"
                  />

                  <SelectDropdown
                    label="Channel"
                    defaultValue={cfg.channel}
                    placeholder="Pilih Channel"
                    options={[
                      { label: "Email", value: "email" },
                      { label: "WhatsApp", value: "wa" },
                      { label: "Telegram", value: "telegram" }
                    ]}
                  />
                </div>

                <div className="pt-4">
                  <ActionButton>Simpan Perubahan</ActionButton>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ==== Tambah konfigurasi baru ==== */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Tambah Konfigurasi Notifikasi</h2>
          <div className="bg-white/10 border border-white/20 backdrop-blur rounded-2xl p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <SelectDropdown
              label="Channel"
              placeholder="Pilih Channel"
              options={[
                { label: "Email", value: "email" },
                { label: "WhatsApp", value: "wa" },
                { label: "Telegram", value: "telegram" }
              ]}
            />
            <ActionButton>Tambah</ActionButton>
          </div>
        </div>
      </div>
    </AdminGuard>
  );
}
