//==========================================================================
// apps\web\app\dashboard\(company)\pengaturan\notifikasi\document\page.tsx
//==========================================================================

"use client";

import { useState } from "react";
import {
  FileText,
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
];

const JABATAN_OPTIONS = [
  { label: "Direktur", value: "direktur" },
  { label: "Admin Sistem", value: "admin_system" },
];

export default function NotificationDocumentPage() {

  const router = useRouter();
  const [open, setOpen] = useState(true);

  const [config, setConfig] = useState({
    enabled: false,
    channels: ["in_app"],
    jabatan: [] as string[],
  });

  return (
    <div className="px-4 pb-24 space-y-8">

      {/* ================= HEADER ================= */}

      <PageHeader
        title="Dokumen & Sistem"
        subtitle="Notifikasi untuk template, perubahan dokumen, dan pembaruan sistem"
        icon={<FileText size={18} />}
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
              Pengaturan Notifikasi Dokumen
            </h3>

            <p className="text-sm text-gray-500">
              Kontrol notifikasi perubahan dokumen dan sistem
            </p>

          </div>

        </button>

        {open && (

          <div className="px-6 py-5 space-y-4 border-t border-black/5 dark:border-white/10">

            <CheckboxFilterItem
              label="Aktifkan Notifikasi Dokumen"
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

            <StatusPill color="gray">
              Opsional, aktifkan sesuai kebutuhan operasional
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