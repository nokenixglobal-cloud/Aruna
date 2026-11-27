//===============================================================================================
// apps\web\app\dashboard\(company)\business-partners\suppliers\components\SupplierFormDrawer.tsx
//===============================================================================================

"use client";

import { useEffect, useState } from "react";

import Drawer from "@/components/Drawer";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import UploadDocumentField from "@/components/ui/forms/UploadDocumentField";

/* =====================================================
   TYPES
===================================================== */

export type SupplierFormValues = {
  name: string;
  legal_name: string;
  npwp: string;
  nib: string;
  phone: string;
  email: string;
  address: string;
  pic_name: string;
  pic_phone: string;
  bank_name: string;
  bank_account: string;
  bank_account_name: string;
  document_urls: string[];
  is_active: boolean;
  notes: string;
};

export type Supplier = SupplierFormValues & {
  supplier_uuid: string;
  company_id?: string | null;
  created_at?: string;
  updated_at?: string;
};

/* =====================================================
   PROPS
===================================================== */

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (
    values: SupplierFormValues,
    documents: File[],
  ) => Promise<void> | void;
  initialValue?: Supplier | null;
  submitting?: boolean;
}

/* =====================================================
   EMPTY FORM
===================================================== */

const EMPTY_FORM: SupplierFormValues = {
  name: "",
  legal_name: "",
  npwp: "",
  nib: "",
  phone: "",
  email: "",
  address: "",
  pic_name: "",
  pic_phone: "",
  bank_name: "",
  bank_account: "",
  bank_account_name: "",
  document_urls: [],
  is_active: true,
  notes: "",
};

/* =====================================================
   COMPONENT
===================================================== */

export default function SupplierFormDrawer({
  open,
  onClose,
  onSubmit,
  initialValue = null,
  submitting = false,
}: Props) {
  const [form, setForm] =
    useState<SupplierFormValues>(
      EMPTY_FORM,
    );

  const [newDocuments, setNewDocuments] =
    useState<File[]>([]);

  /* ===================================================
     LOAD INITIAL VALUE
  =================================================== */

  useEffect(() => {
    if (!open) {
      return;
    }

    if (initialValue) {
      setForm({
        name:
          initialValue.name ?? "",

        legal_name:
          initialValue.legal_name ?? "",

        npwp:
          initialValue.npwp ?? "",

        nib:
          initialValue.nib ?? "",

        phone:
          initialValue.phone ?? "",

        email:
          initialValue.email ?? "",

        address:
          initialValue.address ?? "",

        pic_name:
          initialValue.pic_name ?? "",

        pic_phone:
          initialValue.pic_phone ?? "",

        bank_name:
          initialValue.bank_name ?? "",

        bank_account:
          initialValue.bank_account ?? "",

        bank_account_name:
          initialValue.bank_account_name ?? "",

        document_urls:
          Array.isArray(
            initialValue.document_urls,
          )
            ? initialValue.document_urls
            : [],

        is_active:
          initialValue.is_active !== false,

        notes:
          initialValue.notes ?? "",
      });

      setNewDocuments([]);

      return;
    }

    setForm({
      ...EMPTY_FORM,
      document_urls: [],
    });

    setNewDocuments([]);
  }, [open, initialValue]);

  /* ===================================================
     UPDATE FIELD
  =================================================== */

  const update = <
    K extends keyof SupplierFormValues,
  >(
    key: K,
    value: SupplierFormValues[K],
  ) => {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  };

  /* ===================================================
     REMOVE EXISTING DOCUMENT
  =================================================== */

  const handleRemoveExistingDocument = (
    urls: string[],
  ) => {
    update(
      "document_urls",
      urls,
    );
  };

  /* ===================================================
     SUBMIT
  =================================================== */

  const handleSubmit = async () => {
    if (!form.name.trim()) {
      return;
    }

    await onSubmit(
      {
        ...form,

        name: form.name.trim(),
        legal_name: form.legal_name.trim(),
        npwp: form.npwp.trim(),
        nib: form.nib.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        pic_name: form.pic_name.trim(),
        pic_phone: form.pic_phone.trim(),
        bank_name: form.bank_name.trim(),
        bank_account: form.bank_account.trim(),
        bank_account_name:
          form.bank_account_name.trim(),
        document_urls: form.document_urls,
        notes: form.notes.trim(),
      },
      newDocuments,
    );
  };

  const isEdit =
    Boolean(initialValue);

  /* ===================================================
     RENDER
  =================================================== */

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={
        isEdit
          ? "Edit Supplier"
          : "Tambah Supplier"
      }
      description={
        isEdit
          ? "Perbarui informasi supplier perusahaan."
          : "Masukkan informasi supplier yang digunakan dalam transaksi perusahaan."
      }
      size="lg"
      contentClassName="
        px-4
        pb-8
        pt-5
        sm:px-5
      "
      footer={
        <div
          className="
            flex
            gap-2
          "
        >
          <ActionButton
            variant="outline"
            className="
              flex-1
              justify-center
            "
            onClick={onClose}
            disabled={submitting}
          >
            Batal
          </ActionButton>

          <ActionButton
            variant="primary"
            className="
              flex-1
              justify-center
            "
            loading={submitting}
            disabled={
              submitting ||
              !form.name.trim()
            }
            onClick={handleSubmit}
          >
            {submitting
              ? "Menyimpan..."
              : isEdit
                ? "Update Supplier"
                : "Simpan Supplier"}
          </ActionButton>
        </div>
      }
    >
      <div className="space-y-5">

        {/* =================================================
            IDENTITAS
        ================================================= */}

        <section
          className="
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
            sm:p-5
          "
        >
          <div className="mb-5">
            <h3
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Identitas Supplier
            </h3>

            <p
              className="
                mt-1
                text-xs
                leading-5
                text-[var(--text-muted)]
              "
            >
              Informasi dasar untuk mengenali
              supplier perusahaan.
            </p>
          </div>

          <div className="space-y-4">
            <TextInput
              label="Nama Supplier"
              placeholder="Contoh: CV. Sumber Makmur"
              value={form.name}
              onChange={(value) =>
                update(
                  "name",
                  String(value),
                )
              }
            />

            <TextInput
              label="Nama Legal / Perusahaan"
              placeholder="Nama resmi sesuai dokumen perusahaan"
              value={form.legal_name}
              onChange={(value) =>
                update(
                  "legal_name",
                  String(value),
                )
              }
            />
          </div>
        </section>

        {/* =================================================
            LEGALITAS
        ================================================= */}

        <section
          className="
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
            sm:p-5
          "
        >
          <div className="mb-5">
            <h3
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Legalitas
            </h3>

            <p
              className="
                mt-1
                text-xs
                leading-5
                text-[var(--text-muted)]
              "
            >
              Nomor identitas legal supplier
              jika tersedia.
            </p>
          </div>

          <div className="space-y-4">
						<TextInput
							label="NPWP"
							placeholder="__.___.___._-___.___"
							value={form.npwp}
							onChange={(value) => {
								const digits = String(value)
									.replace(/\D/g, "")
									.slice(0, 15);

								const parts = [
									digits.slice(0, 2),
									digits.slice(2, 5),
									digits.slice(5, 8),
									digits.slice(8, 9),
									digits.slice(9, 12),
									digits.slice(12, 15),
								];

								let formatted = parts[0];

								if (digits.length > 2) {
									formatted += `.${parts[1]}`;
								}

								if (digits.length > 5) {
									formatted += `.${parts[2]}`;
								}

								if (digits.length > 8) {
									formatted += `.${parts[3]}`;
								}

								if (digits.length > 9) {
									formatted += `-${parts[4]}`;
								}

								if (digits.length > 12) {
									formatted += `.${parts[5]}`;
								}

								update("npwp", formatted);
							}}
						/>

						<TextInput
							label="NIB"
							placeholder="Nomor Induk Berusaha"
							value={form.nib}
							onChange={(value) => {
								const digits = String(value)
									.replace(/\D/g, "")
									.slice(0, 9);

								update("nib", digits);
							}}
						/>
          </div>
        </section>

        {/* =================================================
            KONTAK & ALAMAT
        ================================================= */}

        <section
          className="
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
            sm:p-5
          "
        >
          <div className="mb-5">
            <h3
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Kontak & Alamat
            </h3>

            <p
              className="
                mt-1
                text-xs
                leading-5
                text-[var(--text-muted)]
              "
            >
              Informasi komunikasi dan alamat
              supplier.
            </p>
          </div>

          <div className="space-y-4">
            <TextInput
              label="No. Telepon"
              placeholder="Nomor telepon supplier"
              value={form.phone}
              onChange={(value) =>
                update(
                  "phone",
                  String(value),
                )
              }
            />

            <TextInput
              label="Email"
              placeholder="Email supplier"
              value={form.email}
              onChange={(value) =>
                update(
                  "email",
                  String(value),
                )
              }
            />

            <TextAreaInput
              label="Alamat"
              placeholder="Alamat lengkap supplier"
              value={form.address}
              onChange={(value) =>
                update(
                  "address",
                  String(value),
                )
              }
            />
          </div>
        </section>

        {/* =================================================
            PIC
        ================================================= */}

        <section
          className="
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
            sm:p-5
          "
        >
          <div className="mb-5">
            <h3
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              PIC Supplier
            </h3>

            <p
              className="
                mt-1
                text-xs
                leading-5
                text-[var(--text-muted)]
              "
            >
              Kontak person utama supplier.
            </p>
          </div>

          <div className="space-y-4">
            <TextInput
              label="Nama PIC"
              placeholder="Nama contact person"
              value={form.pic_name}
              onChange={(value) =>
                update(
                  "pic_name",
                  String(value),
                )
              }
            />

            <TextInput
              label="No. HP PIC"
              placeholder="Nomor HP contact person"
              value={form.pic_phone}
              onChange={(value) =>
                update(
                  "pic_phone",
                  String(value),
                )
              }
            />
          </div>
        </section>

        {/* =================================================
            REKENING BANK
        ================================================= */}

        <section
          className="
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
            sm:p-5
          "
        >
          <div className="mb-5">
            <h3
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Rekening Bank
            </h3>

            <p
              className="
                mt-1
                text-xs
                leading-5
                text-[var(--text-muted)]
              "
            >
              Rekening yang digunakan untuk
              pembayaran supplier.
            </p>
          </div>

          <div className="space-y-4">
            <TextInput
              label="Nama Bank"
              placeholder="Contoh: BCA, BRI, BNI, Mandiri"
              value={form.bank_name}
              onChange={(value) =>
                update(
                  "bank_name",
                  String(value),
                )
              }
            />

            <TextInput
              label="No. Rekening"
              placeholder="Nomor rekening supplier"
              value={form.bank_account}
              onChange={(value) =>
                update(
                  "bank_account",
                  String(value),
                )
              }
            />

            <TextInput
              label="Atas Nama Rekening"
              placeholder="Nama pemilik rekening"
              value={
                form.bank_account_name
              }
              onChange={(value) =>
                update(
                  "bank_account_name",
                  String(value),
                )
              }
            />
          </div>
        </section>

        {/* =================================================
            DOKUMEN
        ================================================= */}

        <section
          className="
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
            sm:p-5
          "
        >
          <div className="mb-5">
            <h3
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Dokumen & Status
            </h3>

            <p
              className="
                mt-1
                text-xs
                leading-5
                text-[var(--text-muted)]
              "
            >
              Simpan dokumen pendukung dan
              tentukan status supplier.
            </p>
          </div>

          <div className="space-y-5">

            {/* DOKUMEN PENDUKUNG */}

            <UploadDocumentField
              label="Dokumen Pendukung"
              value={newDocuments}
              onChange={setNewDocuments}
              existingUrls={
                form.document_urls
              }
              onRemoveExisting={
                handleRemoveExistingDocument
              }
              multiple
              accept="
                .pdf,
                .doc,
                .docx,
                .xls,
                .xlsx,
                .jpg,
                .jpeg,
                .png
              "
              helperText="
                Pilih dokumen pendukung supplier.
                Dokumen akan diproses saat disimpan.
              "
              disabled={submitting}
            />

            {/* STATUS */}

            <div
              className="
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface)]
                p-2
              "
            >
              <CheckboxFilterItem
                label="Supplier Aktif"
                description="
                  Supplier aktif dapat digunakan
                  dalam transaksi perusahaan.
                "
                checked={form.is_active}
                onChange={(checked) =>
                  update(
                    "is_active",
                    checked,
                  )
                }
                variant="soft"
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

            {/* CATATAN */}

            <TextAreaInput
              label="Catatan"
              placeholder="
                Catatan tambahan mengenai supplier...
              "
              value={form.notes}
              onChange={(value) =>
                update(
                  "notes",
                  String(value),
                )
              }
            />
          </div>
        </section>
      </div>
    </Drawer>
  );
}