//=====================================================
// apps\web\components\ui\forms\UploadDocumentField.tsx
//=====================================================

"use client";

import { useRef } from "react";
import {
  Upload,
  FileText,
  X,
} from "lucide-react";

interface UploadDocumentFieldProps {
  label?: string;
  value?: File[];
  onChange: (files: File[]) => void;

  accept?: string;
  multiple?: boolean;

  /* EXISTING FILE SUPPORT */
  existingUrls?: string[];
  onRemoveExisting?: (urls: string[]) => void;

  /* FLEXIBILITY */
  layout?: "vertical" | "horizontal";
  compact?: boolean;
  helperText?: string;
  disabled?: boolean;
  className?: string;
}

export default function UploadDocumentField({
  label = "Upload Dokumen",
  value = [],
  onChange,

  accept =
    ".pdf,.doc,.docx,.xls,.xlsx,.jpg,.png",

  multiple = true,

  existingUrls = [],
  onRemoveExisting,

  layout = "vertical",
  compact = false,

  helperText =
    "Dokumen akan diupload saat klik Simpan",

  disabled = false,
  className = "",
}: UploadDocumentFieldProps) {

  // =====================================================
  // REF
  // =====================================================

  const inputRef =
    useRef<HTMLInputElement>(null);

  // =====================================================
  // SELECT FILE
  // =====================================================

  const handleSelect = (
    files: FileList | null,
  ) => {
    if (!files || disabled) {
      return;
    }

    const selected =
      Array.from(files);

    if (selected.length === 0) {
      return;
    }

    // ---------------------------------------------------
    // SINGLE
    // ---------------------------------------------------

    if (!multiple) {
      onChange([
        selected[0],
      ]);

      return;
    }

    // ---------------------------------------------------
    // MULTIPLE
    // ---------------------------------------------------

    onChange([
      ...value,
      ...selected,
    ]);
  };

  // =====================================================
  // REMOVE NEW FILE
  // =====================================================

  const removeFile = (
    index: number,
  ) => {
    if (disabled) {
      return;
    }

    const next =
      value.filter(
        (_, currentIndex) =>
          currentIndex !== index,
      );

    onChange(next);
  };

  // =====================================================
  // REMOVE EXISTING FILE
  // =====================================================

  const removeExisting = (
    index: number,
  ) => {
    if (
      disabled ||
      !onRemoveExisting
    ) {
      return;
    }

    const next =
      existingUrls.filter(
        (_, currentIndex) =>
          currentIndex !== index,
      );

    onRemoveExisting(next);
  };

  // =====================================================
  // LAYOUT
  // =====================================================

  const isHorizontal =
    layout === "horizontal";

  // =====================================================
  // FILE COUNT
  // =====================================================

  const totalFiles =
    existingUrls.length +
    value.length;

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div
      className={`
        w-full
        space-y-2
        ${className}
      `}
    >

      {/* =================================================
          LABEL
      ================================================= */}

      {label && (
        <label
          className="
            block
            text-sm
            font-semibold
            text-[var(--fg)]
          "
        >
          {label}
        </label>
      )}

      {/* =================================================
          FILE AREA
      ================================================= */}

      <div
        className={`
          ${
            isHorizontal
              ? "flex flex-wrap items-center gap-3"
              : "space-y-2"
          }
        `}
      >

        {/* =================================================
            UPLOAD BUTTON
        ================================================= */}

        <button
          type="button"
          disabled={disabled}
          onClick={() =>
            inputRef.current?.click()
          }
          className={`
            group
            inline-flex
            items-center
            gap-2
            rounded-xl
            border
            border-dashed
            border-[var(--border-soft)]
            bg-[var(--surface)]
            text-[var(--fg)]
            transition-all
            duration-200

            ${
              compact
                ? "h-10 px-4"
                : "px-4 py-3"
            }

            ${
              disabled
                ? `
                  cursor-not-allowed
                  opacity-50
                `
                : `
                  cursor-pointer
                  hover:border-[var(--brand-primary)]
                  hover:bg-[var(--brand-primary-soft)]
                `
            }

            focus:outline-none
            focus:ring-2
            focus:ring-[var(--brand-primary-soft)]
          `}
        >

          <Upload
            className="
              h-4
              w-4
              shrink-0
              text-[var(--brand-primary)]
              transition-transform
              duration-200
              group-hover:scale-105
            "
          />

          <span
            className="
              text-sm
              font-medium
              text-[var(--fg)]
            "
          >
            Klik untuk memilih dokumen
          </span>

        </button>


        {/* =================================================
            EXISTING FILES
        ================================================= */}

        {existingUrls.map(
          (url, index) => {

            const fileName =
              url
                .split("/")
                .pop() ||
              `Dokumen ${index + 1}`;

            return (
              <div
                key={`existing-${index}`}
                className={`
                  group
                  flex
                  min-w-[180px]
                  items-center
                  justify-between
                  gap-3
                  rounded-xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  text-[var(--fg)]
                  transition-colors
                  hover:border-[var(--brand-primary-hover)]

                  ${
                    compact
                      ? "h-10 px-3"
                      : "px-3 py-2"
                  }
                `}
              >

                {/* FILE INFO */}

                <div
                  className="
                    flex
                    min-w-0
                    items-center
                    gap-2
                  "
                >

                  <div
                    className="
                      flex
                      h-7
                      w-7
                      shrink-0
                      items-center
                      justify-center
                      rounded-lg
                      bg-[var(--brand-primary-soft)]
                    "
                  >
                    <FileText
                      className="
                        h-4
                        w-4
                        text-[var(--brand-primary)]
                      "
                    />
                  </div>

                  <span
                    className="
                      max-w-[220px]
                      truncate
                      text-sm
                      text-[var(--fg)]
                    "
                    title={fileName}
                  >
                    {fileName}
                  </span>

                </div>


                {/* REMOVE */}

                <button
                  type="button"
                  aria-label={`Hapus ${fileName}`}
                  title="Hapus dokumen"
                  disabled={disabled}
                  onClick={() =>
                    removeExisting(index)
                  }
                  className="
                    flex
                    h-7
                    w-7
                    shrink-0
                    items-center
                    justify-center
                    rounded-lg
                    text-[var(--text-soft)]
                    transition-all
                    hover:bg-[var(--danger)]
                    hover:text-white
                    disabled:pointer-events-none
                    disabled:opacity-40
                  "
                >
                  <X
                    className="
                      h-4
                      w-4
                    "
                  />
                </button>

              </div>
            );
          },
        )}


        {/* =================================================
            NEW FILES
        ================================================= */}

        {value.map(
          (file, index) => (
            <div
              key={`new-${index}`}
              className={`
                group
                flex
                min-w-[180px]
                items-center
                justify-between
                gap-3
                rounded-xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                text-[var(--fg)]
                transition-colors
                hover:border-[var(--brand-primary-hover)]

                ${
                  compact
                    ? "h-10 px-3"
                    : "px-3 py-2"
                }
              `}
            >

              {/* FILE INFO */}

              <div
                className="
                  flex
                  min-w-0
                  items-center
                  gap-2
                "
              >

                <div
                  className="
                    flex
                    h-7
                    w-7
                    shrink-0
                    items-center
                    justify-center
                    rounded-lg
                    bg-[var(--brand-primary-soft)]
                  "
                >
                  <FileText
                    className="
                      h-4
                      w-4
                      text-[var(--brand-primary)]
                    "
                  />
                </div>

                <span
                  className="
                    max-w-[220px]
                    truncate
                    text-sm
                    text-[var(--fg)]
                  "
                  title={file.name}
                >
                  {file.name}
                </span>

              </div>


              {/* REMOVE */}

              <button
                type="button"
                aria-label={`Hapus ${file.name}`}
                title="Hapus dokumen"
                disabled={disabled}
                onClick={() =>
                  removeFile(index)
                }
                className="
                  flex
                  h-7
                  w-7
                  shrink-0
                  items-center
                  justify-center
                  rounded-lg
                  text-[var(--text-soft)]
                  transition-all
                  hover:bg-[var(--danger)]
                  hover:text-white
                  disabled:pointer-events-none
                  disabled:opacity-40
                "
              >
                <X
                  className="
                    h-4
                    w-4
                  "
                />
              </button>

            </div>
          ),
        )}

      </div>


      {/* =================================================
          HIDDEN INPUT
      ================================================= */}

      <input
        ref={inputRef}
        type="file"
        multiple={multiple}
        accept={accept}
        disabled={disabled}
        className="hidden"
        onChange={(event) => {
          handleSelect(
            event.target.files,
          );

          // Allow selecting the same file again.
          event.currentTarget.value =
            "";
        }}
      />


      {/* =================================================
          FOOTER / HELPER
      ================================================= */}

      {helperText && (
        <div
          className="
            flex
            items-center
            justify-between
            gap-3
          "
        >

          <p
            className="
              text-xs
              text-[var(--text-soft)]
            "
          >
            {helperText}
          </p>

          {totalFiles > 0 && (
            <span
              className="
                shrink-0
                rounded-full
                bg-[var(--brand-primary-soft)]
                px-2.5
                py-1
                text-[10px]
                font-semibold
                text-[var(--brand-primary)]
              "
            >
              {totalFiles} dokumen
            </span>
          )}

        </div>
      )}

    </div>
  );
}