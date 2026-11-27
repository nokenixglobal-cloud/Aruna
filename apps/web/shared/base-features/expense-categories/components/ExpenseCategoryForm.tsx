//===============================================================================
// apps\web\shared\base-features\expense-categories\components\ExpenseCategoryForm.tsx
//===============================================================================

"use client";

import Drawer from "@/components/Drawer";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";

import type {
  ExpenseCategory,
  ExpenseCategoryFormData,
  ExpenseCategoriesMode,
} from "../types/expense-categories.types";


/* =====================================================
   PROPS
===================================================== */

interface ExpenseCategoryFormProps {

  open: boolean;

  category:
    | ExpenseCategory
    | null;

  form:
    ExpenseCategoryFormData;

  loading:
    boolean;

  mode:
    ExpenseCategoriesMode;

  onChange: <
    K extends keyof ExpenseCategoryFormData
  >(
    field: K,
    value: ExpenseCategoryFormData[K],
  ) => void;

  onSubmit:
    () => void;

  onClose:
    () => void;
}


/* =====================================================
   COMPONENT
===================================================== */

export default function ExpenseCategoryForm({
  open,
  category,
  form,
  loading,
  mode,
  onChange,
  onSubmit,
  onClose,
}: ExpenseCategoryFormProps) {

  const isEdit =
    Boolean(category);

  const isSystem =
    mode === "SYSTEM";


  /* ===================================================
     TEXT
  =================================================== */

  const title =
    isEdit
      ? isSystem
        ? "Edit Master Kategori"
        : "Edit Kategori Pengeluaran"
      : isSystem
        ? "Master Kategori Baru"
        : "Kategori Pengeluaran Baru";


  const description =
    isEdit
      ? isSystem
        ? "Perbarui informasi master kategori pengeluaran."
        : "Perbarui informasi kategori pengeluaran."
      : isSystem
        ? "Tambahkan kategori pengeluaran bawaan sistem."
        : "Tambahkan kategori untuk mengatur transaksi kas keluar.";


  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={title}
      description={description}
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
              !form.name.trim()
            }
          >
            {loading
              ? "Menyimpan..."
              : isEdit
                ? "Simpan Perubahan"
                : isSystem
                  ? "Simpan Master"
                  : "Simpan Kategori"}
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
            INFO
        ================================================= */}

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
              text-xs
              font-semibold
              text-[var(--fg)]
            "
          >
            {isSystem
              ? "Master Kategori Pengeluaran"
              : "Kategori Pengeluaran"}
          </p>

          <p
            className="
              mt-1
              text-[10px]
              leading-5
              text-[var(--text-soft)]
            "
          >
            {isSystem
              ? "Master kategori dapat digunakan sebagai data default perusahaan."
              : "Kategori digunakan sebagai kelompok utama untuk jenis pengeluaran."}
          </p>

        </div>


        {/* =================================================
            FORM
        ================================================= */}

        <div
          className="
            space-y-4
          "
        >

          <TextInput
            label="Nama Kategori"
            placeholder="Contoh: Operasional"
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
            placeholder="Keterangan kategori..."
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

