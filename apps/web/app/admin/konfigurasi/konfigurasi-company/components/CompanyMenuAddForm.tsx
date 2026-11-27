"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import type { CompanyBaseMenu } from "../types/company-menu.types";

type Props = {
  parentId: string | null;
  menus: CompanyBaseMenu[];
  selectedIds: string[];
  disabled: boolean;
  onAdd: (menuId: string) => void;
  onClose: () => void;
};

export default function CompanyMenuAddForm({ parentId, menus, selectedIds, disabled, onAdd, onClose }: Props) {
  const [menuId, setMenuId] = useState("");
  const options = menus
    .filter((menu) => (menu.parent_id ?? null) === parentId)
    .filter((menu) => parentId !== null || menu.level === 1)
    .filter((menu) => !selectedIds.includes(menu.id))
    .sort((a, b) => a.order_number - b.order_number)
    .map((menu) => ({ value: menu.id, label: `${menu.order_number}. ${menu.label} · ${menu.key}` }));

  return <div className="ml-10 mr-2 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-3 sm:p-4">
    <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
      <SearchableSelect
        label={parentId ? "Tambah Submenu" : "Tambah Menu Utama"}
        placeholder={options.length ? "Pilih menu" : "Tidak ada menu tersedia"}
        searchPlaceholder="Cari menu..."
        emptyMessage="Menu tidak ditemukan."
        value={menuId}
        onChange={(value) => setMenuId(String(value))}
        options={options}
        disabled={disabled || options.length === 0}
      />
      <div className="flex gap-2">
        <ActionButton size="sm" icon={Check} disabled={!menuId || disabled} onClick={() => { onAdd(menuId); setMenuId(""); onClose(); }}>Tambah</ActionButton>
        <ActionButton size="sm" variant="outline" icon={X} disabled={disabled} onClick={onClose}>Batal</ActionButton>
      </div>
    </div>
    {!options.length && <p className="mt-2 text-[10px] text-[var(--text-soft)]">{parentId ? "Semua submenu untuk menu ini sudah ditambahkan." : "Semua menu utama sudah ditambahkan."}</p>}
  </div>;
}
