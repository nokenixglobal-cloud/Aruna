//==============================================================================
// apps\web\app\dashboard\(company)\pengaturan\keamanan\sensitive-access\page.tsx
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
import clsx from "clsx";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import StatusPill from "@/components/ui/common/StatusPill";

/* =========================================================
MOCK DATA — BACKEND READY
========================================================= */

const ACTION_RULES = [
  {
    key: "budget.revise",
    group: "Keuangan",
    label: "Revisi Anggaran",
    description: "Perubahan nilai dan struktur anggaran",
    icon: <Wallet size={16} />,
    requirePassword: true,
    roles: ["admin", "owner"],
  },
  {
    key: "budget.delete",
    group: "Keuangan",
    label: "Hapus Anggaran",
    description: "Penghapusan data anggaran secara permanen",
    icon: <Trash2 size={16} />,
    requirePassword: true,
    roles: ["owner"],
  },
  {
    key: "budget.approve",
    group: "Keuangan",
    label: "Approve Anggaran",
    description: "Persetujuan final anggaran",
    icon: <CheckCircle2 size={16} />,
    requirePassword: true,
    roles: ["owner"],
  },
  {
    key: "master.edit",
    group: "Sistem",
    label: "Edit Master Data",
    description: "Perubahan data inti sistem",
    icon: <Settings size={16} />,
    requirePassword: false,
    roles: ["admin"],
  },
];

const ROLE_OPTIONS = [
  { label: "Admin", value: "admin" },
  { label: "Owner", value: "owner" },
  { label: "Manager", value: "manager" },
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
        title="Aksi Sensitif & Keamanan"
        subtitle="Atur konfirmasi dan notifikasi untuk aksi berisiko tinggi"
        icon={<ShieldCheck size={18} />}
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
                    Pengaturan keamanan untuk modul {group.toLowerCase()}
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

                        <SelectDropdown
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
          onClick={() => router.back()}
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