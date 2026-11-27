"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";

import BaseModal from "@/components/modals/BaseModal";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";

import type { AddMenuFormProps } from "../types/menu.types";

export default function AddMenuForm({
  bidangUsahaId,
  parentId,
  menus,
  onClose,
}: AddMenuFormProps) {
  const [menuId, setMenuId] = useState("");
  const options = menus.getAvailableMenus(bidangUsahaId, parentId);

  const handleSave = () => {
    if (!menuId || options.length === 0) return;

    menus.addMenu(bidangUsahaId, parentId, menuId);
    onClose();
  };

  return (
    <BaseModal
      open
      onClose={onClose}
      title={parentId ? "Tambah Child Menu" : "Tambah Menu"}
      subtitle="Pilih menu yang akan ditambahkan ke konfigurasi."
      footer={
        <>
          <ActionButton variant="outline" icon={X} onClick={onClose}>
            Batal
          </ActionButton>
          <ActionButton
            icon={Check}
            disabled={!menuId || options.length === 0}
            onClick={handleSave}
          >
            Tambah Menu
          </ActionButton>
        </>
      }
    >
      <SearchableSelect
        label="Menu"
        placeholder="Pilih Menu"
        searchPlaceholder="Cari menu..."
        emptyMessage="Menu tidak ditemukan"
        value={menuId}
        onChange={(value) => setMenuId(String(value))}
        options={options}
      />

      {options.length === 0 && (
        <p className="mt-3 text-xs text-[var(--warning)]">
          Semua menu sudah ditambahkan.
        </p>
      )}
    </BaseModal>
  );
}
