//==============================================================
// D:\aruna\apps\web\components\ui\forms\UploadDocumentField.tsx
// TITAN 2026 – FLEXIBLE DOCUMENT UPLOAD FIELD (ENTERPRISE READY)
//==============================================================

"use client";

import { useRef } from "react";
import { Upload, FileText, X } from "lucide-react";

interface UploadDocumentFieldProps {
  label?: string;
  value?: File[];
  onChange: (files: File[]) => void;

  accept?: string;
  multiple?: boolean;

  /* NEW : EXISTING FILE SUPPORT */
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
  accept = ".pdf,.doc,.docx,.xls,.xlsx,.jpg,.png",
  multiple = true,

  existingUrls = [],
  onRemoveExisting,

  layout = "vertical",
  compact = false,
  helperText = "Dokumen akan diupload saat klik Simpan",
  disabled = false,
  className = "",
}: UploadDocumentFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSelect = (files: FileList | null) => {
    if (!files) return;

    const selected = Array.from(files);

    if (!multiple) {
      onChange([selected[0]]);
      return;
    }

    onChange([...value, ...selected]);
  };

  const removeFile = (index: number) => {
    const copy = [...value];
    copy.splice(index, 1);
    onChange(copy);
  };

  const removeExisting = (index: number) => {
    if (!onRemoveExisting) return;

    const next = existingUrls.filter((_, i) => i !== index);
    onRemoveExisting(next);
  };

  const isHorizontal = layout === "horizontal";

  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
          {label}
        </label>
      )}

      <div
        className={`
          ${isHorizontal ? "flex items-center gap-3 flex-wrap" : "space-y-2"}
        `}
      >
        {/* UPLOAD BUTTON */}
        <div
          onClick={() => !disabled && inputRef.current?.click()}
          className={`
            flex items-center gap-2
            ${compact ? "h-10 px-4" : "px-4 py-3"}
            rounded-xl border border-dashed
            bg-white dark:bg-slate-900
            border-slate-300 dark:border-slate-700
            ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer hover:border-teal-500"}
            transition
          `}
        >
          <Upload className="w-4 h-4 text-teal-600" />
          <span className="text-sm text-gray-600 dark:text-slate-300">
            Klik untuk memilih dokumen
          </span>
        </div>

        {/* EXISTING FILES */}
        {existingUrls.map((url, idx) => {
          const name = url.split("/").pop();

          return (
            <div
              key={`existing-${idx}`}
              className={`
                flex items-center justify-between gap-3
                ${compact ? "h-10 px-3" : "px-3 py-2"}
                rounded-xl border
                bg-slate-50 dark:bg-slate-800
                min-w-[180px]
              `}
            >
              <div className="flex items-center gap-2 text-sm">
                <FileText className="w-4 h-4 text-slate-500" />
                <span className="truncate max-w-[220px]">
                  {name}
                </span>
              </div>

              <button
                type="button"
                onClick={() => removeExisting(idx)}
                className="text-slate-400 hover:text-red-500 transition"
                disabled={disabled}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}

        {/* NEW FILES */}
        {value.map((file, idx) => (
          <div
            key={`new-${idx}`}
            className={`
              flex items-center justify-between gap-3
              ${compact ? "h-10 px-3" : "px-3 py-2"}
              rounded-xl border
              bg-slate-50 dark:bg-slate-800
              min-w-[180px]
            `}
          >
            <div className="flex items-center gap-2 text-sm">
              <FileText className="w-4 h-4 text-slate-500" />
              <span className="truncate max-w-[220px]">
                {file.name}
              </span>
            </div>

            <button
              type="button"
              onClick={() => removeFile(idx)}
              className="text-slate-400 hover:text-red-500 transition"
              disabled={disabled}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <input
        ref={inputRef}
        type="file"
        multiple={multiple}
        accept={accept}
        className="hidden"
        disabled={disabled}
        onChange={(e) => {
          handleSelect(e.target.files);
          e.currentTarget.value = "";
        }}
      />

      {helperText && (
        <p className="text-xs text-gray-500">
          {helperText}
        </p>
      )}
    </div>
  );
}