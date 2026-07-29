//=====================================================================================
// D:\aruna\apps\web\app\dashboard\pengaturan\notifikasi\notification-security\page.tsx
//=====================================================================================

"use client";

import { useState } from "react";
import {
  ShieldAlert,
  ChevronDown,
  ChevronRight,
  ArrowLeft,
} from "lucide-react";
import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import StatusPill from "@/components/ui/common/StatusPill";

/* =========================================================
OPTIONS
========================================================= */

const CHANNEL_OPTIONS = [
  { label: "In-App", value: "in_app" },
  { label: "Email", value: "email" },
  { label: "WhatsApp", value: "whatsapp" },
];

const JABATAN_OPTIONS = [
  { label: "Admin Sistem", value: "admin_system" },
  { label: "Direktur", value: "direktur" },
];

export default function NotificationSecurityPage() {

  const router = useRouter();
  const [open, setOpen] = useState(true);

  const [config, setConfig] = useState({
    enabled: true,
    channels: ["in_app"],
    jabatan: ["admin_system"],
  });

  return (
    <div className="px-4 pb-24 space-y-8">

      {/* ================= HEADER ================= */}

      <PageHeader
        title="Keamanan & Akses"
        subtitle="Notifikasi untuk login, akses ditolak, dan aktivitas mencurigakan"
        icon={<ShieldAlert size={18} />}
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

      {/* ================= SETTINGS ================= */}

      <GlassCard className="p-0 overflow-hidden">

        <button
          onClick={() => setOpen(!open)}
          className="w-full px-6 py-4 flex items-start gap-3 text-left"
        >

          <div className="pt-1">
            {open
              ? <ChevronDown size={18} />
              : <ChevronRight size={18} />}
          </div>

          <div>
            <h3 className="text-lg font-semibold">
              Pengaturan Notifikasi Keamanan
            </h3>

            <p className="text-sm text-gray-500">
              Kontrol peringatan untuk kejadian berisiko tinggi
            </p>
          </div>

        </button>

        {open && (

          <div className="px-6 py-5 space-y-4 border-t border-black/5 dark:border-white/10">

            <CheckboxFilterItem
              label="Aktifkan Notifikasi Keamanan"
              checked={config.enabled}
              onChange={(v) =>
                setConfig((p) => ({
                  ...p,
                  enabled: v,
                }))
              }
            />

            <SelectDropdown
              multiple
              label="Media Notifikasi"
              value={config.channels}
              options={CHANNEL_OPTIONS}
              onChange={(vals) =>
                setConfig((p) => ({
                  ...p,
                  channels: vals as string[],
                }))
              }
            />

            <SelectDropdown
              multiple
              label="Jabatan Penerima"
              value={config.jabatan}
              options={JABATAN_OPTIONS}
              onChange={(vals) =>
                setConfig((p) => ({
                  ...p,
                  jabatan: vals as string[],
                }))
              }
            />

            <StatusPill color="red">
              Sangat disarankan selalu aktif
            </StatusPill>

          </div>

        )}

      </GlassCard>

      {/* ================= FOOTER ================= */}

      <div className="flex justify-end gap-2 pt-6">

        <ActionButton
          variant="outline"
          onClick={() => router.back()}
        >
          Batal
        </ActionButton>

        <ActionButton variant="primary">
          Simpan Pengaturan
        </ActionButton>

      </div>

    </div>
  );
}