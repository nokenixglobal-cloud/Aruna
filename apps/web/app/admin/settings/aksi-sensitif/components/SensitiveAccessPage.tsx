//==============================================================================
// apps\web\app\admin\settings\aksi-sensitif\components\SensitiveAccessPage.tsx
//==============================================================================

"use client";

import { useState } from "react";
import {
  ShieldCheck,
  Wallet,
  Trash2,
  CheckCircle2,
  Settings,
  ArrowLeft,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import StatusPill from "@/components/ui/common/StatusPill";

/* =========================================================
MOCK DATA — SYSTEM POLICY CONCEPT
========================================================= */

const ACTION_RULES = [
  {
    key: "system.bank-account.update",
    group: "Keuangan System",
    label: "Ubah rekening penerimaan System",
    description: "Perubahan rekening tujuan pembayaran onboarding dan marketplace",
    icon: <Wallet size={16} />,
    requirePassword: true,
    roles: ["super_admin"],
  },
  {
    key: "customer-data.delete",
    group: "Data Pelanggan",
    label: "Hapus permanen Company/Tenant",
    description: "Penghapusan permanen data bisnis pelanggan setelah masa retensi",
    icon: <Trash2 size={16} />,
    requirePassword: true,
    roles: ["super_admin"],
  },
  {
    key: "onboarding.approve",
    group: "Onboarding",
    label: "Persetujuan akhir onboarding",
    description: "Approval aktivasi Company/Tenant setelah tahapan verifikasi dan pembayaran",
    icon: <CheckCircle2 size={16} />,
    requirePassword: true,
    roles: ["super_admin"],
  },
  {
    key: "onboarding.verify",
    group: "Onboarding",
    label: "Verifikasi dokumen penanggung jawab",
    description: "Pemeriksaan dokumen identitas pada pengajuan bisnis",
    icon: <ShieldCheck size={16} />,
    requirePassword: true,
    roles: ["admin_ho", "admin_ro", "super_admin"],
  },
  {
    key: "system.pricing.update",
    group: "Konfigurasi System",
    label: "Ubah harga onboarding",
    description: "Perubahan tarif paket dan add-on layanan System",
    icon: <Settings size={16} />,
    requirePassword: true,
    roles: ["super_admin"],
  },
];

const ROLE_OPTIONS = [
  { label: "Super Admin", value: "super_admin" },
  { label: "Admin HO", value: "admin_ho" },
  { label: "Admin RO", value: "admin_ro" },
];

export default function SensitiveAccessPage() {
  const router = useRouter();

  const [rules, setRules] = useState(ACTION_RULES);

  const [openGroup, setOpenGroup] = useState<Record<string, boolean>>({});

  const groups = Array.from(new Set(rules.map((r) => r.group)));

  return (
    <div className="w-full px-4 pb-24 space-y-8">

      {/* ================= HEADER ================= */}

      <PageHeader
        title="Aksi Sensitif System"
        subtitle="Konsep pengaturan konfirmasi untuk tindakan berisiko tinggi di tingkat System. Pengaturan ini masih berupa contoh dan belum tersimpan."
        icon={<ShieldCheck size={18} />}
        gradient
        actions={
          <ActionButton
            variant="outline"
            icon={ArrowLeft}
            onClick={() => router.push("/admin/settings")}
          >
            Kembali
          </ActionButton>
        }
      />

      {/* ================= GROUP LIST ================= */}

      <div className="space-y-4">

        {groups.map((group) => {

          const items = rules.filter((r) => r.group === group);
          const isOpen = openGroup[group] ?? true;

          return (
            <GlassCard key={group} className="p-0 overflow-hidden">

              {/* ================= GROUP HEADER ================= */}

              <button
                type="button"
                onClick={() =>
                  setOpenGroup((prev) => ({
                    ...prev,
                    [group]: !isOpen,
                  }))
                }
                className="
                  w-full px-6 py-4
                  flex items-start gap-3
                  text-left select-none
                  hover:bg-white/40 dark:hover:bg-white/5
                  transition
                "
              >

                <div className="pt-1">
                  {isOpen ? (
                    <ChevronDown size={18} />
                  ) : (
                    <ChevronRight size={18} />
                  )}
                </div>

                <div className="flex-1">
                  <h3 className="text-lg font-semibold">
                    {group}
                  </h3>
                  <p className="text-sm text-gray-500 mt-0.5">
                    Contoh tindakan penting pada area {group.toLowerCase()}
                  </p>
                </div>

              </button>

              {/* ================= GROUP CONTENT ================= */}

              {isOpen && (

                <div className="divide-y divide-gray-200 dark:divide-white/10">

                  {items.map((rule) => (

                    <div
                      key={rule.key}
                      className="
                        grid grid-cols-12 gap-4
                        px-6 py-5
                        items-center
                      "
                    >

                      {/* AKSI */}

                      <div className="col-span-5 flex gap-3">

                        <div className="mt-1 text-primary">
                          {rule.icon}
                        </div>

                        <div>
                          <div className="font-medium">
                            {rule.label}
                          </div>

                          <div className="text-xs text-gray-500">
                            {rule.description}
                          </div>
                        </div>

                      </div>

                      {/* CHECKBOX SECURITY */}

                      <div className="col-span-2">

                        <CheckboxFilterItem
                          checked={rule.requirePassword}
                          label="Konfirmasi Password"
                          onChange={(val) => {
                            setRules((prev) =>
                              prev.map((r) =>
                                r.key === rule.key
                                  ? {
                                      ...r,
                                      requirePassword: val,
                                    }
                                  : r
                              )
                            );
                          }}
                        />

                      </div>

                      {/* STATUS */}

                      <div className="col-span-2">

                        <StatusPill
                          color={
                            rule.requirePassword
                              ? "amber"
                              : "gray"
                          }
                        >
                          {rule.requirePassword
                            ? "Dilindungi"
                            : "Tidak Aktif"}
                        </StatusPill>

                      </div>

                      {/* ROLES */}

                      <div className="col-span-3">

                        <SearchableSelect
                          multiple
                          value={rule.roles}
                          options={ROLE_OPTIONS}
                          onChange={(vals) => {
                            setRules((prev) =>
                              prev.map((r) =>
                                r.key === rule.key
                                  ? {
                                      ...r,
                                      roles: vals as string[],
                                    }
                                  : r
                              )
                            );
                          }}
                        />

                      </div>

                    </div>

                  ))}

                </div>

              )}

            </GlassCard>
          );
        })}

      </div>

      {/* ================= FOOTER ================= */}

      <div className="flex justify-end gap-2 pt-6">

        <ActionButton
          variant="outline"
          onClick={() => router.push("/admin/settings")}
        >
          Batal
        </ActionButton>

        <ActionButton variant="primary">
          Simpan Perubahan
        </ActionButton>

      </div>

    </div>
  );
}
