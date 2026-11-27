"use client";

import { useState } from "react";
import { Building2, CheckCircle2, FolderTree, Plus, Trash2 } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import IconAction from "@/components/ui/buttons/IconAction";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import CompanyMenuAddForm from "./CompanyMenuAddForm";
import CompanyMenuTree from "./CompanyMenuTree";
import type { CompanyBaseMenu, CompanyMenuConfig } from "../types/company-menu.types";

type Props = {
  config: CompanyMenuConfig;
  menus: CompanyBaseMenu[];
  open: boolean;
  disabled: boolean;
  onToggle: () => void;
  onDelete: () => void;
  onMenuChange: (menuId: string, checked: boolean) => void;
};

export default function CompanyMenuConfigCard({ config, menus, open, disabled, onToggle, onDelete, onMenuChange }: Props) {
  const [addingRoot, setAddingRoot] = useState(false);
  const activeCount = config.menu_ids.length;
  const percentage = menus.length ? Math.min(100, Math.round((activeCount / menus.length) * 100)) : 0;
  const selectedIds = new Set(config.menu_ids);
  const selectedMenus = menus.filter((menu) => selectedIds.has(menu.id));
  const rootMenus = selectedMenus.filter((menu) => menu.level === 1 && (menu.parent_id ?? null) === null).sort((a, b) => a.order_number - b.order_number);
  const canAddRoot = menus.some((menu) => menu.level === 1 && (menu.parent_id ?? null) === null && !config.menu_ids.includes(menu.id));
  const openAddMenu = () => {
    if (disabled || !canAddRoot) return;
    if (!open) onToggle();
    setAddingRoot(true);
  };

  return <GlassCard className="overflow-hidden p-0">
    <div className="flex items-center gap-2.5 px-3 py-3 sm:px-4">
      <IconAction variant={open ? "chevron-down" : "chevron-right"} size="sm" title={open ? "Tutup konfigurasi" : "Buka konfigurasi"} onClick={onToggle} />
      <RowActionMenu actions={[
        ...(canAddRoot ? [{ label: "Tambah Menu", icon: <Plus size={16} />, onClick: openAddMenu }] : []),
        { label: "Hapus konfigurasi", icon: <Trash2 size={16} />, danger: true, onClick: onDelete },
      ]} />
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><Building2 size={17} /></span>
      <button type="button" onClick={onToggle} aria-expanded={open} className="min-w-0 flex-1 text-left">
        <span className="flex flex-wrap items-center gap-2">
          <span className="truncate text-sm font-semibold text-[var(--fg)]">{config.nama}</span>
          {activeCount ? <span className="inline-flex items-center gap-1 rounded-full bg-[var(--success)]/10 px-2 py-0.5 text-[9px] font-semibold text-[var(--success)]"><CheckCircle2 size={11} /> Terkonfigurasi</span> : <span className="rounded-full bg-[var(--warning)]/10 px-2 py-0.5 text-[9px] font-semibold text-[var(--warning)]">Belum diatur</span>}
        </span>
        <span className="mt-0.5 block truncate font-mono text-[10px] text-[var(--text-soft)]">{config.company_type_kode}</span>
      </button>
      <div className="hidden w-28 shrink-0 sm:block">
        <div className="mb-1 flex justify-between text-[9px] text-[var(--text-soft)]"><span>Menu aktif</span><span className="font-semibold text-[var(--fg)]">{activeCount}/{menus.length}</span></div>
        <div className="h-1.5 overflow-hidden rounded-full bg-[var(--surface-soft)]"><div className="h-full rounded-full bg-[var(--brand-primary)] transition-[width]" style={{ width: `${percentage}%` }} /></div>
      </div>
    </div>

    {open && <div className="border-t border-[var(--border-soft)] bg-[var(--surface-soft)]/40 p-3 sm:p-4">
      <div className="space-y-3">
        {addingRoot && <CompanyMenuAddForm parentId={null} menus={menus} selectedIds={config.menu_ids} disabled={disabled} onAdd={(id) => onMenuChange(id, true)} onClose={() => setAddingRoot(false)} />}
        {rootMenus.length ? <div className="relative ml-2 mt-2 space-y-2 border-l border-[var(--border-soft)] pl-3">
          <div aria-hidden="true" className="pointer-events-none absolute -left-px top-0 h-8 w-px opacity-70" style={{ background: "linear-gradient(to bottom, var(--brand-primary), transparent)" }} />
          {rootMenus.map((menu) => <CompanyMenuTree key={menu.id} menu={menu} menus={menus} selectedIds={config.menu_ids} disabled={disabled} onMenuChange={onMenuChange} />)}
        </div> : !addingRoot && <div className="rounded-2xl border border-dashed border-[var(--border-soft)] bg-[var(--card)] px-5 py-8 text-center">
          <FolderTree size={23} className="mx-auto text-[var(--brand-primary)]" />
          <p className="mt-2 text-xs font-semibold text-[var(--fg)]">Belum ada menu dipilih</p>
          <p className="mt-1 text-[10px] text-[var(--text-soft)]">Klik Tambah Menu untuk memilih menu utama Company.</p>
        </div>}
      </div>
    </div>}
  </GlassCard>;
}
