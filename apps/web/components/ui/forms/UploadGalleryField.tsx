//====================================================
// apps\web\components\ui\forms\UploadGalleryField.tsx
//====================================================

"use client";

import {
  X,
  ImagePlus,
  PlayCircle,
  FileVideo,
} from "lucide-react";
import {
  useEffect,
  useState,
} from "react";

interface UploadGalleryFieldProps {
  label: string;

  files?: File[];
  onChange?: (
    files: File[],
  ) => void;

  existingUrls?: string[];
  onRemoveExisting?: (
    urls: string[],
  ) => void;

  maxPreview?: number;
  maxFiles?: number;
  imageOnly?: boolean;
  disabled?: boolean;
}

interface PreviewItem {
  url: string;
  type: "existing" | "new";
  isVideo: boolean;
}

export default function UploadGalleryField({
  label,
  files = [],
  onChange,
  existingUrls = [],
  onRemoveExisting,
  maxPreview = 4,
  maxFiles = 8,
  imageOnly = false,
  disabled = false,
}: UploadGalleryFieldProps) {

  // =====================================================
  // STATE
  // =====================================================

  const [
    previewUrls,
    setPreviewUrls,
  ] = useState<
    {
      url: string;
      isVideo: boolean;
    }[]
  >([]);

  // =====================================================
  // CREATE OBJECT URL
  // =====================================================

  useEffect(() => {
    const mapped =
      files.map((file) => ({
        url:
          URL.createObjectURL(file),

        isVideo:
          file.type.startsWith(
            "video/",
          ),
      }));

    setPreviewUrls(mapped);

    return () => {
      mapped.forEach(
        (item) => {
          URL.revokeObjectURL(
            item.url,
          );
        },
      );
    };
  }, [files]);

  // =====================================================
  // TOTAL COUNT
  // =====================================================

  const totalCount =
    existingUrls.length +
    files.length;

  // =====================================================
  // ADD FILES
  // =====================================================

  const handleAdd = (
    newFiles: FileList | null,
  ) => {
    if (!newFiles) {
      return;
    }

    const incoming =
      Array.from(newFiles);

    const filtered =
      incoming.filter(
        (file) =>
          file.type.startsWith("image/") ||
          (!imageOnly && file.type.startsWith("video/")),
      );

    const allowed =
      Math.max(
        0,
        maxFiles -
          existingUrls.length -
          files.length,
      );

    if (allowed <= 0) {
      return;
    }

    const merged = [
      ...files,
      ...filtered.slice(
        0,
        allowed,
      ),
    ];

    onChange?.(merged);
  };

  // =====================================================
  // REMOVE NEW FILE
  // =====================================================

  const handleRemoveFile = (
    index: number,
  ) => {
    const next =
      files.filter(
        (_, i) =>
          i !== index,
      );

    onChange?.(next);
  };

  // =====================================================
  // REMOVE EXISTING
  // =====================================================

  const handleRemoveExisting = (
    index: number,
  ) => {
    if (
      !onRemoveExisting
    ) {
      return;
    }

    const next =
      existingUrls.filter(
        (_, i) =>
          i !== index,
      );

    onRemoveExisting(next);
  };

  // =====================================================
  // MERGED PREVIEW
  // =====================================================

  const mergedPreview:
    PreviewItem[] = [
      ...existingUrls.map(
        (url) => ({
          url,
          type: "existing" as const,
          isVideo:
            /\.(mp4|mov|avi|webm|mkv)$/i.test(
              url,
            ),
        }),
      ),

      ...previewUrls.map(
        (item) => ({
          url: item.url,
          type: "new" as const,
          isVideo: item.isVideo,
        }),
      ),
    ];

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="w-full space-y-3">

      {/* =================================================
          LABEL
      ================================================= */}

      <div className="flex items-center justify-between gap-3">

        <p
          className="
            text-sm
            font-semibold
            text-[var(--fg)]
          "
        >
          {label}
        </p>

        <span
          className="
            text-[10px]
            font-medium
            text-[var(--text-soft)]
          "
        >
          {totalCount}/{maxFiles}
        </span>

      </div>


      {/* =================================================
          GALLERY
      ================================================= */}

      <div
        className="
          grid
          grid-cols-2
          gap-3
          sm:grid-cols-4
        "
      >

        {/* =================================================
            PREVIEW ITEMS
        ================================================= */}

        {mergedPreview
          .slice(
            0,
            maxPreview,
          )
          .map(
            (
              item,
              index,
            ) => (

              <div
                key={`${item.type}-${item.url}-${index}`}
                className="
                  group
                  relative
                  aspect-[3/2]
                  overflow-hidden
                  rounded-2xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  shadow-sm
                  transition-all
                  duration-200
                  hover:border-[var(--brand-primary)]
                  hover:shadow-md
                "
              >

                {/* =========================================
                    MEDIA
                ========================================= */}

                {item.isVideo ? (

                  <div
                    className="
                      relative
                      flex
                      h-full
                      w-full
                      items-center
                      justify-center
                      overflow-hidden
                      bg-black
                    "
                  >

                    <video
                      src={item.url}
                      muted
                      playsInline
                      preload="metadata"
                      className="
                        h-full
                        w-full
                        object-cover
                      "
                    />

                    <div
                      className="
                        absolute
                        inset-0
                        flex
                        items-center
                        justify-center
                        bg-black/20
                      "
                    >
                      <div
                        className="
                          flex
                          h-10
                          w-10
                          items-center
                          justify-center
                          rounded-full
                          bg-black/50
                          text-white
                          backdrop-blur-sm
                        "
                      >
                        <PlayCircle
                          className="
                            h-6
                            w-6
                          "
                        />
                      </div>
                    </div>

                  </div>

                ) : (

                  <img
                    src={item.url}
                    alt=""
                    className="
                      h-full
                      w-full
                      object-cover
                      transition-transform
                      duration-300
                      group-hover:scale-105
                    "
                  />

                )}


                {/* =========================================
                    OVERLAY
                ========================================= */}

                <div
                  className="
                    pointer-events-none
                    absolute
                    inset-0
                    bg-gradient-to-t
                    from-black/35
                    via-transparent
                    to-transparent
                    opacity-0
                    transition-opacity
                    group-hover:opacity-100
                  "
                />


                {/* =========================================
                    REMOVE
                ========================================= */}

                {!disabled && (
                  <button
                    type="button"
                    aria-label="Hapus file"
                    onClick={() => {

                      if (
                        item.type ===
                        "existing"
                      ) {
                        handleRemoveExisting(
                          index,
                        );

                        return;
                      }

                      handleRemoveFile(
                        index -
                          existingUrls.length,
                      );
                    }}
                    className="
                      absolute
                      right-2
                      top-2
                      z-10
                      flex
                      h-7
                      w-7
                      items-center
                      justify-center
                      rounded-full
                      border
                      border-white/20
                      bg-black/60
                      text-white
                      opacity-0
                      shadow-lg
                      backdrop-blur-md
                      transition-all
                      duration-200
                      hover:bg-[var(--danger)]
                      group-hover:opacity-100
                      focus:opacity-100
                      focus:outline-none
                      focus:ring-2
                      focus:ring-[var(--brand-primary)]
                    "
                  >
                    <X
                      className="
                        h-3.5
                        w-3.5
                      "
                    />
                  </button>
                )}

              </div>

            ),
          )}


        {/* =================================================
            ADD BUTTON
        ================================================= */}

        {!disabled &&
          totalCount <
            maxFiles && (

<label
  className="
    group
    flex
    aspect-[3/2]
    cursor-pointer
    items-center
    justify-center
    rounded-2xl
    border
    border-dashed
    border-[var(--border-soft)]
    bg-[var(--surface-soft)]
    text-[var(--text-soft)]
    transition-all
    duration-200
    hover:border-[var(--brand-primary)]
    hover:bg-[var(--brand-primary-soft)]
    hover:text-[var(--brand-primary)]
  "
>

              <div
                className="
                  flex
                  flex-col
                  items-center
                  justify-center
                  gap-2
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
                    border
                    border-[var(--border-soft)]
                    bg-[var(--surface)]
                    transition-all
                    group-hover:border-[var(--brand-primary)]
                    group-hover:bg-[var(--brand-primary-soft)]
                  "
                >
                  <ImagePlus
                    className="
                      h-5
                      w-5
                    "
                  />
                </div>

                <div
                  className="
                    flex
                    items-center
                    gap-1
                    text-[10px]
                    font-medium
                  "
                >
                  <span>
                    Tambah
                  </span>

                  <FileVideo
                    className="
                      h-3
                      w-3
                    "
                  />
                </div>

              </div>

              <input
                type="file"
                accept={imageOnly ? "image/*" : "image/*,video/*"}
                multiple
                disabled={disabled}
                className="hidden"
                onChange={(
                  event,
                ) => {
                  handleAdd(
                    event.target.files,
                  );

                  event.currentTarget.value =
                    "";
                }}
              />

            </label>
          )}

      </div>


      {/* =================================================
          MORE FILES
      ================================================= */}

      {totalCount >
        maxPreview && (

        <div
          className="
            flex
            items-center
            justify-between
            rounded-xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            px-3
            py-2
          "
        >
          <span
            className="
              text-xs
              text-[var(--text-soft)]
            "
          >
            +{totalCount - maxPreview}{" "}
            file lainnya
          </span>

          <span
            className="
              text-[10px]
              font-medium
              text-[var(--brand-primary)]
            "
          >
            {totalCount} file
          </span>
        </div>
      )}


      {/* =================================================
          HELPER
      ================================================= */}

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
            text-[11px]
            leading-5
            text-[var(--text-soft)]
          "
        >
          Support: JPG, PNG, WEBP,
          MP4, MOV, WEBM
        </p>

        <p
          className="
            shrink-0
            text-[10px]
            text-[var(--text-muted)]
          "
        >
          Maks. {maxFiles} file
        </p>

      </div>

    </div>
  );
}
