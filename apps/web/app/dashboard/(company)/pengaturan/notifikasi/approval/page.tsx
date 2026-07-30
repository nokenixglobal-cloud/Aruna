//==========================================================================
// apps\web\app\dashboard\(company)\pengaturan\notifikasi\approval\page.tsx
//==========================================================================

"use client";

import { useState } from "react";
import {
  CheckCircle2,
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
  { label: "Direktur", value: "direktur" },
  { label: "Finance Manager", value: "finance_manager" },
  { label: "Admin Sistem", value: "admin_system" },
];

export default function NotificationApprovalPage() {

  const router = useRouter();
  const [open, setOpen] = useState(true);

  const [config, setConfig] = useState({
    enabled: true,
    channels: ["in_app", "email"],
    jabatan: ["direktur"],
  });

  return (
    <div className="px-4 pb-24 space-y-8">

      {/* ================= HEADER ================= */}

      <PageHeader
        title="Approval & Aksi Sensitif"
        subtitle="Atur notifikasi untuk persetujuan dan tindakan berisiko tinggi"
        icon={<CheckCircle2 size={18} />}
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
              Pengaturan Notifikasi Approval
            </h3>

            <p className="text-sm text-gray-500">
              Tentukan kanal dan penerima notifikasi approval
            </p>
          </div>

        </button>

        {open && (

          <div className="px-6 py-5 space-y-4 border-t border-black/5 dark:border-white/10">

            <CheckboxFilterItem
              label="Aktifkan Notifikasi Approval"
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

            <StatusPill color="amber">
              Disarankan aktif untuk jabatan strategis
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