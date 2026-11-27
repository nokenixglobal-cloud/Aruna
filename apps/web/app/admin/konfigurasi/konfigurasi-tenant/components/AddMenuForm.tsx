//===========================================================================
// apps\web\app\admin\konfigurasi\konfigurasi-tenant\components\AddMenuForm.tsx
//===========================================================================

"use client";

import {
  useState,
} from "react";

import {
  Check,
  X,
} from "lucide-react";

import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import ActionButton from "@/components/ui/buttons/ActionButton";

import type {
  AddMenuFormProps,
} from "../types/menu.types";

/* =====================================================
   COMPONENT
===================================================== */

export default function AddMenuForm({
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
    <div
      className="
        relative
        ml-8
        mr-2
        overflow-hidden
        rounded-2xl
        border
        border-[var(--border-soft)]
        bg-[var(--surface-soft)]
        p-4
        shadow-sm
        transition-colors
        duration-300
      "
    >

      {/* Theme accent */}

      <div
        className="
          pointer-events-none
          absolute
          left-0
          right-0
          top-0
          h-px
          opacity-60
        "
        style={{
          background: `
            linear-gradient(
              90deg,
              transparent,
              var(--primary),
              var(--accent),
              transparent
            )
          `,
        }}
      />

      <div
        className="
          relative
          z-10
          flex
          flex-col
          gap-4
          md:flex-row
          md:items-end
        "
      >

        {/* MENU */}

        <div
          className="
            min-w-0
            flex-1
          "
        >

          <SearchableSelect
            label="Tambah Menu"
            placeholder="Pilih Menu"
            searchPlaceholder="Cari menu..."
            emptyMessage="Menu tidak ditemukan"
            value={
              menuId
            }
            onChange={(
              value,
            ) =>
              setMenuId(
                String(value),
              )
            }
            options={
              options
            }
          />

        </div>

        {/* ACTION */}

        <div
          className="
            flex
            shrink-0
            items-center
            gap-2
          "
        >

          <ActionButton
            icon={
              Check
            }
            disabled={
              !menuId ||
              options.length === 0
            }
            onClick={
              handleSave
            }
          >
            Simpan
          </ActionButton>

          <ActionButton
            variant="outline"
            icon={
              X
            }
            onClick={
              onClose
            }
          >
            Batal
          </ActionButton>

        </div>

      </div>

      {/* EMPTY STATE */}

      {options.length === 0 && (

        <div
          className="
            relative
            z-10
            mt-3
            flex
            items-center
            gap-2
            rounded-xl
            border
            border-[var(--warning)]/30
            bg-[var(--warning)]/10
            px-3
            py-2.5
            text-xs
            font-medium
            text-[var(--warning)]
          "
        >

          <span
            className="
              h-1.5
              w-1.5
              shrink-0
              rounded-full
              bg-[var(--warning)]
            "
          />

          <span>
            Semua menu sudah ditambahkan.
          </span>

        </div>

      )}

    </div>
  );
}