//=============================================================
// apps\web\app\admin\konfigurasi\roles\components\RoleForm.tsx
//=============================================================

"use client";

import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";

import type {
  RoleFormData,
} from "../types/roles.types";

interface Props {
  form: RoleFormData;
  scopeName?: string;

  onChange: <
    K extends keyof RoleFormData
  >(
    key: K,
    value: RoleFormData[K],
  ) => void;
}

export default function RoleForm({
  form,
  scopeName,
  onChange,
}: Props) {
  return (
    <div className="space-y-5">

      <div className="rounded-xl bg-[var(--brand-primary-soft)] p-3">
        <p className="text-xs font-medium text-[var(--text-soft)]">Scope Role</p>
        <p className="mt-1 text-sm font-semibold text-[var(--fg)]">
          {scopeName ?? "Scope tidak tersedia"}
        </p>
      </div>

      {/* =================================================
          NAME
      ================================================= */}

      <TextInput
        label="Nama Role"
        placeholder="Contoh: ADMINISTRATOR"
        value={form.name}
        onChange={(value) =>
          onChange(
            "name",
            String(value),
          )
        }
      />

      {/* =================================================
          DESCRIPTION
      ================================================= */}

      <TextAreaInput
        label="Deskripsi"
        placeholder="Jelaskan fungsi dan tanggung jawab role..."
        value={form.description}
        onChange={(value) =>
          onChange(
            "description",
            String(value),
          )
        }
        rows={4}
      />

      {/* =================================================
          STATUS
      ================================================= */}

      <CheckboxFilterItem
        label="Role Aktif"
        description={
          form.is_active
            ? "Role aktif dan dapat digunakan dalam sistem."
            : "Role nonaktif dan tidak dapat digunakan."
        }
        checked={form.is_active}
        onChange={(checked) =>
          onChange(
            "is_active",
            checked,
          )
        }
        variant="card"
        fullWidth
        badge={{
          label:
            form.is_active
              ? "Aktif"
              : "Nonaktif",
          tone:
            form.is_active
              ? "success"
              : "neutral",
        }}
      />

    </div>
  );
}