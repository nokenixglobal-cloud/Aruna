"use client";

import { useState } from "react";
import { Building2, Plus, Trash2 } from "lucide-react";
import IconAction from "@/components/ui/buttons/IconAction";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import { getIcon } from "@/constants/icons";
import type { CompanyBaseMenu } from "../types/company-menu.types";
import CompanyMenuAddForm from "./CompanyMenuAddForm";

type Props = {
  menu: CompanyBaseMenu;
  menus: CompanyBaseMenu[];
  selectedIds: string[];
  disabled: boolean;
  onMenuChange: (menuId: string, checked: boolean) => void;
};

export default function CompanyMenuTree({ menu, menus, selectedIds, disabled, onMenuChange }: Props) {
  const [open, setOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const children = menus.filter((item) => item.parent_id === menu.id && selectedIds.includes(item.id)).sort((a, b) => a.order_number - b.order_number);
  const Icon = getIcon(menu.icon);

  const removeBranch = () => {
    const descendants = (parentId: string): string[] => menus.filter((item) => item.parent_id === parentId).flatMap((item) => [item.id, ...descendants(item.id)]);
    [...descendants(menu.id), menu.id].forEach((id) => { if (selectedIds.includes(id)) onMenuChange(id, false); });
  };

  return <div className="space-y-2">
    <div className="group flex min-h-10 items-center gap-2 rounded-2xl border border-transparent px-2 py-1 transition-colors hover:border-[var(--border-soft)] hover:bg-[var(--surface-soft)]">
      {children.length > 0 ? <IconAction variant={open ? "chevron-down" : "chevron-right"} size="sm" title={open ? "Tutup submenu" : "Buka submenu"} onClick={() => setOpen((value) => !value)} /> : <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center"><span className="h-1.5 w-1.5 rounded-full bg-[var(--border-soft)]" /></span>}
      <div className="shrink-0"><RowActionMenu actions={[
        { label: "Tambah Submenu", icon: <Plus size={16} />, onClick: () => { setOpen(true); setAdding(true); } },
        { label: "Hapus", icon: <Trash2 size={16} />, danger: true, onClick: removeBranch },
      ]} /></div>
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
        <span className="w-7 shrink-0 text-right font-mono text-[10px] font-semibold text-[var(--text-soft)]">{menu.order_number}.</span>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] text-[var(--brand-primary)]">{Icon ? <Icon size={15} /> : <Building2 size={15} />}</span>
        <span className="min-w-0 flex-1 truncate text-xs font-semibold text-[var(--fg)]" title={menu.label}>{menu.label}</span>
        <span className="hidden max-w-40 truncate rounded-lg bg-[var(--surface-soft)] px-2 py-1 font-mono text-[10px] text-[var(--text-soft)] sm:block" title={menu.key}>{menu.key}</span>
        <span className="ml-auto flex shrink-0 items-center gap-1.5 text-[10px] text-[var(--text-soft)]"><span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--brand-primary-soft)] px-1.5 font-semibold text-[var(--brand-primary)]">{children.length}</span>submenu</span>
      </div>
    </div>
    {adding && <CompanyMenuAddForm parentId={menu.id} menus={menus} selectedIds={selectedIds} disabled={disabled} onAdd={(id) => onMenuChange(id, true)} onClose={() => setAdding(false)} />}
    {open && children.length > 0 && <div className="ml-5 border-l-2 border-[var(--brand-primary)]/15 pl-3">{children.map((child) => <CompanyMenuTree key={child.id} menu={child} menus={menus} selectedIds={selectedIds} disabled={disabled} onMenuChange={onMenuChange} />)}</div>}
  </div>;
}
