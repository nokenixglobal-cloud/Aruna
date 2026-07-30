//==========================================================================
//apps\web\app\dashboard\(company)\pengaturan\keamanan\access-rules\page.tsx
//==========================================================================

"use client";

import { useState } from "react";
import {
  Shield,
  Smartphone,
  Globe,
  ArrowLeft,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import TextInput from "@/components/ui/forms/TextInput";
import StatusPill from "@/components/ui/common/StatusPill";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";

/* =========================================================
OPTIONS
========================================================= */

const JABATAN_OPTIONS = [
  { label: "Direktur", value: "direktur" },
  { label: "Finance Manager", value: "finance_manager" },
  { label: "Admin Sistem", value: "admin_system" },
];

export default function AccessRulesPage() {
  const router = useRouter();

  /* ================= UI STATE ================= */

  const [openSection, setOpenSection] = useState<Record<string, boolean>>({
    jabatan: true,
    waktu: false,
    perangkat: false,
    ip: false,
  });

  /* ================= SETTINGS ================= */

  const [rules, setRules] = useState({
    jabatan: ["direktur"],
    jamMulai: "08:00",
    jamSelesai: "18:00",
    allowMobile: true,
    allowDesktop: true,
    allowedIPs: "",
  });

  return (
    <div className="w-full px-4 pb-24 space-y-8">

      {/* ================= HEADER ================= */}

      <PageHeader
        title="Pembatasan Akses"
        subtitle="Batasi akses sistem berdasarkan jabatan, waktu, dan perangkat"
        icon={<Shield size={18} />}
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

      {/* =====================================================
      1. PEMBATASAN BERDASARKAN JABATAN
      ===================================================== */}

      <GlassCard className="p-0 overflow-hidden">

        <button
          onClick={() =>
            setOpenSection((p) => ({ ...p, jabatan: !p.jabatan }))
          }
          className="w-full px-6 py-4 flex items-start gap-3 text-left"
        >

          <div className="pt-1">
            {openSection.jabatan ? (
              <ChevronDown size={18} />
            ) : (
              <ChevronRight size={18} />
            )}
          </div>

          <div>
            <h3 className="text-lg font-semibold">
              Pembatasan Berdasarkan Jabatan
            </h3>
            <p className="text-sm text-gray-500">
              Tentukan jabatan mana yang dikenakan pembatasan akses
            </p>
          </div>

        </button>

        {openSection.jabatan && (

          <div className="px-6 py-5 space-y-4">

            <SelectDropdown
              multiple
              label="Jabatan yang Dibatasi"
              value={rules.jabatan}
              options={JABATAN_OPTIONS}
              onChange={(vals) =>
                setRules((p) => ({
                  ...p,
                  jabatan: vals as string[],
                }))
              }
            />

            <StatusPill color="amber">
              Pembatasan hanya berlaku untuk jabatan terpilih
            </StatusPill>

          </div>

        )}

      </GlassCard>

      {/* =====================================================
      2. PEMBATASAN WAKTU AKSES
      ===================================================== */}

      <GlassCard className="p-0 overflow-hidden">

        <button
          onClick={() =>
            setOpenSection((p) => ({ ...p, waktu: !p.waktu }))
          }
          className="w-full px-6 py-4 flex items-start gap-3 text-left"
        >

          <div className="pt-1">
            {openSection.waktu ? (
              <ChevronDown size={18} />
            ) : (
              <ChevronRight size={18} />
            )}
          </div>

          <div>
            <h3 className="text-lg font-semibold">
              Pembatasan Waktu Akses
            </h3>
            <p className="text-sm text-gray-500">
              Batasi jam login untuk keamanan tambahan
            </p>
          </div>

        </button>

        {openSection.waktu && (

          <div className="px-6 py-5 grid grid-cols-1 md:grid-cols-2 gap-5">

            <TextInput
              type="time"
              label="Jam Mulai"
              value={rules.jamMulai}
              onChange={(value) =>
                setRules((p) => ({
                  ...p,
                  jamMulai: String(value),
                }))
              }
            />
            <TextInput
              type="time"
              label="Jam Selesai"
              value={rules.jamSelesai}
              onChange={(value) =>
                setRules((p) => ({
                  ...p,
                  jamSelesai: String(value),
                }))
              }
            />
          </div>

        )}

      </GlassCard>

      {/* =====================================================
      3. PEMBATASAN PERANGKAT
      ===================================================== */}

      <GlassCard className="p-0 overflow-hidden">

        <button
          onClick={() =>
            setOpenSection((p) => ({ ...p, perangkat: !p.perangkat }))
          }
          className="w-full px-6 py-4 flex items-start gap-3 text-left"
        >

          <div className="pt-1">
            {openSection.perangkat ? (
              <ChevronDown size={18} />
            ) : (
              <ChevronRight size={18} />
            )}
          </div>

          <div>
            <h3 className="text-lg font-semibold">
              Pembatasan Perangkat
            </h3>
            <p className="text-sm text-gray-500">
              Tentukan jenis perangkat yang diizinkan
            </p>
          </div>

        </button>

        {openSection.perangkat && (

          <div className="px-6 py-5 space-y-4">

            <CheckboxFilterItem
              label="Izinkan Mobile"
              icon={<Smartphone size={16} />}
              checked={rules.allowMobile}
              onChange={(v) =>
                setRules((p) => ({
                  ...p,
                  allowMobile: v,
                }))
              }
            />

            <CheckboxFilterItem
              label="Izinkan Desktop / Web"
              icon={<Globe size={16} />}
              checked={rules.allowDesktop}
              onChange={(v) =>
                setRules((p) => ({
                  ...p,
                  allowDesktop: v,
                }))
              }
            />

          </div>

        )}

      </GlassCard>

      {/* =====================================================
      4. PEMBATASAN IP ADDRESS
      ===================================================== */}

      <GlassCard className="p-0 overflow-hidden">

        <button
          onClick={() =>
            setOpenSection((p) => ({ ...p, ip: !p.ip }))
          }
          className="w-full px-6 py-4 flex items-start gap-3 text-left"
        >

          <div className="pt-1">
            {openSection.ip ? (
              <ChevronDown size={18} />
            ) : (
              <ChevronRight size={18} />
            )}
          </div>

          <div>
            <h3 className="text-lg font-semibold">
              Pembatasan IP Address
            </h3>
            <p className="text-sm text-gray-500">
              Batasi akses hanya dari IP tertentu (opsional)
            </p>
          </div>

        </button>

        {openSection.ip && (

          <div className="px-6 py-5 space-y-4">

            <TextInput
              label="Daftar IP yang Diizinkan"
              placeholder="Contoh: 192.168.1.1, 103.23.45.0/24"
              value={rules.allowedIPs}
              onChange={(value) =>
                setRules((p) => ({
                  ...p,
                  allowedIPs: String(value),
                }))
              }
            />

            <p className="text-xs text-gray-500">
              Kosongkan jika tidak ingin membatasi IP
            </p>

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
          Simpan Pembatasan
        </ActionButton>

      </div>

    </div>
  );
}