//======================================================================
// apps\web\app\admin\konfigurasi\permissions\components\PermissionForm.tsx
//======================================================================

"use client";

import {
  CheckSquare,
} from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import { STANDARD_PERMISSION_ACTIONS } from "../../permission-actions";

import type {
  PermissionAction,
  PermissionActionRow,
  PermissionFormData,
} from "../types/permissions.types";

interface Props {
  form: PermissionFormData;

  existingActions: PermissionActionRow[];

  onChange: <
    K extends keyof PermissionFormData
  >(
    key: K,
    value: PermissionFormData[K]
  ) => void;

  onSave: () => void;

  onCancel: () => void;
}

/* ===========================================================
 * ACTION OPTIONS
 * =========================================================== */

export default function PermissionForm({
  form,
  existingActions,
  onChange,
  onSave,
  onCancel,
}: Props) {

  /* ===========================================================
   * TOGGLE ACTION
   * =========================================================== */

  const toggleAction = (
    action: PermissionAction,
    checked: boolean
  ) => {

    const nextActions = checked
      ? Array.from(
          new Set([
            ...form.actions,
            action,
          ])
        )
      : form.actions.filter(
          (item) =>
            item !== action
        );

    onChange(
      "actions",
      nextActions
    );
  };

  /* ===========================================================
   * SELECT ALL
   * =========================================================== */

  const allSelected =
    STANDARD_PERMISSION_ACTIONS.every((action) =>
      form.actions.includes(
        action.value
      )
    );

  const toggleAll = () => {
    onChange(
      "actions",
      allSelected
        ? []
        : STANDARD_PERMISSION_ACTIONS.map(
            (action) =>
              action.value
          )
    );
  };

  return (
    <div className="space-y-4 border-l border-[var(--border-soft)] py-3 pl-3 sm:pl-5">

      {/* =====================================================
          HEADER
      ===================================================== */}

      <div
        className="
          flex
          flex-col
          gap-3
          sm:flex-row
          sm:items-center
          sm:justify-between
        "
      >

        <div className="min-w-0">

          <div
            className="
              flex
              items-center
              gap-2
              font-semibold
              text-[var(--fg)]
            "
          >
            <CheckSquare
              size={18}
              className="
                text-[var(--primary)]
              "
            />

            Atur Hak Akses
          </div>

          <p
            className="
              mt-1
              text-xs
              text-[var(--text-soft)]
            "
          >
            Pilih tindakan yang tersedia untuk menu atau fitur ini.
          </p>

        </div>

        <button
          type="button"
          onClick={toggleAll}
          className="
            shrink-0
            text-xs
            font-semibold
            text-[var(--primary)]
            hover:text-[var(--brand-primary-hover)]
          "
        >
          {allSelected
            ? "Kosongkan Pilihan"
            : "Pilih Semua"}
        </button>

      </div>

      {/* =====================================================
          FEATURE KEY
      ===================================================== */}

      <div
        className="
          rounded-xl
          border
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          px-4
          py-3
        "
      >

        <div
          className="
            text-[11px]
            font-medium
            uppercase
            tracking-wide
            text-[var(--text-muted)]
          "
        >
          Kunci Fitur
        </div>

        <div
          className="
            mt-1
            font-mono
            text-sm
            font-semibold
            text-[var(--fg)]
          "
        >
          {form.feature_key}
        </div>

      </div>

      {existingActions.some((item) => item.action === "manage") && (
        <div className="rounded-xl border border-[var(--warning)]/30 bg-[var(--warning)]/10 px-4 py-3 text-xs leading-5 text-[var(--text-soft)]">
          Izin <strong className="text-[var(--fg)]">Kelola penuh</strong> adalah izin lama. Izin ini tidak dibuat lagi dan tetap dipertahankan agar akses role yang sudah ada tidak berubah. Cabut izin lama tersebut dari halaman Hak Akses Role setelah meninjau role terkait.
        </div>
      )}

      {/* =====================================================
          ACTION CHECKBOXES
      ===================================================== */}

      <div
        className="
          grid
          grid-cols-1
          gap-3
          md:grid-cols-2
          xl:grid-cols-3
        "
      >

        {STANDARD_PERMISSION_ACTIONS.map((action) => {

          const existing =
            existingActions.find(
              (item) =>
                item.action ===
                action.value
            );

          return (
            <CheckboxFilterItem
              key={action.value}
              label={action.label}
              description={
                action.description
              }
              checked={
                form.actions.includes(
                  action.value
                )
              }
              onChange={(checked) =>
                toggleAction(
                  action.value,
                  checked
                )
              }
              variant="card"
              fullWidth
              badge={
                existing
                  ? {
                      label:
                        existing.is_active
                          ? "Tersimpan"
                          : "Nonaktif",
                      tone:
                        existing.is_active
                          ? "success"
                          : "neutral",
                    }
                  : undefined
              }
            />
          );

        })}

      </div>

      {/* =====================================================
          FOOTER
      ===================================================== */}

      <div
        className="
          flex
          flex-col-reverse
          gap-3
          border-t
          border-[var(--border-soft)]
          pt-5
          sm:flex-row
          sm:justify-end
        "
      >

        <ActionButton
          variant="outline"
          onClick={onCancel}
        >
          Batal
        </ActionButton>

        <ActionButton
          variant="primary"
          onClick={onSave}
        >
          Simpan Hak Akses
        </ActionButton>

      </div>

    </div>
  );
}
