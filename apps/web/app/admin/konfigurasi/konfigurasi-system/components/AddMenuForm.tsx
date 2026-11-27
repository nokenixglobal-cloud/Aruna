//======================================================
// apps\web\app\admin\konfigurasi\konfigurasi-system\components\AddMenuForm.tsx
//======================================================

"use client";

import {
  useEffect,
  useState,
} from "react";

import {
  Check,
  X,
} from "lucide-react";

import Drawer from "@/components/Drawer";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import ActionButton from "@/components/ui/buttons/ActionButton";

import type {
  AddMenuFormProps,
} from "../types/menu.types";

/* =====================================================
   COMPONENT
===================================================== */

export default function AddMenuForm({
  open,
  parentId,
  menus,
  onClose,
}: AddMenuFormProps) {

  const [
    menuId,
    setMenuId,
  ] = useState("");

  /* ===================================================
     OPTIONS
  =================================================== */

  const options =
    menus.getAvailableMenus(
      parentId,
    );

  useEffect(() => {
    if (open) setMenuId("");
  }, [open, parentId]);

  /* ===================================================
     SAVE
  =================================================== */

  const handleSave =
    () => {

      if (
        !menuId ||
        options.length === 0
      ) {
        return;
      }

      menus.addMenu(
        parentId,
        menuId,
      );

      onClose();

    };

  /* ===================================================
     RETURN
  =================================================== */

  return (
    <Drawer
      open={open}
      onClose={onClose}
      size="md"
      title={parentId ? "Tambah Submenu System" : "Tambah Menu System"}
      description={parentId ? "Pilih menu yang akan ditambahkan sebagai turunan menu ini." : "Pilih menu utama untuk navigasi System."}
      footer={
        <div className="grid grid-cols-2 gap-2">
          <ActionButton variant="outline" icon={X} fullWidth onClick={onClose}>
            Batal
          </ActionButton>
          <ActionButton icon={Check} fullWidth disabled={!menuId || options.length === 0} onClick={handleSave}>
            Tambahkan Menu
          </ActionButton>
        </div>
      }
    >
      <SearchableSelect
        label={parentId ? "Submenu" : "Menu utama"}
        placeholder="Pilih menu"
        searchPlaceholder="Cari menu..."
        emptyMessage="Menu tidak ditemukan"
        value={menuId}
        onChange={(value) => setMenuId(String(value))}
        options={options}
      />
      {options.length === 0 && (
        <div className="mt-3 rounded-xl border border-[var(--warning)]/30 bg-[var(--warning)]/10 px-3 py-2.5 text-xs font-medium text-[var(--warning)]">
          Semua menu yang sesuai sudah ditambahkan.
        </div>
      )}
    </Drawer>
  );
}
