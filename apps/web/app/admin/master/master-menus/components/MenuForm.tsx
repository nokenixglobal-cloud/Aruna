//======================================================
// apps\web\app\admin\master\master-menus\components\MenuForm.tsx
//======================================================

"use client";

import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import TextInput from "@/components/ui/forms/TextInput";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import { ICON_OPTIONS } from "@/constants/icons";
import type { MenuFormProps } from "../types/master-menu.types";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";

/* =====================================================
   COMPONENT
===================================================== */

export default function MenuForm({
  level,
  parentMenu,
  form,
  loading = false,
  onChange,
  onSubmit,
  onCancel,
}: MenuFormProps) {

  const isChild =
    Boolean(parentMenu);

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <GlassCard
      className="
        p-6
        space-y-6
        border
        border-blue-500/20
      "
    >

      {/* ==========================================
          HEADER
      ========================================== */}

      <div className="space-y-1">

        <h3
          className="
            text-lg
            font-semibold
          "
        >
          {isChild
            ? "Tambah Child Menu"
            : "Tambah Master Menu"}
        </h3>

        <p
          className="
            text-sm
            text-gray-500
          "
        >
          {isChild ? (
            <>
              Menu ini akan menjadi
              {" "}
              <span className="font-medium">
                child
              </span>
              {" "}
              dari
              {" "}
              <span className="font-medium">
                {parentMenu?.label}
              </span>
              .
            </>
          ) : (
            <>
              Menu akan dibuat pada
              {" "}
              <span className="font-medium">
                {level.name}
              </span>
              {" "}
              (Level {level.level})
            </>
          )}
        </p>

      </div>

      {/* ==========================================
          FORM
      ========================================== */}

      <div
        className="
          grid
          grid-cols-1
          md:grid-cols-2
          xl:grid-cols-4
          gap-5
        "
      >

        {/* ==========================================
            MENU LABEL
        ========================================== */}

        <TextInput
          label="Menu Label"
          placeholder="Contoh : Penjualan"
          value={form.label}
          onChange={(value) =>
            onChange(
              "label",
              String(value),
            )
          }
        />

        {/* ==========================================
            KEY
        ========================================== */}

        <TextInput
          label="Key"
          placeholder="penjualan"
          value={form.key}
          onChange={(value) =>
            onChange(
              "key",
              String(value),
            )
          }
        />

        {/* ==========================================
            PERMISSION KEY
        ========================================== */}

        <TextInput
          label="Permission Key"
          value={form.permissionKey}
          disabled
        />

        {/* ==========================================
            ROUTE
        ========================================== */}

        <TextInput
          label="Route"
          placeholder="/dashboard/:unitUuid/penjualan"
          value={form.route}
          onChange={(value) =>
            onChange(
              "route",
              String(value),
            )
          }
        />

        {/* ==========================================
            MODULE
        ========================================== */}

        <TextInput
          label="Module"
          placeholder="penjualan"
          value={form.moduleName}
          onChange={(value) =>
            onChange(
              "moduleName",
              String(value),
            )
          }
        />

        {/* ==========================================
            ICON
        ========================================== */}

        <SearchableSelect
          label="Icon"
          placeholder="Pilih Icon"
          value={form.icon}
          options={ICON_OPTIONS}
          onChange={(value) =>
            onChange(
              "icon",
              value as string,
            )
          }
        />

        {/* ==========================================
            ORDER NUMBER
        ========================================== */}

        <TextInput
          type="number"
          label="Order Number"
          value={form.orderNumber}
          onChange={(value) =>
            onChange(
              "orderNumber",
              Number(value),
            )
          }
        />

        {/* ==========================================
            LEVEL
        ========================================== */}

        <TextInput
          label="Level"
          value={String(
            isChild
              ? level.level + 1
              : level.level,
          )}
          disabled
        />

        {/* ==========================================
            KETERANGAN
        ========================================== */}

        <div
          className="
            md:col-span-2
            xl:col-span-4
          "
        >
          <TextAreaInput
            label="Keterangan"
            placeholder="Masukkan keterangan menu..."
            value={form.description}
            rows={1.5}
            disabled={loading}
            onChange={(value) =>
              onChange(
                "description",
                value,
              )
            }
          />

        </div>

      </div>

      {/* ==========================================
          ACTION
      ========================================== */}

      <div
        className="
          flex
          justify-end
          gap-3
          pt-2
        "
      >

        <ActionButton
          variant="outline"
          onClick={onCancel}
          disabled={loading}
        >
          Batal
        </ActionButton>

        <ActionButton
          variant="primary"
          onClick={onSubmit}
          disabled={loading}
        >
          {loading
            ? "Menyimpan..."
            : "Simpan"}
        </ActionButton>

      </div>

    </GlassCard>
  );
}