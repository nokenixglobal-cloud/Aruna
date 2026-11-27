//===============================================================================
// apps\web\shared\base-features\income-categories\components\IncomeCategoryForm.tsx
//===============================================================================

"use client";

import Drawer from "@/components/Drawer";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";

import type {
  IncomeCategory,
  IncomeCategoryFormData,
  IncomeCategoriesMode,
} from "../types/income-categories.types";


/* =====================================================
   PROPS
===================================================== */

interface IncomeCategoryFormProps {

  open: boolean;

  category:
    | IncomeCategory
    | null;

  form:
    IncomeCategoryFormData;

  loading:
    boolean;

  mode:
    IncomeCategoriesMode;

  onChange: <
    K extends keyof IncomeCategoryFormData
  >(
    field: K,
    value: IncomeCategoryFormData[K],
  ) => void;

  onSubmit:
    () => void;

  onClose:
    () => void;
}


/* =====================================================
   COMPONENT
===================================================== */

export default function IncomeCategoryForm({
  open,
  category,
  form,
  loading,
  mode,
  onChange,
  onSubmit,
  onClose,
}: IncomeCategoryFormProps) {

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
        : "Edit Kategori Pemasukan"
      : isSystem
        ? "Master Kategori Baru"
        : "Kategori Pemasukan Baru";


  const description =
    isEdit
      ? isSystem
        ? "Perbarui informasi master kategori pemasukan."
        : "Perbarui informasi kategori pemasukan."
      : isSystem
        ? "Tambahkan kategori pemasukan bawaan sistem."
        : "Tambahkan kategori untuk mengatur transaksi kas masuk.";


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
              ? "Master Kategori Pemasukan"
              : "Kategori Pemasukan"}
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
              : "Kategori digunakan sebagai kelompok utama untuk jenis pemasukan."}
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
            placeholder="Contoh: Pendapatan Operasional"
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