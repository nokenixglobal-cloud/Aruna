//=============================================================
// apps\web\app\admin\konfigurasi\roles\components\RoleScopeForm.tsx
//=============================================================

"use client";

import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";

import type {
  RoleScopeFormData,
} from "../types/roles.types";


interface Props {
  form: RoleScopeFormData;

  editing: boolean;

  onChange: <
    K extends keyof RoleScopeFormData
  >(
    key: K,
    value: RoleScopeFormData[K],
  ) => void;
}


export default function RoleScopeForm({
  form,
  editing,
  onChange,
}: Props) {

  return (
    <div className="space-y-5">

      {/* =================================================
          HEADER INFO
      ================================================= */}

      <div
        className="
          rounded-2xl
          border
          border-[var(--brand-primary)]/20
          bg-[var(--brand-primary-soft)]
          px-4
          py-4
        "
      >

        <div
          className="
            flex
            items-start
            gap-3
          "
        >

          <div
            className="
              flex
              h-9
              w-9
              shrink-0
              items-center
              justify-center
              rounded-xl
              bg-[var(--surface)]
              text-[var(--brand-primary)]
              shadow-sm
            "
          >
            <span className="text-sm font-bold">
              S
            </span>
          </div>


          <div className="min-w-0">

            <p
              className="
                text-[11px]
                font-semibold
                uppercase
                tracking-wider
                text-[var(--brand-primary)]
              "
            >
              {editing
                ? "Konfigurasi Scope"
                : "Scope Baru"}
            </p>


            <p
              className="
                mt-1
                text-sm
                font-bold
                text-[var(--fg)]
              "
            >
              {editing
                ? "Perbarui scope"
                : "Buat scope untuk role"}
            </p>


            <p
              className="
                mt-1
                text-xs
                leading-5
                text-[var(--text-soft)]
              "
            >
              Scope digunakan sebagai kelompok
              akses. Role dapat ditempatkan pada
              scope tertentu sesuai kebutuhan sistem.
            </p>

          </div>

        </div>

      </div>


      {/* =================================================
          CODE
      ================================================= */}

      <div>

        <TextInput
          label="Kode Scope"
          placeholder="Contoh: COMPANY"
          value={form.code}
          onChange={(value) =>
            onChange(
              "code",
              String(value)
                .trim()
                .toUpperCase(),
            )
          }
          disabled={editing}
        />


        <p
          className="
            mt-1.5
            text-[10px]
            leading-relaxed
            text-[var(--text-soft)]
          "
        >
          {editing
            ? "Kode scope merupakan identifier sistem dan tidak dapat diubah."
            : "Gunakan kode yang stabil dan unik, misalnya COMPANY, TENANT, atau UNIT."}
        </p>

      </div>


      {/* =================================================
          NAME
      ================================================= */}

      <TextInput
        label="Nama Scope"
        placeholder="Contoh: Company"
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
        placeholder="Jelaskan cakupan penggunaan scope ini..."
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
        label="Scope Aktif"
        description={
          form.is_active
            ? "Scope aktif dan dapat digunakan untuk role."
            : "Scope nonaktif dan tidak digunakan untuk role baru."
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