"use client";

import { useState } from "react";
import { Building2, FolderTree, Plus, X } from "lucide-react";
import Drawer from "@/components/Drawer";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import CompanyMenuConfigCard from "./CompanyMenuConfigCard";
import type { CompanyMenusState } from "../types/company-menu.types";

type Props = {
  menus: CompanyMenusState;
  adding: boolean;
  onCloseAdd: () => void;
};

export default function CompanyMenuPanel({ menus, adding, onCloseAdd }: Props) {
  const [selectedCompany, setSelectedCompany] = useState("");
  const canAddCompany = !menus.loading && !menus.saving &&
    menus.availableCompanies.some((company) => company.kode === selectedCompany);

  const closeAdd = () => {
    setSelectedCompany("");
    onCloseAdd();
  };

  const addCompany = () => {
    if (!canAddCompany) return;

    menus.addCompany(selectedCompany);
    closeAdd();
  };

  return <div className="space-y-3">
    <div className="flex items-center gap-3 px-1">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><FolderTree size={19} /></span>
      <div className="min-w-0">
        <h2 className="text-base font-semibold text-[var(--fg)]">Struktur Menu Company</h2>
        <p className="mt-0.5 text-xs leading-5 text-[var(--text-soft)]">Atur Base Menu untuk setiap bentuk badan usaha. {menus.configs.length} Company Type · {menus.totalAssignments} menu aktif.</p>
      </div>
    </div>

    <div className="space-y-3">
      <Drawer
        open={adding}
        onClose={closeAdd}
        size="md"
        title="Tambah Company Type"
        description="Pilih bentuk badan usaha untuk menyiapkan Base Menu."
        footer={
          <div className="grid grid-cols-2 gap-2">
            <ActionButton variant="outline" icon={X} fullWidth onClick={closeAdd}>
              Batal
            </ActionButton>
            <ActionButton icon={Plus} fullWidth disabled={!canAddCompany} onClick={addCompany}>
              Tambah Company
            </ActionButton>
          </div>
        }
      >
        <SearchableSelect
          label="Company Type"
          placeholder="Pilih Company Type"
          value={selectedCompany}
          onChange={(value) => setSelectedCompany(String(value))}
          options={menus.availableCompanies.map((company) => ({
            value: company.kode,
            label: company.nama,
          }))}
          disabled={!menus.availableCompanies.length || menus.saving}
        />
        {!menus.availableCompanies.length && (
          <p className="mt-2 text-[10px] text-[var(--success)]">
            Semua Company Type sudah memiliki konfigurasi.
          </p>
        )}
      </Drawer>

      {menus.configs.length ? menus.configs.map((config) => <CompanyMenuConfigCard
        key={config.company_type_kode}
        config={config}
        menus={menus.baseMenus}
        open={Boolean(menus.openCompany[config.company_type_kode])}
        disabled={menus.loading || menus.saving}
        onToggle={() => menus.toggleCompany(config.company_type_kode)}
        onDelete={() => menus.requestDelete(config.company_type_kode)}
        onMenuChange={(menuId, checked) => menus.toggleMenu(config.company_type_kode, menuId, checked)}
      />) : <GlassCard className="px-5 py-10 text-center">
        <Building2 size={25} className="mx-auto text-[var(--brand-primary)]" />
        <p className="mt-3 text-sm font-semibold text-[var(--fg)]">Belum ada konfigurasi Company</p>
        <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-[var(--text-soft)]">Gunakan tombol Tambah Company Type pada card aksi di bagian bawah, lalu tentukan Base Menu yang tersedia.</p>
      </GlassCard>}
    </div>
  </div>;
}
