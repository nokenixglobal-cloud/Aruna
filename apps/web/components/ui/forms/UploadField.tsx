//=============================================
// apps\web\components\ui\forms\UploadField.tsx
//=============================================

"use client";

import {
  Upload,
  File as FileIcon,
  ImagePlus,
  X,
} from "lucide-react";

import {
  useEffect,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";

import clsx from "clsx";

//======================================================
// TYPES
//======================================================

interface UploadFieldProps {
  label?: string;

  // ---------------------------------------------------
  // TAMBAHAN
  // ---------------------------------------------------

  description?: string;
  file?: File | null;

  // ---------------------------------------------------
  // API BARU
  // ---------------------------------------------------

  multiple?: boolean;

  layout?: "grid" | "banner";

  compact?: boolean;

  compactFallback?: ReactNode;

  maxSizeKB?: number;

  disabled?: boolean;

  previewUrls?: string[];

  onChange?:
    | ((files: File[]) => void)
    | ((url: string) => void)
    | ((file: File | null) => void);

  // ---------------------------------------------------
  // API LAMA
  // ---------------------------------------------------

  value?: string;

  uploadPath?: string;

  fieldName?: string;

  onUploaded?: (
    url: string,
  ) => void;

  // ---------------------------------------------------
  // VALIDATION
  // ---------------------------------------------------

  accept?: string;

  maxSizeMB?: number;
}

//======================================================
// COMPONENT
//======================================================

export default function UploadField({
  label = "",

  description,

  file,

  multiple = false,

  layout = "grid",

  compact = false,

  compactFallback,

  disabled = false,

  previewUrls = [],

  value,

  uploadPath,

  fieldName,

  onUploaded,

  onChange,

  accept = "*/*",

  maxSizeMB = 5,
  maxSizeKB,
}: UploadFieldProps) {

  //====================================================
  // REFS
  //====================================================

  const inputRef =
    useRef<HTMLInputElement>(null);

  //====================================================
  // STATE
  //====================================================

  const [
    dragOver,
    setDragOver,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState<string | null>(null);

  const [
    files,
    setFiles,
  ] = useState<File[]>([]);

  const [failedCompactPreview, setFailedCompactPreview] =
    useState<string | null>(null);

  //====================================================
  // LOCAL FILE PREVIEW URLS
  //
  // Digunakan untuk file baru yang dipilih user.
  // Tidak dibuat langsung di render supaya tidak
  // menyebabkan object URL bocor.
  //====================================================

  const [
    localPreviewUrls,
    setLocalPreviewUrls,
  ] = useState<
    Array<string | null>
  >([]);

  //====================================================
  // CREATE / CLEANUP LOCAL PREVIEWS
  //====================================================

  useEffect(() => {

    const urls =
      files.map(
        (selectedFile) => {

          if (
            selectedFile.type.startsWith(
              "image/",
            )
          ) {
            return URL.createObjectURL(
              selectedFile,
            );
          }

          return null;
        },
      );

    setLocalPreviewUrls(
      urls,
    );

    return () => {

      urls.forEach(
        (url) => {

          if (url) {
            URL.revokeObjectURL(
              url,
            );
          }

        },
      );

    };

  }, [files]);

  //====================================================
  // FILE PROP PREVIEW
  //====================================================

  const [
    filePreview,
    setFilePreview,
  ] = useState<
    string | null
  >(null);

  useEffect(() => {

    if (
      !file ||
      !file.type.startsWith(
        "image/",
      )
    ) {
      setFilePreview(null);
      return;
    }

    const url =
      URL.createObjectURL(
        file,
      );

    setFilePreview(
      url,
    );

    return () => {
      URL.revokeObjectURL(
        url,
      );
    };

  }, [file]);

  //====================================================
  // EXISTING PREVIEWS
  //
  // Prioritas:
  //
  // 1. previewUrls
  // 2. file
  // 3. value
  //
  // Tetapi jika ada file baru yang dipilih,
  // preview file baru ditampilkan melalui FILE LIST.
  //====================================================

  const existingPreviews =
    previewUrls.length > 0
      ? previewUrls
      : filePreview
        ? [filePreview]
        : value
          ? [value]
          : [];

  //====================================================
  // LEGACY MODE
  //====================================================

  const isLegacyMode =
    Boolean(
      uploadPath &&
      fieldName,
    );

  //====================================================
  // VALIDATE FILE
  //====================================================

  const maxSizeBytes = maxSizeKB !== undefined
    ? maxSizeKB * 1024
    : maxSizeMB * 1024 * 1024;
  const maxSizeLabel = maxSizeKB !== undefined
    ? `${maxSizeKB} KB`
    : `${maxSizeMB} MB`;

  const validateFile = (
    selectedFile: File,
  ) => {

    if (accept && accept !== "*/*") {
      const fileType = selectedFile.type.toLowerCase();
      const extension = `.${selectedFile.name.split(".").pop()?.toLowerCase() ?? ""}`;
      const accepted = accept.split(",").map((value) => value.trim().toLowerCase()).filter(Boolean);
      const matchesAccept = accepted.some((pattern) => {
        if (pattern.startsWith(".")) return extension === pattern;
        if (pattern.endsWith("/*")) return fileType.startsWith(pattern.slice(0, -1));
        return fileType === pattern;
      });
      if (!matchesAccept) {
        setError("Format file tidak didukung.");
        return false;
      }
    }

    if (
      selectedFile.size > maxSizeBytes
    ) {

      setError(
        `Ukuran maksimal ${maxSizeLabel}`,
      );

      return false;
    }

    return true;
  };

  //====================================================
  // ADD FILES
  //====================================================

  const addFiles = (
    incoming: FileList | File[],
  ) => {

    const next: File[] = [];

    Array.from(
      incoming,
    ).forEach(
      (selectedFile) => {

        if (
          validateFile(
            selectedFile,
          )
        ) {
          next.push(
            selectedFile,
          );
        }

      },
    );

    if (
      next.length === 0
    ) {
      return;
    }

    //==================================================
    // MULTIPLE
    //
    // multiple=false:
    // file baru menggantikan file sebelumnya.
    //
    // multiple=true:
    // file baru ditambahkan.
    //==================================================

    const finalFiles =
      multiple
        ? [
            ...files,
            ...next,
          ]
        : [
            next[0],
          ];

    setFiles(
      finalFiles,
    );

    setError(null);

    //==================================================
    // NEW API
    //==================================================

    if (!isLegacyMode) {

      (
        onChange as
          | ((
              files: File[],
            ) => void)
          | undefined
      )?.(
        finalFiles,
      );

      return;
    }

    //==================================================
    // LEGACY API
    //==================================================

    const formData =
      new FormData();

    formData.append(
      fieldName!,
      finalFiles[0],
    );

    fetch(
      uploadPath!,
      {
        method: "POST",
        body: formData,
        credentials:
          "include",
      },
    )
      .then(
        async (
          response,
        ) => {

          if (
            !response.ok
          ) {
            throw new Error(
              "Upload gagal.",
            );
          }

          return response.json();
        },
      )
      .then(
        (response) => {

          const url =
            response?.url ||
            response?.avatar_url ||
            response?.data?.url ||
            response?.data?.avatar_url ||
            "";

          if (!url) {
            throw new Error("Server tidak mengembalikan URL file.");
          }

          (
            onChange as
              | ((
                  url: string,
                ) => void)
              | undefined
          )?.(
            url,
          );

          onUploaded?.(
            url,
          );
        },
      )
      .catch(
        (cause) => {
          setError(
            cause instanceof Error
              ? cause.message
              : "Gagal mengupload file.",
          );
        },
      );
  };

  //====================================================
  // REMOVE FILE
  //====================================================

  const removeFile = (
    index: number,
  ) => {

    const next =
      files.filter(
        (_, fileIndex) =>
          fileIndex !== index,
      );

    setFiles(
      next,
    );

    setError(null);

    //==================================================
    // NEW API
    //==================================================

    if (!isLegacyMode) {

      (
        onChange as
          | ((
              files: File[],
            ) => void)
          | undefined
      )?.(
        next,
      );
    }

    //==================================================
    // LEGACY API
    //==================================================

    if (
      next.length === 0
    ) {

      (
        onChange as
          | ((
              url: string,
            ) => void)
          | undefined
      )?.(
        "",
      );

      onUploaded?.(
        "",
      );
    }
  };

  //====================================================
  // FORMAT SIZE
  //====================================================

  const formatSize = (
    size: number,
  ) => {

    if (
      size < 1024
    ) {
      return `${size} B`;
    }

    if (
      size <
      1024 * 1024
    ) {
      return `${(
        size / 1024
      ).toFixed(1)} KB`;
    }

    return `${(
      size /
      1024 /
      1024
    ).toFixed(1)} MB`;
  };

  //====================================================
  // RENDER
  //====================================================

  if (compact && !multiple) {
    const selectedFile = files[0] ?? file ?? null;
    const preview = localPreviewUrls[0] ?? existingPreviews[0] ?? null;
    const showPreview = Boolean(
      preview && failedCompactPreview !== preview,
    );

    return (
      <div className="flex min-w-0 items-center gap-1.5" title={error || selectedFile?.name || label}>
        <button
          type="button"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
          onDragOver={(event) => { event.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragOver(false);
            addFiles(event.dataTransfer.files);
          }}
          className={clsx(
            "flex h-10 min-w-0 flex-1 items-center gap-2 overflow-hidden rounded-xl border border-dashed px-2.5 text-left text-xs font-semibold transition",
            "border-[var(--border-soft)] bg-[var(--surface-soft)]/55 text-[var(--text-soft)] hover:border-[var(--brand-primary)]/50 hover:text-[var(--brand-primary)]",
            dragOver && "border-[var(--brand-primary)] bg-[var(--brand-primary-soft)]",
            error && "border-red-500/70 text-red-600",
            disabled && "cursor-not-allowed opacity-50",
          )}
          aria-label={selectedFile ? `Ganti ${label || "file"}` : label || "Pilih file"}
        >
          {showPreview
            ? <img src={preview ?? undefined} alt="" className="h-7 w-8 shrink-0 rounded-md object-cover" onError={() => setFailedCompactPreview(preview)} />
            : compactFallback ?? <ImagePlus size={16} className="shrink-0 text-[var(--brand-primary)]" />}
          <span className="truncate">{selectedFile?.name || label || "Pilih foto"}</span>
        </button>
        {selectedFile && <button
          type="button"
          disabled={disabled}
          onClick={() => removeFile(0)}
          aria-label="Hapus foto"
          title="Hapus foto"
          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[var(--text-soft)] transition hover:bg-red-500/10 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
        ><X size={15} /></button>}
        {error && <span className="sr-only" role="alert">{error}</span>}
        <input
          ref={inputRef}
          type="file"
          hidden
          multiple={multiple}
          accept={accept}
          disabled={disabled}
          onChange={(event) => {
            if (event.target.files) addFiles(event.target.files);
            event.currentTarget.value = "";
          }}
        />
      </div>
    );
  }

  if (compact) {
    return (
      <div className="min-w-0 space-y-2" title={error || label}>
        <button
          type="button"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
          onDragOver={(event) => { event.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragOver(false);
            addFiles(event.dataTransfer.files);
          }}
          className={clsx(
            "flex h-10 w-full min-w-0 items-center gap-2 overflow-hidden rounded-xl border border-dashed px-3 text-left text-xs font-semibold transition",
            "border-[var(--border-soft)] bg-[var(--surface-soft)]/55 text-[var(--text-soft)] hover:border-[var(--brand-primary)]/50 hover:text-[var(--brand-primary)]",
            dragOver && "border-[var(--brand-primary)] bg-[var(--brand-primary-soft)]",
            error && "border-red-500/70 text-red-600",
            disabled && "cursor-not-allowed opacity-50",
          )}
          aria-label={label || "Pilih file"}
        >
          <ImagePlus size={16} className="shrink-0 text-[var(--brand-primary)]" />
          <span className="truncate">{label || "Pilih file"}</span>
          {multiple && files.length > 0 && <span className="ml-auto shrink-0 rounded-full bg-[var(--brand-primary-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--brand-primary)]">{files.length} file dipilih</span>}
        </button>
        {files.length > 0 && <div className="flex flex-wrap gap-1.5">
          {files.map((selectedFile, index) => (
            <span key={`${selectedFile.name}-${selectedFile.lastModified}-${index}`} className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-[var(--border-soft)] bg-[var(--card)] px-2 py-1 text-[11px] text-[var(--fg)]" title={`${selectedFile.name} · ${formatSize(selectedFile.size)}`}>
              <FileIcon size={13} className="shrink-0 text-[var(--brand-primary)]" />
              <span className="max-w-[180px] truncate">{selectedFile.name}</span>
              <button type="button" disabled={disabled} onClick={() => removeFile(index)} aria-label={`Hapus ${selectedFile.name}`} title="Hapus file" className="grid h-5 w-5 shrink-0 place-items-center rounded text-[var(--text-soft)] hover:bg-red-500/10 hover:text-red-600 disabled:opacity-50"><X size={13} /></button>
            </span>
          ))}
        </div>}
        {error && <span className="sr-only" role="alert">{error}</span>}
        <input
          ref={inputRef}
          type="file"
          hidden
          multiple={multiple}
          accept={accept}
          disabled={disabled}
          onChange={(event) => {
            if (event.target.files) addFiles(event.target.files);
            event.currentTarget.value = "";
          }}
        />
      </div>
    );
  }

  return (

    <div
      className="
        w-full
        space-y-2
      "
    >

      {/*================================================
          LABEL
      =================================================*/}

      {label && (

        <p
          className="
            text-sm
            font-medium
            text-[var(--fg)]
          "
        >
          {label}
        </p>

      )}

      {/*================================================
          DESCRIPTION
      =================================================*/}

      {description && (

        <p
          className="
            text-xs
            leading-5
            text-[var(--text-soft)]
          "
        >
          {description}
        </p>

      )}

      {/*================================================
          DROP ZONE
      =================================================*/}

      <div
        onClick={() =>
          inputRef.current?.click()
        }

        onDragOver={(event) => {

          event.preventDefault();

          setDragOver(
            true,
          );
        }}

        onDragLeave={() =>
          setDragOver(
            false,
          )
        }

        onDrop={(event) => {

          event.preventDefault();

          setDragOver(
            false,
          );

          addFiles(
            event.dataTransfer.files,
          );
        }}

        className={clsx(
          `
            relative
            w-full
            cursor-pointer
            overflow-hidden
            rounded-2xl
            border
            p-4
            backdrop-blur-xl
            transition-all
            duration-200
          `,

          `
            bg-[var(--surface)]
            border-[var(--border-soft)]
          `,

          `
            hover:border-[var(--brand-primary-hover)]
            hover:bg-[var(--surface-soft)]
          `,

          dragOver
            ? `
              border-[var(--brand-primary)]
              bg-[var(--brand-primary-soft)]
              ring-2
              ring-[var(--brand-primary-soft)]
            `
            : "",
        )}
      >

        {/*================================================
            TOP ACCENT
        =================================================*/}

        <div
          className="
            pointer-events-none
            absolute
            inset-x-0
            top-0
            h-px
            bg-gradient-to-r
            from-transparent
            via-[var(--brand-primary)]
            to-transparent
            opacity-30
          "
        />

        {/*================================================
            EMPTY STATE
        =================================================*/}

        {files.length === 0 &&
          existingPreviews.length === 0 && (

            <div
              className="
                flex
                flex-col
                items-center
                justify-center
                gap-2
                py-10
                text-center
              "
            >

              <div
                className="
                  flex
                  h-14
                  w-14
                  items-center
                  justify-center
                  rounded-2xl
                  border
                  border-[var(--brand-primary-soft)]
                  bg-[var(--brand-primary-soft)]
                  text-[var(--brand-primary)]
                  transition-transform
                  duration-200
                "
              >

                <Upload
                  size={25}
                />

              </div>

              <p
                className="
                  mt-2
                  text-sm
                  font-semibold
                  text-[var(--fg)]
                "
              >
                Klik atau drag file ke sini
              </p>

              <p
                className="
                  text-xs
                  text-[var(--text-soft)]
                "
              >
                Maks {maxSizeLabel}
                {" • "}
                {accept}
              </p>

            </div>

          )}

        {/*================================================
            NEW FILE LIST
        =================================================*/}

        {files.length > 0 && (

          <div
            className={clsx(
              "flex gap-3",

              layout === "grid"
                ? "flex-wrap"
                : "w-full",
            )}
          >

            {files.map(
              (
                selectedFile,
                index,
              ) => {

                const preview =
                  localPreviewUrls[index];

                const isImage =
                  selectedFile.type.startsWith(
                    "image/",
                  );

                return (

                  <div
                    key={`${selectedFile.name}-${selectedFile.lastModified}-${index}`}
                    className={clsx(
                      `
                        relative
                        overflow-hidden
                        rounded-2xl
                        border
                        border-[var(--border-soft)]
                        bg-[var(--surface-soft)]
                      `,

                      layout === "grid"
                        ? "w-32"
                        : "w-full",
                    )}
                  >

                    {/*==================================
                        IMAGE PREVIEW
                    ==================================*/}

                    {isImage &&
                      preview ? (

                      <div
                        className="
                          relative
                          h-32
                          w-full
                          overflow-hidden
                          bg-black/5
                        "
                      >

                        <img
                          src={preview}
                          className="
                            h-full
                            w-full
                            object-cover
                          "
                          alt={
                            selectedFile.name
                          }
                        />

                        {/* REMOVE */}

                        <button
                          type="button"
                          onClick={(event) => {

                            event.stopPropagation();

                            removeFile(
                              index,
                            );
                          }}
                          aria-label="Hapus file"
                          className="
                            absolute
                            right-2
                            top-2
                            flex
                            h-7
                            w-7
                            items-center
                            justify-center
                            rounded-full
                            bg-black/60
                            text-white
                            transition-colors
                            hover:bg-[var(--danger)]
                          "
                        >

                          <X
                            size={14}
                          />

                        </button>

                      </div>

                    ) : (

                      /*================================
                          NON IMAGE FILE
                      =================================*/

                      <div
                        className="
                          flex
                          min-h-32
                          items-center
                          justify-center
                          p-4
                        "
                      >

                        <div
                          className="
                            flex
                            flex-col
                            items-center
                            gap-2
                            text-center
                          "
                        >

                          <div
                            className="
                              flex
                              h-10
                              w-10
                              items-center
                              justify-center
                              rounded-xl
                              bg-[var(--brand-primary-soft)]
                              text-[var(--brand-primary)]
                            "
                          >

                            <FileIcon
                              size={18}
                            />

                          </div>

                          <div
                            className="
                              max-w-full
                            "
                          >

                            <div
                              className="
                                max-w-full
                                truncate
                                text-xs
                                font-medium
                                text-[var(--fg)]
                              "
                            >
                              {
                                selectedFile.name
                              }
                            </div>

                            <div
                              className="
                                mt-1
                                text-[10px]
                                text-[var(--text-soft)]
                              "
                            >
                              {formatSize(
                                selectedFile.size,
                              )}
                            </div>

                          </div>

                        </div>

                        {/* REMOVE */}

                        <button
                          type="button"
                          onClick={(event) => {

                            event.stopPropagation();

                            removeFile(
                              index,
                            );
                          }}
                          aria-label="Hapus file"
                          className="
                            absolute
                            right-2
                            top-2
                            flex
                            h-7
                            w-7
                            items-center
                            justify-center
                            rounded-full
                            bg-black/10
                            text-[var(--text-soft)]
                            transition-colors
                            hover:bg-[var(--danger)]
                            hover:text-white
                          "
                        >

                          <X
                            size={14}
                          />

                        </button>

                      </div>

                    )}

                    {/*==================================
                        FILE INFO
                    ==================================*/}

                    {isImage &&
                      preview && (

                      <div
                        className="
                          border-t
                          border-[var(--border-soft)]
                          px-3
                          py-2
                        "
                      >

                        <div
                          className="
                            truncate
                            text-xs
                            font-medium
                            text-[var(--fg)]
                          "
                          title={
                            selectedFile.name
                          }
                        >
                          {
                            selectedFile.name
                          }
                        </div>

                        <div
                          className="
                            mt-0.5
                            text-[10px]
                            text-[var(--text-soft)]
                          "
                        >
                          {formatSize(
                            selectedFile.size,
                          )}
                        </div>

                      </div>

                    )}

                  </div>

                );

              },
            )}

          </div>

        )}

        {/*================================================
            EXISTING PREVIEW URL
        =================================================*/}

        {files.length === 0 &&
          existingPreviews.length > 0 && (

            <div
              className={clsx(
                "flex gap-3",

                layout === "grid"
                  ? "flex-wrap"
                  : "w-full",
              )}
            >

              {existingPreviews.map(
                (
                  src,
                  index,
                ) => (

                  <div
                    key={`${src}-${index}`}
                    className={clsx(
                      `
                        relative
                        overflow-hidden
                        rounded-2xl
                        border
                        border-[var(--border-soft)]
                        bg-[var(--surface-soft)]
                      `,

                      layout === "grid"
                        ? "h-32 w-32"
                        : "h-48 w-full",
                    )}
                  >

                    <img
                      src={src}
                      className="
                        h-full
                        w-full
                        object-cover
                      "
                      alt={`Preview ${index + 1}`}
                    />

                  </div>

                ),
              )}

            </div>

          )}

      </div>

      {/*================================================
          ERROR
      =================================================*/}

      {error && (

        <div
          className="
            rounded-xl
            border
            border-[var(--danger)]
            bg-[color-mix(in_srgb,var(--danger)_10%,transparent)]
            px-3
            py-2
          "
        >

          <p
            className="
              text-xs
              text-[var(--danger)]
            "
          >
            {error}
          </p>

        </div>

      )}

      {/*================================================
          HIDDEN INPUT
      =================================================*/}

      <input
        ref={inputRef}
        type="file"
        hidden
        multiple={multiple}
        accept={accept}

        onChange={(event) => {

          if (
            event.target.files
          ) {
            addFiles(
              event.target.files,
            );
          }

          event.currentTarget.value =
            "";
        }}
      />

    </div>
  );
}
