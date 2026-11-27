//===========================================================================
// apps\web\shared\base-features\income-categories\components\IncomeTypeForm.tsx
//===========================================================================

"use client";

import Drawer from "@/components/Drawer";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";

import type {
  IncomeCategory,
  IncomeTypeFormData,
  IncomeCategoriesMode,
} from "../types/income-categories.types";


/* =====================================================
   PROPS
===================================================== */

interface IncomeTypeFormProps {

  open: boolean;

  category:
    | IncomeCategory
    | null;

  form:
    IncomeTypeFormData;

  loading:
    boolean;

  mode:
    IncomeCategoriesMode;

  onChange: <
    K extends keyof IncomeTypeFormData
  >(
    field: K,
    value: IncomeTypeFormData[K],
  ) => void;

  onSubmit:
    () => void;

  onClose:
    () => void;
}


/* =====================================================
   COMPONENT
===================================================== */

export default function IncomeTypeForm({
  open,
  category,
  form,
  loading,
  mode,
  onChange,
  onSubmit,
  onClose,
}: IncomeTypeFormProps) {

  const isSystem =
    mode === "SYSTEM";


  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={
        isSystem
          ? "Master Jenis Pemasukan"
          : "Jenis Pemasukan"
      }
      description={
        isSystem
          ? "Tambahkan atau perbarui jenis pemasukan pada master sistem."
          : "Tambahkan atau perbarui jenis pemasukan pada kategori yang dipilih."
      }
      size="md"
      footer={
        <div className="grid grid-cols-2 gap-2">
          <ActionButton
            variant="outline"
            fullWidth
            onClick={
              onClose
            }
            disabled={
              loading
            }
          >
            Batal
          </ActionButton>


          <ActionButton
            variant="primary"
            fullWidth
            onClick={
              onSubmit
            }
            disabled={
              loading ||
              !form.name.trim() ||
              !form.categoryId
            }
          >
            {loading
              ? "Menyimpan..."
              : "Simpan Jenis"}
          </ActionButton>
        </div>
      }
      contentClassName="
        px-4
        pb-6
        pt-4
        sm:px-5
      "
    >

      <div className="space-y-5">

        {/* =================================================
            CATEGORY INFO
        ================================================= */}

        {category && (
          <div
            className="
              rounded-2xl
              border-[var(--primary)]/15
              bg-[var(--brand-primary-soft)]
              px-4
              py-3
            "
          >

            <p
              className="
                text-[10px]
                font-semibold
                uppercase
                tracking-wide
                text-[var(--text-soft)]
              "
            >
              Kategori
            </p>

            <p
              className="
                mt-1
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              {category.name}
            </p>

          </div>
        )}


        {/* =================================================
            FORM
        ================================================= */}

        <div
          className="
            space-y-4
          "
        >

          <TextInput
            label="Nama Jenis"
            placeholder="Contoh: Penjualan"
            value={
              form.name
            }
            onChange={(
              value,
            ) =>
              onChange(
                "name",
                String(value),
              )
            }
          />


          <TextAreaInput
            label="Keterangan (opsional)"
            placeholder="Keterangan jenis pemasukan..."
            value={
              form.description
            }
            onChange={(
              value,
            ) =>
              onChange(
                "description",
                String(value),
              )
            }
          />

        </div>



      </div>

    </Drawer>
  );
}