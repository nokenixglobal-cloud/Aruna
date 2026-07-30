//=============================================================
// apps\web\app\dashboard\(company)\pengaturan\approval\page.tsx
//=============================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Plus,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import ActionBar from "@/components/ui/common/ActionBar";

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
  id: string;
  menuId: string;
  needApproval: boolean;
  approvalLevel: number;
  workflowMode: "SEQ" | "PAR";
  updatedAt?: string;
};

export default function ApprovalOverviewPage() {

  const router = useRouter();

  const [menuTree, setMenuTree] = useState<MenuItem[]>([]);
  const [configs, setConfigs] = useState<ApprovalConfig[]>([]);
  const [openMenu, setOpenMenu] = useState<Record<string, boolean>>({});

  const [companyId, setCompanyId] = useState<string | null>(null);
  const [units, setUnits] = useState<any[]>([]);

  const [lastUpdatedAt, setLastUpdatedAt] = useState<string | null>(null);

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
      setConfigs(data);
      if (data.length > 0) {
        setLastUpdatedAt(
          data[0]?.updatedAt ?? null
        );
      }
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

  const getConfig = (menuId: string) => {
    return configs.find(c => c.menuId === menuId);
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
  const StatusItem = ({
    label,
    active,
  }: {
    label: string;
    active: boolean;
  }) => (

    <div className="flex items-center gap-2 text-sm">
      <CheckCircle2
        size={16}
        className={
          active
            ? "text-emerald-500"
            : "text-gray-400 dark:text-gray-600"
        }
      />

      <span
        className={
          active
            ? "text-emerald-700 dark:text-emerald-400 font-semibold"
            : "text-gray-500 dark:text-gray-400 font-normal"
        }
      >
        {label}
      </span>
    </div>
  );

  /* ================= RENDER ================= */
  return (
    <div className="px-4 pb-28 space-y-8">
      {/* HEADER */}
      <div className="mt-8 space-y-2">

        <PageHeader
          title="Ringkasan Approval & Workflow"
          subtitle="Gambaran konfigurasi persetujuan lintas modul perusahaan"
          icon={<ShieldCheck size={24} />}
        />
        <div className="flex items-center gap-2 text-sm text-slate-500 ml-4">
          <span className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
          {lastUpdatedAt ? (
            <>
              Terakhir diperbarui:{" "}
              {new Date(lastUpdatedAt).toLocaleString("id-ID")}
            </>
          ) : (
            <>Belum pernah dikonfigurasi</>
          )}
        </div>
      </div>
      <ActionBar
        title="Status Approval per Unit Usaha"
        icon={<ShieldCheck size={20} />}
      />

      {/* MENU TREE */}
      <div className="space-y-6">
        {menuTree.map(menu => {
          const isOpen = openMenu[menu.id] ?? false;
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
                <div className="mt-6 space-y-4">
                  <div className="grid md:grid-cols-3 gap-3">
                    {menu.children.map(child => {
                      const cfg = getConfig(child.id);
                      return (
                        <StatusItem
                          key={child.id}
                          label={child.label}
                          active={cfg?.needApproval ?? false}
                        />
                      );
                    })}
                  </div>
                </div>
              )}
            </GlassCard>
          );
        })}
      </div>

      {/* CONFIG BUTTON */}
      <GlassCard>
        <div className="flex justify-end">
          <ActionButton
            variant="primary"
            icon={<Plus size={18} />}
            onClick={() =>
              router.push(
                "/dashboard/pengaturan/approval/konfigurasi"
              )
            }
          >
            Konfigurasi
          </ActionButton>
        </div>
      </GlassCard>
    </div>
  );
}