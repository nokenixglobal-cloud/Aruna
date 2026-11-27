//==================================================================================
// apps\web\shared\unit-features\products\product-form\ProductDescriptionSection.tsx
//==================================================================================

"use client";

import {
  AlignLeft,
  FileText,
} from "lucide-react";

import IconWrapper from "@/components/ui/common/IconWrapper";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";

type ProductDescriptionSectionProps = {
  shortDescription: string;
  description: string;

  onShortDescriptionChange: (
    value: string
  ) => void;

  onDescriptionChange: (
    value: string
  ) => void;

  /**
   * Preview mode:
   * true  = hanya menampilkan data
   * false = mode form/edit
   */
  readOnly?: boolean;
};

export default function ProductDescriptionSection({
  shortDescription,
  description,
  onShortDescriptionChange,
  onDescriptionChange,
  readOnly = false,
}: ProductDescriptionSectionProps) {
  return (
    <div
      className="
        overflow-hidden
        rounded-3xl
        border
        border-[var(--border-soft)]
        bg-[var(--surface)]
        shadow-[0_8px_30px_rgba(15,23,42,0.035)]
        backdrop-blur-xl
      "
    >
      <div className="p-6 md:p-7">
        {/* =================================================
            HEADER
        ================================================= */}

        <div className="mb-7 flex items-start gap-4">
          <IconWrapper
            icon={FileText}
            variant="primary"
            size={20}
            className="shrink-0"
          />

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span
                className="
                  text-[10px]
                  font-bold
                  tracking-[0.12em]
                  text-[var(--brand-primary)]
                "
              >
                07
              </span>

              <h2
                className="
                  text-base
                  font-semibold
                  text-[var(--fg)]
                "
              >
                Deskripsi Produk
              </h2>
            </div>

            <p
              className="
                mt-1
                max-w-3xl
                text-xs
                leading-5
                text-[var(--text-soft)]
              "
            >
              Tambahkan informasi singkat dan deskripsi lengkap
              agar produk lebih mudah dipahami.
            </p>
          </div>
        </div>

        {/* =================================================
            CONTENT
        ================================================= */}

        {readOnly ? (
          <div className="space-y-5">
            {/* =================================================
                SHORT DESCRIPTION
            ================================================= */}

            <PreviewField
              label="Deskripsi Singkat"
              value={shortDescription}
              icon={<AlignLeft size={16} />}
            />

            {/* =================================================
                FULL DESCRIPTION
            ================================================= */}

            <PreviewField
              label="Deskripsi Lengkap"
              value={description}
              icon={<FileText size={16} />}
              multiline
            />
          </div>
        ) : (
          <div className="space-y-5">
            {/* =================================================
                SHORT DESCRIPTION
            ================================================= */}

            <TextInput
              label="Deskripsi Singkat"
              value={shortDescription}
              placeholder="Contoh: Produk berkualitas dengan harga terjangkau..."
              iconLeft={
                <AlignLeft size={18} />
              }
              onChange={
                onShortDescriptionChange
              }
              helperText="Gunakan deskripsi singkat untuk menjelaskan produk secara ringkas."
            />

            {/* =================================================
                FULL DESCRIPTION
            ================================================= */}

            <TextAreaInput
              label="Deskripsi Lengkap"
              value={description}
              placeholder="Tuliskan detail produk, spesifikasi, manfaat, atau informasi lainnya..."
              iconLeft={
                <FileText size={18} />
              }
              rows={2}
              onChange={
                onDescriptionChange
              }
              helperText={`Jelaskan informasi produk secara lebih detail. ${description.length} karakter`}
            />
          </div>
        )}
      </div>
    </div>
  );
}

/* ===================================================
   PREVIEW FIELD
=================================================== */

function PreviewField({
  label,
  value,
  icon,
  multiline = false,
}: {
  label: string;
  value?: unknown;
  icon?: React.ReactNode;
  multiline?: boolean;
}) {
  const displayValue =
    value === undefined ||
    value === null ||
    value === ""
      ? "-"
      : String(value);

  return (
    <div>
      <p
        className="
          mb-1.5
          text-[11px]
          font-medium
          text-[var(--text-soft)]
        "
      >
        {label}
      </p>

      <div
        className={`
          rounded-xl
          border
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          px-3.5
          py-3
          text-sm
          text-[var(--fg)]
          ${
            multiline
              ? "min-h-24 whitespace-pre-wrap leading-6"
              : "min-h-11"
          }
        `}
      >
        <div className="flex items-start gap-2">
          {icon && (
            <span className="mt-0.5 shrink-0 text-[var(--text-soft)]">
              {icon}
            </span>
          )}

          <span className="min-w-0">
            {displayValue}
          </span>
        </div>
      </div>
    </div>
  );
}