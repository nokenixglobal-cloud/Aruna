//==================================================
// apps\web\shared\unit-features\products\ProductImportExcel.tsx
//==================================================

"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  FileSpreadsheet,
  FileUp,
  Info,
  Upload,
  X,
} from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import BaseModal from "@/components/modals/BaseModal";

/* ==================================================
   TYPES
================================================== */

interface ImportError {
  row?: number | string;
  error?: string;
}

interface ImportResult {
  total_products?: number;
  total_variants?: number;
  failed?: number;
  errors?: ImportError[];
  message?: string;
  [key: string]: any;
}

interface Props {
  mode: "TENANT" | "UNIT";
  tenantId?: string;
  unitUuid?: string;
  apiEndpoint: string;
  onSuccess?: () => void;
}

/* ==================================================
   HELPERS
================================================== */

function formatFileSize(bytes: number) {
  if (bytes === 0) return "0 KB";

  const kb = bytes / 1024;

  if (kb < 1024) {
    return `${kb.toFixed(0)} KB`;
  }

  return `${(kb / 1024).toFixed(2)} MB`;
}

/* ==================================================
   COMPONENT
================================================== */

export default function ProductImportExcel({
  mode,
  tenantId,
  unitUuid,
  apiEndpoint,
  onSuccess,
}: Props) {
  /* ==================================================
     STATE
  ================================================== */

  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const [open, setOpen] = useState(false);
  const [resultOpen, setResultOpen] = useState(false);

  const [result, setResult] =
    useState<ImportResult | null>(null);

  /* ==================================================
     DERIVED
  ================================================== */

  const hasResult = Boolean(result);

  const failedCount = Number(
    result?.failed ?? 0
  );

  const productCount = Number(
    result?.total_products ?? 0
  );

  const variantCount = Number(
    result?.total_variants ?? 0
  );

  const errorCount =
    result?.errors?.length ?? 0;

  const isSuccess =
    hasResult && failedCount === 0;

  const fileExtension = useMemo(() => {
    if (!file) return "";

    return (
      file.name
        .split(".")
        .pop()
        ?.toUpperCase() ?? ""
    );
  }, [file]);

  /* ==================================================
     OPEN IMPORT MODAL
  ================================================== */

  const handleOpen = () => {
    if (loading) return;

    setOpen(true);
  };

  /* ==================================================
     CLOSE IMPORT MODAL
  ================================================== */

  const handleClose = () => {
    if (loading) return;

    setOpen(false);
  };

  /* ==================================================
     FILE SELECT
  ================================================== */

  const handleFileSelect = (
    selectedFile: File | null
  ) => {
    if (!selectedFile) return;

    const extension =
      selectedFile.name
        .split(".")
        .pop()
        ?.toLowerCase();

    if (
      !["xlsx", "xls"].includes(
        extension || ""
      )
    ) {
      alert(
        "Format file tidak didukung. Gunakan file .xlsx atau .xls."
      );
      return;
    }

    setFile(selectedFile);
  };

  /* ==================================================
     REMOVE FILE
  ================================================== */

  const handleRemoveFile = () => {
    if (loading) return;

    setFile(null);
  };

  /* ==================================================
     UPLOAD
  ================================================== */

  const handleUpload = async () => {
    if (!file) {
      alert(
        "Pilih file Excel terlebih dahulu."
      );
      return;
    }

    if (loading) return;

    setLoading(true);

    try {
      const fd = new FormData();

      fd.append("file", file);

      const params =
        new URLSearchParams();

      if (
        mode === "TENANT" &&
        tenantId
      ) {
        params.set(
          "tenant_id",
          tenantId
        );
      }

      if (
        mode === "UNIT" &&
        unitUuid
      ) {
        params.set(
          "unit_uuid",
          unitUuid
        );
      }

      const query =
        params.toString();

      const res = await fetch(
        `${apiEndpoint}/import${
          query ? `?${query}` : ""
        }`,
        {
          method: "POST",
          credentials: "include",
          body: fd,
        }
      );

      let json: ImportResult = {};

      try {
        json = await res.json();
      } catch {
        throw new Error(
          "Server mengembalikan response yang tidak valid."
        );
      }

      if (!res.ok) {
        throw new Error(
          json.message ||
            "Gagal melakukan import produk."
        );
      }

      setResult(json);

      setFile(null);

      setOpen(false);
      setResultOpen(true);

      onSuccess?.();
    } catch (err: any) {
      console.error(
        "Product Excel import error:",
        err
      );

      alert(
        err?.message ||
          "Import produk gagal."
      );
    } finally {
      setLoading(false);
    }
  };

  /* ==================================================
     CLOSE RESULT
  ================================================== */

  const handleCloseResult = () => {
    if (loading) return;

    setResultOpen(false);
  };

  /* ==================================================
     UI
  ================================================== */

  return (
    <>
      {/* ============================================================
          PAGE HEADER TRIGGER
      ============================================================ */}

      <ActionButton
        variant="outline"
        icon={
          <FileSpreadsheet size={15} />
        }
        disabled={loading}
        onClick={handleOpen}
        className="
          h-9
          min-h-9
          rounded-xl
          px-3
          text-xs
          font-medium
          shadow-none
          [&_svg]:shrink-0
        "
      >
        Import Excel
      </ActionButton>

      {/* ============================================================
          IMPORT MODAL
      ============================================================ */}

      <BaseModal
        open={open}
        title="Import Produk"
        subtitle="Import produk dan variant secara massal menggunakan file Excel."
        onClose={handleClose}
      >
        <div className="space-y-5">
          {/* ========================================================
              INFORMATION
          ======================================================== */}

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
                bg-[var(--surface)]
                text-[var(--brand-primary)]
              "
            >
              <FileSpreadsheet size={19} />
            </div>

            <div className="min-w-0">
              <p className="text-sm font-semibold text-[var(--fg)]">
                File Excel Produk
              </p>

              <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
                Gunakan template Excel yang
                sesuai agar seluruh data dapat
                diproses dengan benar.
              </p>
            </div>
          </div>

          {/* ========================================================
              FILE PICKER
          ======================================================== */}

          {!file && (
            <div
              className="
                rounded-2xl
                border
                border-dashed
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                p-5
              "
            >
              <div
                className="
                  flex
                  flex-col
                  items-center
                  justify-center
                  text-center
                "
              >
                <div
                  className="
                    flex
                    h-12
                    w-12
                    items-center
                    justify-center
                    rounded-xl
                    border
                    border-[var(--border-soft)]
                    bg-[var(--surface)]
                    text-[var(--brand-primary)]
                  "
                >
                  <FileUp size={21} />
                </div>

                <p className="mt-3 text-sm font-semibold text-[var(--fg)]">
                  Pilih file Excel
                </p>

                <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
                  Format yang didukung:
                  {" "}
                  .xlsx atau .xls
                </p>

                <div className="mt-4">
                  <ActionButton
                    variant="secondary"
                    icon={
                      <FileSpreadsheet
                        size={15}
                      />
                    }
                    asFilePicker
                    accept=".xlsx,.xls"
                    disabled={loading}
                    onFileSelect={
                      handleFileSelect
                    }
                    className="
                      h-9
                      min-h-9
                      rounded-xl
                      px-3
                      text-xs
                      font-medium
                      shadow-none
                      [&_svg]:shrink-0
                    "
                  >
                    Pilih File
                  </ActionButton>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================
              SELECTED FILE
          ======================================================== */}

          {file && (
            <div
              className="
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                p-4
              "
            >
              <div className="flex items-center gap-3">
                <div
                  className="
                    flex
                    h-10
                    w-10
                    shrink-0
                    items-center
                    justify-center
                    rounded-xl
                    border
                    border-[var(--border-soft)]
                    bg-[var(--surface)]
                    text-[var(--brand-primary)]
                  "
                >
                  <FileSpreadsheet
                    size={19}
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[var(--fg)]">
                    {file.name}
                  </p>

                  <div
                    className="
                      mt-1
                      flex
                      flex-wrap
                      items-center
                      gap-2
                      text-[11px]
                      text-[var(--text-soft)]
                    "
                  >
                    <span>
                      {fileExtension}
                    </span>

                    <span>•</span>

                    <span>
                      {formatFileSize(
                        file.size
                      )}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={
                    handleRemoveFile
                  }
                  disabled={loading}
                  aria-label="Hapus file"
                  className="
                    flex
                    h-8
                    w-8
                    shrink-0
                    items-center
                    justify-center
                    rounded-lg
                    text-[var(--text-soft)]
                    transition
                    hover:bg-[var(--surface)]
                    hover:text-red-500
                    disabled:cursor-not-allowed
                    disabled:opacity-50
                  "
                >
                  <X size={15} />
                </button>
              </div>
            </div>
          )}

          {/* ========================================================
              INFO
          ======================================================== */}

          <div
            className="
              flex
              items-start
              gap-2.5
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              p-4
            "
          >
            <Info
              size={16}
              className="
                mt-0.5
                shrink-0
                text-[var(--text-soft)]
              "
            />

            <p
              className="
                text-xs
                leading-5
                text-[var(--text-soft)]
              "
            >
              Pastikan struktur kolom Excel
              mengikuti template import produk.
              Data yang tidak sesuai dapat
              menyebabkan sebagian baris gagal
              diproses.
            </p>
          </div>

          {/* ========================================================
              FOOTER
          ======================================================== */}

          <div
            className="
              flex
              justify-end
              gap-2
              pt-1
            "
          >
            <ActionButton
              variant="outline"
              disabled={loading}
              onClick={handleClose}
              className="
                h-9
                min-h-9
                rounded-xl
                px-3
                text-xs
                font-medium
                shadow-none
              "
            >
              Batal
            </ActionButton>

            <ActionButton
              variant="primary"
              icon={
                <Upload size={15} />
              }
              loading={loading}
              disabled={!file || loading}
              onClick={handleUpload}
              className="
                h-9
                min-h-9
                rounded-xl
                px-3
                text-xs
                font-medium
                shadow-none
                [&_svg]:shrink-0
              "
            >
              {loading
                ? "Memproses..."
                : "Import Produk"}
            </ActionButton>
          </div>
        </div>
      </BaseModal>

      {/* ============================================================
          RESULT MODAL
      ============================================================ */}

      <BaseModal
        open={resultOpen}
        title={
          isSuccess
            ? "Import Produk Berhasil"
            : "Import Selesai dengan Catatan"
        }
        subtitle={
          isSuccess
            ? "Seluruh data produk berhasil diproses tanpa error."
            : "Sebagian data berhasil diproses, namun terdapat baris yang perlu diperiksa."
        }
        onClose={handleCloseResult}
      >
        <div className="space-y-5">
          {/* ========================================================
              RESULT STATUS
          ======================================================== */}

          <div
            className={`
              flex
              items-start
              gap-3
              rounded-2xl
              border
              p-4
              ${
                isSuccess
                  ? `
                    border-[var(--brand-primary-soft)]
                    bg-[var(--brand-primary-soft)]
                  `
                  : `
                    border-amber-200/60
                    bg-amber-50/60
                    dark:border-amber-900/50
                    dark:bg-amber-950/20
                  `
              }
            `}
          >
            <div
              className={`
                flex
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                rounded-xl
                ${
                  isSuccess
                    ? `
                      bg-[var(--surface)]
                      text-[var(--brand-primary)]
                    `
                    : `
                      bg-amber-100
                      text-amber-600
                      dark:bg-amber-900/40
                      dark:text-amber-400
                    `
                }
              `}
            >
              {isSuccess ? (
                <CheckCircle2
                  size={19}
                />
              ) : (
                <AlertCircle
                  size={19}
                />
              )}
            </div>

            <div className="min-w-0">
              <p
                className={`
                  text-sm
                  font-semibold
                  ${
                    isSuccess
                      ? "text-[var(--fg)]"
                      : "text-amber-800 dark:text-amber-300"
                  }
                `}
              >
                {isSuccess
                  ? "Semua data berhasil diproses."
                  : "Import selesai dengan beberapa error."}
              </p>

              <p
                className={`
                  mt-1
                  text-xs
                  leading-5
                  ${
                    isSuccess
                      ? "text-[var(--text-soft)]"
                      : "text-amber-700/80 dark:text-amber-300/70"
                  }
                `}
              >
                {result?.message ||
                  (isSuccess
                    ? "Produk dan variant telah berhasil dimasukkan ke sistem."
                    : "Silakan periksa detail error sebelum melakukan import ulang.")}
              </p>
            </div>
          </div>

          {/* ========================================================
              SUMMARY
          ======================================================== */}

          <div className="grid grid-cols-3 gap-3">
            <div
              className="
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                p-4
                text-center
              "
            >
              <p className="text-[11px] text-[var(--text-soft)]">
                Produk
              </p>

              <p className="mt-1 text-xl font-semibold text-[var(--fg)]">
                {productCount}
              </p>

              <p className="mt-0.5 text-[10px] text-[var(--text-soft)]">
                diproses
              </p>
            </div>

            <div
              className="
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                p-4
                text-center
              "
            >
              <p className="text-[11px] text-[var(--text-soft)]">
                Variant
              </p>

              <p className="mt-1 text-xl font-semibold text-[var(--fg)]">
                {variantCount}
              </p>

              <p className="mt-0.5 text-[10px] text-[var(--text-soft)]">
                diproses
              </p>
            </div>

            <div
              className={`
                rounded-2xl
                border
                p-4
                text-center
                ${
                  failedCount > 0
                    ? `
                      border-red-200/60
                      bg-red-50/60
                      dark:border-red-900/50
                      dark:bg-red-950/20
                    `
                    : `
                      border-[var(--border-soft)]
                      bg-[var(--surface-soft)]
                    `
                }
              `}
            >
              <p className="text-[11px] text-[var(--text-soft)]">
                Gagal
              </p>

              <p
                className={`
                  mt-1
                  text-xl
                  font-semibold
                  ${
                    failedCount > 0
                      ? "text-red-600 dark:text-red-400"
                      : "text-[var(--fg)]"
                  }
                `}
              >
                {failedCount}
              </p>

              <p className="mt-0.5 text-[10px] text-[var(--text-soft)]">
                bermasalah
              </p>
            </div>
          </div>

          {/* ========================================================
              SUCCESS MESSAGE
          ======================================================== */}

          {isSuccess && (
            <div
              className="
                flex
                items-center
                gap-2.5
                rounded-2xl
                border
                border-[var(--brand-primary-soft)]
                bg-[var(--surface-soft)]
                p-4
              "
            >
              <CheckCircle2
                size={17}
                className="
                  shrink-0
                  text-[var(--brand-primary)]
                "
              />

              <p className="text-xs leading-5 text-[var(--text-soft)]">
                Semua data berhasil diimport
                tanpa error.
              </p>
            </div>
          )}

          {/* ========================================================
              ERROR DETAIL
          ======================================================== */}

          {errorCount > 0 && (
            <div
              className="
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                p-4
              "
            >
              <div
                className="
                  mb-3
                  flex
                  items-center
                  justify-between
                  gap-3
                "
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[var(--fg)]">
                    Detail Error
                  </p>

                  <p className="mt-1 text-xs text-[var(--text-soft)]">
                    Baris berikut gagal diproses.
                  </p>
                </div>

                <span
                  className="
                    shrink-0
                    rounded-full
                    border
                    border-red-200/60
                    bg-red-50
                    px-2.5
                    py-1
                    text-[11px]
                    font-semibold
                    text-red-600
                    dark:border-red-900/50
                    dark:bg-red-950/20
                    dark:text-red-400
                  "
                >
                  {errorCount} error
                </span>
              </div>

              <div
                className="
                  overflow-hidden
                  rounded-xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface)]
                "
              >
                <div className="max-h-[280px] overflow-auto">
                  <table className="w-full border-collapse text-xs">
                    <thead
                      className="
                        sticky
                        top-0
                        z-10
                        border-b
                        border-[var(--border-soft)]
                        bg-[var(--surface-soft)]
                      "
                    >
                      <tr>
                        <th
                          className="
                            w-[65px]
                            px-3
                            py-2.5
                            text-left
                            font-semibold
                            text-[var(--text-soft)]
                          "
                        >
                          Baris
                        </th>

                        <th
                          className="
                            px-3
                            py-2.5
                            text-left
                            font-semibold
                            text-[var(--text-soft)]
                          "
                        >
                          Error
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {result?.errors?.map(
                        (item, index) => (
                          <tr
                            key={`${item.row ?? "row"}-${index}`}
                            className="
                              border-b
                              border-[var(--border-soft)]
                              last:border-b-0
                            "
                          >
                            <td
                              className="
                                px-3
                                py-3
                                align-top
                                font-semibold
                                text-[var(--fg)]
                              "
                            >
                              {item.row ?? "-"}
                            </td>

                            <td
                              className="
                                px-3
                                py-3
                                align-top
                                leading-5
                                text-red-600
                                dark:text-red-400
                              "
                            >
                              {item.error ||
                                "Data tidak valid."}
                            </td>
                          </tr>
                        )
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================
              FOOTER
          ======================================================== */}

          <div className="flex justify-end pt-1">
            <ActionButton
              variant="outline"
              disabled={loading}
              onClick={handleCloseResult}
              className="
                h-9
                min-h-9
                rounded-xl
                px-3
                text-xs
                font-medium
                shadow-none
              "
            >
              Selesai
            </ActionButton>
          </div>
        </div>
      </BaseModal>
    </>
  );
}