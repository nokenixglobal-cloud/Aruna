//===========================================================================
// apps\web\shared\base-features\expense-categories\components\ExpenseTypeForm.tsx
//===========================================================================

"use client";

import Drawer from "@/components/Drawer";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";

import type {
  ExpenseCategory,
  ExpenseTypeFormData,
  ExpenseCategoriesMode,
} from "../types/expense-categories.types";


/* =====================================================
   PROPS
===================================================== */

interface ExpenseTypeFormProps {

  open: boolean;

  category:
    | ExpenseCategory
    | null;

  form:
    ExpenseTypeFormData;

  loading:
    boolean;

  mode:
    ExpenseCategoriesMode;

  onChange: <
    K extends keyof ExpenseTypeFormData
  >(
    field: K,
    value: ExpenseTypeFormData[K],
  ) => void;

  onSubmit:
    () => void;

  onClose:
    () => void;
}


/* =====================================================
   COMPONENT
===================================================== */

export default function ExpenseTypeForm({
  open,
  category,
  form,
  loading,
  mode,
  onChange,
  onSubmit,
  onClose,
}: ExpenseTypeFormProps) {

  /*
   * Edit state tidak ditentukan dari form.categoryId.
   * categoryId tetap terisi baik saat create maupun edit.
   *
   * Form ini digunakan untuk create dan edit,
   * sedangkan state edit dikontrol oleh parent/hook.
   *
   * Untuk saat ini, gunakan keberadaan category sebagai
   * indikator konteks kategori dan biarkan label submit
   * mengikuti validasi form.
   */

  const isSystem =
    mode === "SYSTEM";


  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={
        isSystem
          ? "Master Jenis Pengeluaran"
          : "Jenis Pengeluaran"
      }
      description={
        isSystem
          ? "Tambahkan atau perbarui jenis pengeluaran pada master sistem."
          : "Tambahkan atau perbarui jenis pengeluaran pada kategori yang dipilih."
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
            placeholder="Contoh: Listrik"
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
            placeholder="Keterangan jenis pengeluaran..."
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

