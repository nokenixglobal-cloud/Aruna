// ========================================================================
// apps\web\app\dashboard\(company)\pengaturan\approval\konfigurasi\page.tsx
// ========================================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Save,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import ActionBar from "@/components/ui/common/ActionBar";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";

import axios from "@/lib/axios";

type MenuItem = {
  id: string;
  label: string;
  key: string;
  module?: string;
  permission_key: string;
  order_number?: number;
  is_base_menu?: boolean;
  parent_id?: string | null;
  group_name?: string;
  children?: MenuItem[];
};

type ApprovalConfig = {
  needApproval: boolean;
  approvalLevel: number;
  workflowMode: "SEQ" | "PAR";
};

export default function ApprovalWorkflowPage() {
  const router = useRouter();
  const [menuTree, setMenuTree] = useState<MenuItem[]>([]);
  const [openMenu, setOpenMenu] = useState<Record<string, boolean>>({});
  const [config, setConfig] = useState<
    Record<string, ApprovalConfig>
  >({});
  const [units, setUnits] = useState<any[]>([]);
  const [companyId, setCompanyId] = useState<string | null>(null);

  /* ================= LOAD COMPANY ================= */

  useEffect(() => {
    const loadCompany = async () => {
      const res = await axios.get("/core/company/me");
      const company = res.data?.data ?? {};
      setUnits(company.units ?? []);
      setCompanyId(
        company?.id ?? null
      );
    };
    loadCompany();
  }, []);

  /* ================= LOAD MENUS ================= */

  useEffect(() => {
    const loadMenus = async () => {
      const res = await axios.get("/menus/sidebar", {
        withCredentials: true
      });
      const menus: MenuItem[] =
        res.data?.data ?? res.data ?? [];
      setMenuTree(menus);
    };
    loadMenus();
  }, []);

  /* ================= LOAD CONFIG ================= */

  useEffect(() => {
    if (!companyId) return;
    const loadConfig = async () => {
      const res = await axios.get(
        `/company/${companyId}/approval-config`,
        { withCredentials: true }
      );
      const data = res.data ?? [];
      const map: Record<string, ApprovalConfig> = {};
      data.forEach((row: any) => {
        map[row.menuId] = {
          needApproval: row.needApproval,
          approvalLevel: row.approvalLevel,
          workflowMode: row.workflowMode,
        };
      });
      setConfig(map);
    };
    loadConfig();
  }, [companyId]);

  /* ================= HELPERS ================= */

  const toggleMenu = (id: string) => {
    setOpenMenu(prev => ({
      ...prev,
      [id]: !prev[id],
    }));
  };
  const changeConfig = (
    menuId: string,
    field: keyof ApprovalConfig,
    value: any
  ) => {

    setConfig(prev => ({
      ...prev,
      [menuId]: {
        ...prev[menuId],
        [field]: value,
      },
    }));
  };

  const resolveUnitName = (menu: MenuItem) => {
    const unit = units.find((u: any) =>
      u.bidang_usaha?.[0]?.nama
        ?.toLowerCase()
        .replace(/ & /g, "-")
        .replace(/ /g, "-")
        .includes(menu.module?.toLowerCase())
    );
    return unit?.unit_name ?? menu.label;
  };

  /* ================= SAVE ================= */
  const handleSave = async () => {
    if (!companyId) {
      alert("Company tidak ditemukan");
      return;
    }
    try {
      for (const [menu_id, val] of Object.entries(config)) {
        await axios.put(
          `/company/${companyId}/approval-config`,
          {
            menu_id,
            need_approval: val.needApproval ?? false,
            approval_level: val.approvalLevel ?? 0,
            workflow_mode: val.workflowMode ?? "SEQ",
          },
          { withCredentials: true }
        );
      }
      alert("Konfigurasi approval berhasil disimpan");
      router.push("/dashboard/pengaturan/approval");
    } catch (err: any) {
      console.error("SAVE ERROR:", err?.response?.data || err);
      alert("Gagal menyimpan konfigurasi approval");
    }
  };

  /* ================= RENDER ================= */

  return (
    <div className="px-4 pb-28 space-y-8">
      <PageHeader
        title="Approval & Workflow"
        subtitle="Pusat kendali alur persetujuan lintas modul perusahaan"
        icon={<ShieldCheck size={24} />}
        className="mt-8"
        actions={
          <ActionButton
            variant="secondary"
            icon={<ArrowLeft size={16} />}
            onClick={() =>
              router.push("/dashboard/pengaturan/approval")
            }
          >
            Kembali
          </ActionButton>
        }
      />

      <ActionBar
        title="Konfigurasi Approval Sistem"
        icon={<ShieldCheck size={20} />}
      />
      <div className="space-y-6">
        {menuTree.map(menu => {
          const isOpen = openMenu[menu.id] ?? true;
          return (
            <GlassCard key={menu.id}>
              {/* HEADER */}
              <div
                className="flex items-center justify-between cursor-pointer"
                onClick={() => toggleMenu(menu.id)}
              >
                <div className="flex items-center gap-3 font-semibold text-lg">
                  {isOpen
                    ? <ChevronDown size={18} />
                    : <ChevronRight size={18} />
                  }
                  <span className="opacity-60 font-semibold">
                    {menu.order_number}.
                  </span>
                  {resolveUnitName(menu)}
                </div>
              </div>
              {/* CHILDREN */}
              {isOpen && menu.children && (
                <div className="mt-6 space-y-6">
                  <div className="grid md:grid-cols-3 gap-3">
                    {menu.children.map(child => {
                      const cfg = config[child.id] ?? {
                        needApproval: false,
                        approvalLevel: 0,
                        workflowMode: "SEQ",
                      };
                      return (
                        <CheckboxFilterItem
                          key={child.id}
                          label={child.label}
                          checked={cfg.needApproval}
                          onChange={(v) =>
                            changeConfig(
                              child.id,
                              "needApproval",
                              v
                            )
                          }
                          variant="card"
                        />
                      );
                    })}
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <SelectDropdown
                      label="Level Approver"
                      value={String(
                        config[menu.id]?.approvalLevel ?? 0
                      )}
                      onChange={(v) =>
                        changeConfig(
                          menu.id,
                          "approvalLevel",
                          Number(v)
                        )
                      }
                      options={[
                        { value: "0", label: "Tanpa Approval" },
                        { value: "1", label: "Level 1" },
                        { value: "2", label: "Level 2" },
                        { value: "3", label: "Level 3" },
                      ]}
                    />
                    <SelectDropdown
                      label="Mode Workflow"
                      value={
                        config[menu.id]?.workflowMode ??
                        "SEQ"
                      }
                      onChange={(v) =>
                        changeConfig(
                          menu.id,
                          "workflowMode",
                          v
                        )
                      }
                      options={[
                        { value: "SEQ", label: "Sequential" },
                        { value: "PAR", label: "Parallel" },
                      ]}
                    />
                  </div>
                </div>
              )}
            </GlassCard>
          );
        })}
      </div>
      {/* ACTION */}

      <div className="flex justify-end gap-3 pt-8 border-t">
        <ActionButton
          variant="secondary"
          onClick={() => router.back()}
        >
          Batal
        </ActionButton>
        <ActionButton
          icon={<Save size={16} />}
          onClick={handleSave}
        >
          Simpan Konfigurasi Workflow
        </ActionButton>
      </div>
    </div>
  );
}