//==================================================================================
// D:\aruna\apps\web\app\dashboard\pengaturan\keamanan\password-autentikasi\page.tsx
//==================================================================================

"use client";

import { useState } from "react";
import {
  Key,
  ShieldCheck,
  Smartphone,
  ArrowLeft,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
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

const MFA_METHODS = [
  { label: "OTP Email", value: "email" },
  { label: "OTP WhatsApp", value: "whatsapp" },
  { label: "Authenticator App", value: "authenticator" },
];

export default function PasswordAutentikasiPage() {
  const router = useRouter();

  /* ================= UI STATE ================= */

  const [open, setOpen] = useState({
    policy: true,
    mfa: false,
    session: false,
  });

  /* ================= SETTINGS STATE ================= */

  const [settings, setSettings] = useState({
    minLength: 8,
    requireUpper: true,
    requireNumber: true,
    requireSymbol: false,
    passwordExpiry: 90,

    mfaEnabled: true,
    mfaForJabatan: ["direktur"],
    mfaMethods: ["email"],

    sessionTimeout: 30,
    forceLogoutOnPasswordChange: true,
  });

  return (
    <div className="w-full px-4 pb-24 space-y-8">

      {/* ================= HEADER ================= */}

      <PageHeader
        title="Password & Autentikasi"
        subtitle="Atur kebijakan password, autentikasi berlapis, dan sesi pengguna"
        icon={<Key size={18} />}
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
      1. PASSWORD POLICY
      ===================================================== */}

      <GlassCard className="p-0 overflow-hidden">

        <button
          onClick={() =>
            setOpen((p) => ({ ...p, policy: !p.policy }))
          }
          className="w-full px-6 py-4 flex items-start gap-3 text-left"
        >

          <div className="pt-1">
            {open.policy ? (
              <ChevronDown size={18} />
            ) : (
              <ChevronRight size={18} />
            )}
          </div>

          <div>
            <h3 className="text-lg font-semibold">
              Kebijakan Password
            </h3>
            <p className="text-sm text-gray-500">
              Atur standar keamanan password untuk seluruh pengguna
            </p>
          </div>

        </button>

        {open.policy && (

          <div className="px-6 py-5 grid grid-cols-1 md:grid-cols-2 gap-5">

            <TextInput
              type="number"
              label="Panjang Minimum Password"
              value={settings.minLength}
              onChange={(e) =>
                setSettings((p) => ({
                  ...p,
                  minLength: Number(e.target.value),
                }))
              }
            />

            <TextInput
              type="number"
              label="Masa Berlaku Password (hari)"
              value={settings.passwordExpiry}
              onChange={(e) =>
                setSettings((p) => ({
                  ...p,
                  passwordExpiry: Number(e.target.value),
                }))
              }
            />

            <CheckboxFilterItem
              label="Wajib Huruf Besar"
              checked={settings.requireUpper}
              onChange={(v) =>
                setSettings((p) => ({ ...p, requireUpper: v }))
              }
            />

            <CheckboxFilterItem
              label="Wajib Angka"
              checked={settings.requireNumber}
              onChange={(v) =>
                setSettings((p) => ({ ...p, requireNumber: v }))
              }
            />

            <CheckboxFilterItem
              label="Wajib Simbol"
              checked={settings.requireSymbol}
              onChange={(v) =>
                setSettings((p) => ({ ...p, requireSymbol: v }))
              }
            />

            <StatusPill color="amber">
              Berlaku untuk seluruh user dalam company
            </StatusPill>

          </div>

        )}
      </GlassCard>

      {/* =====================================================
      2. MULTI FACTOR AUTHENTICATION
      ===================================================== */}

      <GlassCard className="p-0 overflow-hidden">

        <button
          onClick={() =>
            setOpen((p) => ({ ...p, mfa: !p.mfa }))
          }
          className="w-full px-6 py-4 flex items-start gap-3 text-left"
        >

          <div className="pt-1">
            {open.mfa ? (
              <ChevronDown size={18} />
            ) : (
              <ChevronRight size={18} />
            )}
          </div>

          <div>
            <h3 className="text-lg font-semibold">
              Autentikasi Berlapis (MFA)
            </h3>
            <p className="text-sm text-gray-500">
              Tambahan lapisan keamanan untuk jabatan sensitif
            </p>
          </div>

        </button>

        {open.mfa && (

          <div className="px-6 py-5 space-y-5">

            <CheckboxFilterItem
              label="Aktifkan MFA"
              icon={<ShieldCheck size={16} />}
              checked={settings.mfaEnabled}
              onChange={(v) =>
                setSettings((p) => ({ ...p, mfaEnabled: v }))
              }
            />

            <SelectDropdown
              multiple
              label="Jabatan Wajib MFA"
              value={settings.mfaForJabatan}
              options={JABATAN_OPTIONS}
              onChange={(vals) =>
                setSettings((p) => ({
                  ...p,
                  mfaForJabatan: vals as string[],
                }))
              }
            />

            <SelectDropdown
              multiple
              label="Metode MFA"
              value={settings.mfaMethods}
              options={MFA_METHODS}
              onChange={(vals) =>
                setSettings((p) => ({
                  ...p,
                  mfaMethods: vals as string[],
                }))
              }
            />

            <StatusPill color="emerald">
              MFA hanya diminta saat login & aksi sensitif
            </StatusPill>

          </div>

        )}

      </GlassCard>

      {/* =====================================================
      3. SESSION & DEVICE CONTROL
      ===================================================== */}

      <GlassCard className="p-0 overflow-hidden">

        <button
          onClick={() =>
            setOpen((p) => ({ ...p, session: !p.session }))
          }
          className="w-full px-6 py-4 flex items-start gap-3 text-left"
        >

          <div className="pt-1">
            {open.session ? (
              <ChevronDown size={18} />
            ) : (
              <ChevronRight size={18} />
            )}
          </div>

          <div>
            <h3 className="text-lg font-semibold">
              Manajemen Sesi & Perangkat
            </h3>
            <p className="text-sm text-gray-500">
              Kontrol durasi sesi dan keamanan perangkat login
            </p>
          </div>

        </button>

        {open.session && (

          <div className="px-6 py-5 grid grid-cols-1 md:grid-cols-2 gap-5">

            <TextInput
              type="number"
              label="Timeout Sesi (menit)"
              value={settings.sessionTimeout}
              onChange={(e) =>
                setSettings((p) => ({
                  ...p,
                  sessionTimeout: Number(e.target.value),
                }))
              }
            />

            <CheckboxFilterItem
              label="Logout Paksa Saat Password Diganti"
              icon={<Smartphone size={16} />}
              checked={settings.forceLogoutOnPasswordChange}
              onChange={(v) =>
                setSettings((p) => ({
                  ...p,
                  forceLogoutOnPasswordChange: v,
                }))
              }
            />

            <StatusPill color="gray">
              Seluruh sesi aktif akan tercatat di Audit Aktivitas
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