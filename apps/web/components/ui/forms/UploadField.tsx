//=============================================
// apps\web\components\ui\forms\UploadField.tsx
//=============================================

"use client";

import { Upload, File as FileIcon, X } from "lucide-react";
import { useRef, useState } from "react";
import clsx from "clsx";

interface UploadFieldProps {
  label?: string;

  // ===== TAMBAHAN =====
  description?: string;
  file?: File | null;

  // ===== API BARU =====
  multiple?: boolean;
  layout?: "grid" | "banner";
  previewUrls?: string[];
  onChange?:
    | ((files: File[]) => void)
    | ((url: string) => void)
    | ((file: File | null) => void);

  // ===== API LAMA =====
  value?: string;
  uploadPath?: string;
  fieldName?: string;
  onUploaded?: (url: string) => void;

  accept?: string;
  maxSizeMB?: number;
}

export default function UploadField({
  label = "",
  description,
  file,
  multiple = false,
  layout = "grid",
  previewUrls = [],
  value,
  uploadPath,
  fieldName,
  onUploaded,
  onChange,
  accept = "*/*",
  maxSizeMB = 5,
}: UploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 🔥 INTERNAL FILE STATE (BARU)
  const [files, setFiles] = useState<File[]>([]);
  const previews =
    previewUrls.length > 0
      ? previewUrls
      : file
      ? [URL.createObjectURL(file)]
      : value
      ? [value]
      : [];
  const validateFile = (file: File) => {
    if (file.size > maxSizeMB * 1024 * 1024) {
      setError(`Ukuran maksimal ${maxSizeMB}MB`);
      return false;
    }
    return true;
  };
  const isLegacyMode = !!uploadPath && !!fieldName;
  const addFiles = (incoming: FileList | File[]) => {
    const next: File[] = [];

    Array.from(incoming).forEach((file) => {
      if (validateFile(file)) next.push(file);
    });

    if (next.length === 0) return;

    const finalFiles = multiple ? [...files, ...next] : [next[0]];

  setFiles(finalFiles);
  setError(null);

  // =========================
  // MODE BARU
  // =========================
  if (!isLegacyMode) {
    (onChange as ((files: File[]) => void) | undefined)?.(
      finalFiles
    );
    return;
  }

  // =========================
  // MODE LAMA
  // =========================
  const fd = new FormData();

  fd.append(fieldName!, finalFiles[0]);

  fetch(uploadPath!, {
    method: "POST",
    body: fd,
    credentials: "include",
  })
    .then((r) => r.json())
    .then((res) => {
      const url =
        res?.url ||
        res?.data?.url ||
        "";

      (onChange as ((url: string) => void) | undefined)?.(
        url
      );

      onUploaded?.(url);
    })
    .catch(console.error);
  };

  const removeFile = (index: number) => {
    const next = files.filter((_, i) => i !== index);

    setFiles(next);

    // ===== API BARU =====
    if (!isLegacyMode) {
      (onChange as ((files: File[]) => void) | undefined)?.(next);
    }

    // ===== API LAMA =====
    if (next.length === 0) {
      (onChange as ((url: string) => void) | undefined)?.("");
      onUploaded?.("");
    }
  };

  const formatSize = (size: number) => {
    if (size < 1024) return `${size} B`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
    return `${(size / 1024 / 1024).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
        {label}
      </p>

      {description && (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {description}
        </p>
      )}

      {/* DROP ZONE */}
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          addFiles(e.dataTransfer.files);
        }}
        className={clsx(
          "relative w-full cursor-pointer rounded-2xl border p-4 transition",
          "bg-white/70 dark:bg-white/5 backdrop-blur-xl",
          dragOver
            ? "border-emerald-400 ring-2 ring-emerald-400/30"
            : "border-slate-300 dark:border-white/10 hover:border-emerald-400/60"
        )}
      >
        {/* EMPTY STATE */}
        {files.length === 0 && previews.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-2 py-8 text-slate-400">
            <Upload size={28} />
            <p className="text-sm font-medium">
              Klik atau drag file ke sini
            </p>
            <p className="text-xs">
              Maks {maxSizeMB}MB • {accept}
            </p>
          </div>
        )}

        {/* FILE LIST (BARU) */}
        {files.length > 0 && (
          <div className="space-y-2">
            {files.map((file, i) => (
              <div
                key={i}
                className="flex items-center justify-between rounded-xl border px-4 py-2 text-sm
                           bg-white dark:bg-neutral-900 border-slate-200 dark:border-neutral-700"
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <FileIcon size={18} className="text-slate-500" />
                  <div className="truncate">
                    <div className="font-medium truncate">
                      {file.name}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {formatSize(file.size)}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFile(i);
                  }}
                  className="p-1 rounded-md hover:bg-rose-100 dark:hover:bg-rose-900/30"
                >
                  <X size={14} className="text-rose-500" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* PREVIEW URL (LEGACY SUPPORT) */}
        {files.length === 0 && previews.length > 0 && (
          <div className="flex flex-wrap gap-3">
            {previews.map((src, i) => (
              <div
                key={i}
                className="relative h-24 w-24 overflow-hidden rounded-xl border"
              >
                <img
                  src={src}
                  className="h-full w-full object-cover"
                  alt="preview"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {error && (
        <p className="text-xs text-rose-600">
          {error}
        </p>
      )}

      <input
        ref={inputRef}
        type="file"
        hidden
        multiple={multiple}
        accept={accept}
        onChange={(e) => {
          if (e.target.files) addFiles(e.target.files);
          e.currentTarget.value = "";
        }}
      />
    </div>
  );
}