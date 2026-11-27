//==============================================================================
// apps\web\app\dashboard\(company)\hr-payroll\jabatan-struktur\jabatan\components\JabatanFormDrawer.tsx
//==============================================================================

"use client";

import { useEffect, useState } from "react";
import {
  Briefcase,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from "lucide-react";

import Drawer from "@/components/Drawer";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";

import type {
  Jabatan,
  JabatanFormData,
} from "../types";

//==============================================================================
// TYPES
//==============================================================================

type Props = {
  open: boolean;
  editing: Jabatan | null;
  loading?: boolean;
  onClose: () => void;
  onSubmit: (
    data: JabatanFormData,
  ) => Promise<void>;
};

type FormItem = {
  id?: string;
  description: string;
  sort_order: number;
};

//==============================================================================
// CONSTANTS
//==============================================================================

const MAX_ITEMS = 5;

const EMPTY_FORM: JabatanFormData = {
  name: "",
  description: "",
  tugas_utama: [],
  tanggung_jawab: [],
};

//==============================================================================
// HELPERS
//==============================================================================

function createEmptyItem(
  sortOrder: number,
): FormItem {
  return {
    description: "",
    sort_order: sortOrder,
  };
}

//==============================================================================
// COMPONENT
//==============================================================================

export default function JabatanFormDrawer({
  open,
  editing,
  loading = false,
  onClose,
  onSubmit,
}: Props) {
  const [form, setForm] =
    useState<JabatanFormData>(
      EMPTY_FORM,
    );
  const [validationError, setValidationError] = useState("");

  //==========================================================================
  // INIT FORM
  //==========================================================================

  useEffect(() => {
    if (!open) return;

    if (editing) {
      setForm({
        name: editing.name,
        description:
          editing.description || "",
        tugas_utama:
          editing.tugas_utama?.map(
            (item: any, index: number) => ({
              id: item.id,
              description:
                item.description || "",
              sort_order:
                item.sort_order ??
                index + 1,
            }),
          ) || [],
        tanggung_jawab:
          editing.tanggung_jawab?.map(
            (item: any, index: number) => ({
              id: item.id,
              description:
                item.description || "",
              sort_order:
                item.sort_order ??
                index + 1,
            }),
          ) || [],
      });
    } else {
      setForm({
        ...EMPTY_FORM,
        tugas_utama: [],
        tanggung_jawab: [],
      });
    }
  }, [open, editing]);

  //==========================================================================
  // CLOSE
  //==========================================================================

  const handleClose = () => {
    if (loading) return;

    setForm({
      ...EMPTY_FORM,
      tugas_utama: [],
      tanggung_jawab: [],
    });

    onClose();
  };

  //==========================================================================
  // SUBMIT
  //==========================================================================

  const handleSubmit = async () => {
    const name = form.name.trim();

    if (!name) {
      setValidationError("Nama jabatan wajib diisi.");
      return;
    }
    setValidationError("");

    const tugas_utama =
      form.tugas_utama
        .map((item: FormItem, index: number) => ({
          ...item,
          description:
            item.description.trim(),
          sort_order: index + 1,
        }))
        .filter(
          (item: FormItem) =>
            item.description.length > 0,
        );

    const tanggung_jawab =
      form.tanggung_jawab
        .map((item: FormItem, index: number) => ({
          ...item,
          description:
            item.description.trim(),
          sort_order: index + 1,
        }))
        .filter(
          (item: FormItem) =>
            item.description.length > 0,
        );

    await onSubmit({
      name,
      description:
        form.description.trim(),
      tugas_utama,
      tanggung_jawab,
    });
  };

  //==========================================================================
  // TUGAS
  //==========================================================================

  const addTugas = () => {
    if (
      form.tugas_utama.length >=
      MAX_ITEMS
    ) {
      return;
    }

    setForm((current) => ({
      ...current,
      tugas_utama: [
        ...current.tugas_utama,
        createEmptyItem(
          current.tugas_utama.length + 1,
        ),
      ],
    }));
  };

  const removeTugas = (
    index: number,
  ) => {
    setForm((current) => ({
      ...current,
      tugas_utama:
        current.tugas_utama
          .filter(
            (_: FormItem, itemIndex: number) =>
              itemIndex !== index,
          )
          .map(
            (
              item: FormItem,
              itemIndex: number,
            ) => ({
              ...item,
              sort_order:
                itemIndex + 1,
            }),
          ),
    }));
  };

  const updateTugas = (
    index: number,
    value: string,
  ) => {
    setForm((current) => ({
      ...current,
      tugas_utama:
        current.tugas_utama.map(
          (
            item: FormItem,
            itemIndex: number,
          ) =>
            itemIndex === index
              ? {
                  ...item,
                  description: value,
                }
              : item,
        ),
    }));
  };

  //==========================================================================
  // TANGGUNG JAWAB
  //==========================================================================

  const addTanggungJawab = () => {
    if (
      form.tanggung_jawab.length >=
      MAX_ITEMS
    ) {
      return;
    }

    setForm((current) => ({
      ...current,
      tanggung_jawab: [
        ...current.tanggung_jawab,
        createEmptyItem(
          current.tanggung_jawab.length + 1,
        ),
      ],
    }));
  };

  const removeTanggungJawab = (
    index: number,
  ) => {
    setForm((current) => ({
      ...current,
      tanggung_jawab:
        current.tanggung_jawab
          .filter(
            (_: FormItem, itemIndex: number) =>
              itemIndex !== index,
          )
          .map(
            (
              item: FormItem,
              itemIndex: number,
            ) => ({
              ...item,
              sort_order:
                itemIndex + 1,
            }),
          ),
    }));
  };

  const updateTanggungJawab = (
    index: number,
    value: string,
  ) => {
    setForm((current) => ({
      ...current,
      tanggung_jawab:
        current.tanggung_jawab.map(
          (
            item: FormItem,
            itemIndex: number,
          ) =>
            itemIndex === index
              ? {
                  ...item,
                  description: value,
                }
              : item,
        ),
    }));
  };

  const isEdit = Boolean(editing);

  //==========================================================================
  // RENDER
  //==========================================================================

  return (
    <Drawer
      open={open}
      onClose={handleClose}
      size="md"
      title={
        isEdit
          ? "Edit Jabatan"
          : "Tambah Jabatan"
      }
      description={
        isEdit
          ? "Perbarui informasi jabatan perusahaan."
          : "Tambahkan jabatan baru ke master jabatan perusahaan."
      }
      footer={
        <div className="flex w-full gap-3">
          <ActionButton
            variant="secondary"
            icon={RotateCcw}
            onClick={handleClose}
            disabled={loading}
            className="flex-1 justify-center"
          >
            Batal
          </ActionButton>

          <ActionButton
            variant="primary"
            icon={Save}
            onClick={handleSubmit}
            disabled={
              loading ||
              !form.name.trim()
            }
            className="flex-1 justify-center"
          >
            {loading
              ? "Menyimpan..."
              : isEdit
                ? "Simpan Perubahan"
                : "Simpan Jabatan"}
          </ActionButton>
        </div>
      }
    >
      <div className="space-y-6">
        {/* =====================================================
            INTRO
        ===================================================== */}

        <div
          className="
            flex
            items-start
            gap-3
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
          "
        >
          <div
            className="
              flex
              h-10
              w-10
              shrink-0
              items-center
              justify-center
              rounded-xl
              bg-[var(--brand-primary-soft)]
              text-[var(--brand-primary)]
            "
          >
            <Briefcase size={18} />
          </div>

          <div className="min-w-0">
            <p
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Informasi Jabatan
            </p>

            <p
              className="
                mt-1
                text-xs
                leading-5
                text-[var(--text-soft)]
              "
            >
              Jabatan merupakan master data
              yang nantinya dapat ditempatkan
              ke dalam struktur organisasi.
            </p>
          </div>
        </div>

        {/* =====================================================
            INFORMASI DASAR
        ===================================================== */}

        <div className="space-y-5">
          <TextInput
            label="Nama Jabatan"
            placeholder="Manager.."
            value={form.name}
            onChange={(value) =>
              setForm((current) => ({
                ...current,
                name: String(value),
              }))
            }
          />
          {validationError && (
            <p className="mt-1 text-xs font-medium text-[var(--danger)]" role="alert">
              {validationError}
            </p>
          )}

          <TextAreaInput
            label="Deskripsi"
            placeholder="Jelaskan gambaran umum, fungsi, dan tujuan jabatan"
            rows={2}
            value={form.description}
            onChange={(value) =>
              setForm((current) => ({
                ...current,
                description: value,
              }))
            }
          />
        </div>

        {/* =====================================================
            TUGAS UTAMA
        ===================================================== */}

        <div className="space-y-3">
          <div
            className="
              flex
              items-center
              justify-between
              gap-3
            "
          >
            <div>
              <p
                className="
                  text-sm
                  font-semibold
                  text-[var(--fg)]
                "
              >
                Tugas Utama
              </p>

              <p
                className="
                  mt-0.5
                  text-xs
                  text-[var(--text-soft)]
                "
              >
                Maksimal 5 tugas utama.
              </p>
            </div>

            <span
              className="
                shrink-0
                rounded-full
                bg-[var(--surface-soft)]
                px-2.5
                py-1
                text-[10px]
                font-semibold
                text-[var(--text-soft)]
              "
            >
              {form.tugas_utama.length}/
              {MAX_ITEMS}
            </span>
          </div>

          <div className="space-y-2">
            {form.tugas_utama.map(
              (
                item: FormItem,
                index: number,
              ) => (
                <div
                  key={
                    item.id ??
                    `tugas-${index}`
                  }
                  className="
                    flex
                    items-start
                    gap-2
                  "
                >
                  <div
                    className="
                      flex
                      h-10
                      w-7
                      shrink-0
                      items-center
                      justify-center
                      text-xs
                      font-semibold
                      tabular-nums
                      text-[var(--text-soft)]
                    "
                  >
                    {index + 1}.
                  </div>

                  <div className="min-w-0 flex-1">
                    <TextAreaInput
                      placeholder="Mengelola proses..."
                      rows={1.5}
                      value={
                        item.description
                      }
                      onChange={(value) =>
                        updateTugas(
                          index,
                          value,
                        )
                      }
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      removeTugas(index)
                    }
                    disabled={loading}
                    className="
                      mt-1
                      flex
                      h-9
                      w-9
                      shrink-0
                      items-center
                      justify-center
                      rounded-xl
                      text-[var(--text-soft)]
                      transition-colors
                      hover:bg-[var(--danger)]/10
                      hover:text-[var(--danger)]
                      disabled:pointer-events-none
                      disabled:opacity-50
                    "
                    aria-label="Hapus tugas"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ),
            )}
          </div>

          {form.tugas_utama.length <
            MAX_ITEMS && (
            <button
              type="button"
              onClick={addTugas}
              disabled={loading}
              className="
                inline-flex
                items-center
                gap-2
                rounded-xl
                px-3
                py-2
                text-xs
                font-semibold
                text-[var(--brand-primary)]
                transition-all
                hover:bg-[var(--brand-primary-soft)]
                active:scale-95
                disabled:pointer-events-none
                disabled:opacity-50
              "
            >
              <Plus size={15} />
              Tambah Tugas
            </button>
          )}
        </div>

        {/* =====================================================
            TANGGUNG JAWAB
        ===================================================== */}

        <div className="space-y-3">
          <div
            className="
              flex
              items-center
              justify-between
              gap-3
            "
          >
            <div>
              <p
                className="
                  text-sm
                  font-semibold
                  text-[var(--fg)]
                "
              >
                Tanggung Jawab
              </p>

              <p
                className="
                  mt-0.5
                  text-xs
                  text-[var(--text-soft)]
                "
              >
                Maksimal 5 tanggung jawab.
              </p>
            </div>

            <span
              className="
                shrink-0
                rounded-full
                bg-[var(--surface-soft)]
                px-2.5
                py-1
                text-[10px]
                font-semibold
                text-[var(--text-soft)]
              "
            >
              {form.tanggung_jawab.length}/
              {MAX_ITEMS}
            </span>
          </div>

          <div className="space-y-2">
            {form.tanggung_jawab.map(
              (
                item: FormItem,
                index: number,
              ) => (
                <div
                  key={
                    item.id ??
                    `tanggung-jawab-${index}`
                  }
                  className="
                    flex
                    items-start
                    gap-2
                  "
                >
                  <div
                    className="
                      flex
                      h-10
                      w-7
                      shrink-0
                      items-center
                      justify-center
                      text-xs
                      font-semibold
                      tabular-nums
                      text-[var(--text-soft)]
                    "
                  >
                    {index + 1}.
                  </div>

                  <div className="min-w-0 flex-1">
                    <TextAreaInput
                      placeholder="Memastikan seluruh proses HR berjalan..."
                      rows={1.5}
                      value={
                        item.description
                      }
                      onChange={(value) =>
                        updateTanggungJawab(
                          index,
                          value,
                        )
                      }
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      removeTanggungJawab(
                        index,
                      )
                    }
                    disabled={loading}
                    className="
                      mt-1
                      flex
                      h-9
                      w-9
                      shrink-0
                      items-center
                      justify-center
                      rounded-xl
                      text-[var(--text-soft)]
                      transition-colors
                      hover:bg-[var(--danger)]/10
                      hover:text-[var(--danger)]
                      disabled:pointer-events-none
                      disabled:opacity-50
                    "
                    aria-label="Hapus tanggung jawab"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ),
            )}
          </div>

          {form.tanggung_jawab.length <
            MAX_ITEMS && (
            <button
              type="button"
              onClick={
                addTanggungJawab
              }
              disabled={loading}
              className="
                inline-flex
                items-center
                gap-2
                rounded-xl
                px-3
                py-2
                text-xs
                font-semibold
                text-[var(--brand-primary)]
                transition-all
                hover:bg-[var(--brand-primary-soft)]
                active:scale-95
                disabled:pointer-events-none
                disabled:opacity-50
              "
            >
              <Plus size={15} />
              Tambah Tanggung Jawab
            </button>
          )}
        </div>
      </div>
    </Drawer>
  );
}
