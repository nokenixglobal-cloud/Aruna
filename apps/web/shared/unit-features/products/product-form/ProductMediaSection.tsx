//============================================================================
// apps\web\shared\unit-features\products\product-form\ProductMediaSection.tsx
//============================================================================

"use client";

import {
  Images,
  Video,
  Trash2,
  Upload,
  PlayCircle,
  type LucideIcon,
} from "lucide-react";

import { useEffect, useState } from "react";

import IconWrapper from "@/components/ui/common/IconWrapper";
import UploadGalleryField from "@/components/ui/forms/UploadGalleryField";

type ProductMediaSectionProps = {
  gallery: File[];
  onGalleryChange: (files: File[]) => void;

  /**
   * Existing gallery dari product.
   * Hanya berisi URL gambar.
   */
  existingGallery?: string[];

  /**
   * Existing video_url dari product.
   */
  existingVideoUrl?: string | null;

  /**
   * Video baru yang dipilih untuk upload.
   */
  video?: File | null;

  onVideoChange?: (
    file: File | null
  ) => void;

  /**
   * Dipanggil ketika existing image dihapus.
   */
  onExistingGalleryRemove?: (
    imageUrl: string
  ) => void;

  /**
   * Dipanggil ketika existing video dihapus.
   */
  onExistingVideoRemove?: () => void;

  /**
   * Preview mode.
   *
   * true  = hanya menampilkan media.
   * false = mode upload/edit.
   */
  readOnly?: boolean;
  apiBaseUrl?: string;
};


// ===================================================
// RESOLVE MEDIA URL
// ===================================================

function resolveMediaUrl(
  url: string | null | undefined,
  apiBaseUrl?: string,
): string | undefined {
  if (!url) {
    return undefined;
  }

  // URL absolut
  if (
    url.startsWith("http://") ||
    url.startsWith("https://") ||
    url.startsWith("blob:")
  ) {
    return url;
  }

  if (!apiBaseUrl) {
    return url;
  }

  // API_BASE_URL:
  // http://localhost:4000/api
  //
  // Static uploads:
  // http://localhost:4000/uploads
  //
  // Jadi /api harus dilepas.

  const baseUrl = apiBaseUrl
    .replace(/\/+$/, "")
    .replace(/\/api$/, "");

  const resolvedUrl =
    `${baseUrl}/${url.replace(/^\/+/, "")}`;

  console.log(
    "[ProductMedia] RESOLVED:",
    resolvedUrl,
  );

  return resolvedUrl;
}

export default function ProductMediaSection({
  gallery,
  onGalleryChange,
  existingGallery = [],
  existingVideoUrl,
  video = null,
  onVideoChange,
  onExistingGalleryRemove,
  onExistingVideoRemove,
  readOnly = false,
  apiBaseUrl,
}: ProductMediaSectionProps) {
  const hasExistingGallery =
    existingGallery.length > 0;

  const hasNewGallery =
    gallery.length > 0;

  const hasExistingVideo =
    Boolean(existingVideoUrl);

  const hasNewVideo =
    Boolean(video);

  const hasMedia =
    hasExistingGallery ||
    hasNewGallery ||
    hasExistingVideo ||
    hasNewVideo;

  /**
   * UploadGalleryField memang mendukung image + video,
   * tetapi gallery DB hanya menyimpan kumpulan gambar.
   *
   * Karena DB mempunyai video_url terpisah,
   * video dari gallery dipisahkan ke field video.
   */
  const handleGalleryChange = (
    files: File[],
  ) => {
    const imageFiles = files.filter(
      (file) =>
        file.type.startsWith("image/"),
    );

    const videoFiles = files.filter(
      (file) =>
        file.type.startsWith("video/"),
    );

    onGalleryChange(imageFiles);

    /**
     * Gallery hanya boleh memiliki foto.
     * Video pertama diarahkan ke video_url.
     */
    if (videoFiles.length > 0) {
      onVideoChange?.(
        videoFiles[0],
      );
    }
  };

  return (
    <Section
      eyebrow="06"
      icon={Images}
      title="Media Produk"
      description="Tambahkan foto dan video produk untuk memberikan informasi visual yang lebih lengkap kepada pelanggan."
    >
      <div className="space-y-6">
        {readOnly ? (
          <PreviewMedia
            gallery={existingGallery}
            videoUrl={existingVideoUrl}
            apiBaseUrl={apiBaseUrl}
          />
        ) : (
          <>
            {/* =================================================
                GALLERY
            ================================================= */}

            <div
              className="
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                p-4
                sm:p-5
              "
            >
            <UploadGalleryField
              label="Foto Produk"
              files={gallery}
              existingUrls={existingGallery
                .map((url) =>
                  resolveMediaUrl(
                    url,
                    apiBaseUrl,
                  ),
                )
                .filter(
                  (url): url is string =>
                    Boolean(url),
                )}
              onChange={
                handleGalleryChange
              }
              onRemoveExisting={(urls) => {
                const removed =
                  existingGallery.find(
                    (originalUrl) => {
                      const resolvedUrl =
                        resolveMediaUrl(
                          originalUrl,
                          apiBaseUrl,
                        );

                      return (
                        resolvedUrl !== undefined &&
                        !urls.includes(
                          resolvedUrl,
                        )
                      );
                    },
                  );

                if (removed) {
                  onExistingGalleryRemove?.(
                    removed,
                  );
                }
              }}
              maxPreview={4}
              maxFiles={8}
            />
              <div
                className="
                  mt-4
                  flex
                  items-start
                  gap-3
                  rounded-xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface)]
                  px-3
                  py-3
                "
              >
                <IconWrapper
                  icon={Images}
                  variant="primary"
                  size={14}
                  className="h-8 w-8 rounded-lg"
                />

                <div>
                  <p className="text-[11px] font-semibold text-[var(--fg)]">
                    Gallery Foto
                  </p>

                  <p className="mt-0.5 text-[10px] leading-4 text-[var(--text-soft)]">
                    Maksimal 8 foto. Foto akan
                    disimpan pada field{" "}
                    <strong>gallery</strong>.
                  </p>
                </div>
              </div>
            </div>

            {/* =================================================
                VIDEO
            ================================================= */}

            <div
              className="
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                p-4
                sm:p-5
              "
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <IconWrapper
                    icon={Video}
                    variant="primary"
                    size={16}
                    className="h-9 w-9 rounded-xl"
                  />

                  <div>
                    <p className="text-sm font-semibold text-[var(--fg)]">
                      Video Produk
                    </p>

                    <p className="mt-0.5 text-[10px] leading-4 text-[var(--text-soft)]">
                      Tambahkan satu video produk.
                    </p>
                  </div>
                </div>

                <span
                  className="
                    rounded-lg
                    border
                    border-[var(--border-soft)]
                    bg-[var(--surface)]
                    px-2.5
                    py-1.5
                    text-[10px]
                    font-medium
                    text-[var(--text-soft)]
                  "
                >
                  Opsional
                </span>
              </div>

              {/* EXISTING VIDEO */}

              {hasExistingVideo &&
                !hasNewVideo && (
                  <ExistingVideo
                    videoUrl={
                      existingVideoUrl!
                    }
                    onRemove={
                      onExistingVideoRemove
                    }
                  />
                )}

              {/* NEW VIDEO */}

              {hasNewVideo && (
                <NewVideo
                  file={video!}
                  onRemove={() =>
                    onVideoChange?.(
                      null,
                    )
                  }
                />
              )}

              {/* UPLOAD VIDEO */}

              {!hasNewVideo && (
                <label
                  className="
                    group
                    flex
                    cursor-pointer
                    items-center
                    gap-4
                    rounded-2xl
                    border
                    border-dashed
                    border-[var(--border-soft)]
                    bg-[var(--surface)]
                    p-4
                    transition-all
                    hover:border-[var(--brand-primary)]
                    hover:bg-[var(--brand-primary-soft)]
                  "
                >
                  <div
                    className="
                      flex
                      h-11
                      w-11
                      shrink-0
                      items-center
                      justify-center
                      rounded-xl
                      border
                      border-[var(--border-soft)]
                      bg-[var(--surface-soft)]
                      text-[var(--brand-primary)]
                      transition-colors
                      group-hover:border-[var(--brand-primary)]
                    "
                  >
                    <Upload size={18} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[var(--fg)]">
                      {hasExistingVideo
                        ? "Ganti video"
                        : "Upload video produk"}
                    </p>

                    <p className="mt-0.5 text-[10px] leading-4 text-[var(--text-soft)]">
                      MP4, MOV, atau WEBM
                    </p>
                  </div>

                  <input
                    type="file"
                    accept="video/mp4,video/mov,video/webm,video/*"
                    className="hidden"
                    onChange={(
                      event,
                    ) => {
                      const file =
                        event.currentTarget
                          .files?.[0] ||
                        null;

                      if (file) {
                        onVideoChange?.(
                          file,
                        );
                      }

                      event.currentTarget.value =
                        "";
                    }}
                  />
                </label>
              )}

              <div
                className="
                  mt-3
                  flex
                  items-center
                  gap-2
                  text-[10px]
                  text-[var(--text-soft)]
                "
              >
                <PlayCircle
                  size={13}
                  className="shrink-0"
                />

                <span>
                  Video akan disimpan pada field{" "}
                  <strong>video_url</strong>.
                </span>
              </div>
            </div>

            {/* =================================================
                EMPTY STATE
            ================================================= */}

            {!hasMedia && (
              <EmptyMedia />
            )}
          </>
        )}
      </div>
    </Section>
  );
}

/* ===================================================
   PREVIEW MEDIA
=================================================== */

function PreviewMedia({
  gallery,
  videoUrl,
  apiBaseUrl,
}: {
  gallery: string[];
  videoUrl?: string | null;
  apiBaseUrl?: string;
}) {
  const hasGallery =
    gallery.length > 0;

  const hasVideo =
    Boolean(videoUrl);

  if (!hasGallery && !hasVideo) {
    return (
      <EmptyMedia />
    );
  }

  return (
    <div className="space-y-6">
      {/* =================================================
          GALLERY
      ================================================= */}

      {hasGallery && (
        <div>
          <p className="mb-3 text-xs font-semibold text-[var(--fg)]">
            Gambar Produk
          </p>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {gallery.map(
              (image, index) => (
                <div
                  key={`${image}-${index}`}
                  className="
                    aspect-square
                    overflow-hidden
                    rounded-2xl
                    border
                    border-[var(--border-soft)]
                    bg-[var(--surface-soft)]
                  "
                >
                  <img
                    src={resolveMediaUrl(image, apiBaseUrl)}
                    alt={`Produk ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                </div>
              ),
            )}
          </div>
        </div>
      )}

      {/* =================================================
          VIDEO
      ================================================= */}

      {hasVideo && (
        <div>
          <p className="mb-3 text-xs font-semibold text-[var(--fg)]">
            Video Produk
          </p>

          <div
            className="
              max-w-2xl
              overflow-hidden
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-black
            "
          >
            <video
              src={resolveMediaUrl(
                videoUrl,
                apiBaseUrl,
              )}
              controls
              playsInline
              preload="metadata"
              className="
                aspect-video
                h-auto
                w-full
                object-contain
                bg-black
              "
            >
              Browser Anda tidak mendukung
              pemutaran video.
            </video>
          </div>
        </div>
      )}
    </div>
  );
}

/* ===================================================
   EXISTING VIDEO
=================================================== */

function ExistingVideo({
  videoUrl,
  onRemove,
}: {
  videoUrl: string;
  onRemove?: () => void;
}) {
  return (
    <div
      className="
        group
        relative
        overflow-hidden
        rounded-2xl
        border
        border-[var(--border-soft)]
        bg-black
      "
    >
      <video
        src={videoUrl}
        controls
        preload="metadata"
        className="
          aspect-video
          w-full
          object-contain
          bg-black
        "
      />

      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="
            absolute
            right-3
            top-3
            flex
            h-8
            w-8
            items-center
            justify-center
            rounded-xl
            bg-black/65
            text-white
            backdrop-blur-md
            transition-colors
            hover:bg-red-500
          "
          aria-label="Hapus video"
        >
          <Trash2 size={14} />
        </button>
      )}

      <div
        className="
          absolute
          bottom-3
          left-3
          flex
          items-center
          gap-1.5
          rounded-lg
          bg-black/60
          px-2.5
          py-1.5
          text-[9px]
          font-medium
          text-white
          backdrop-blur-md
        "
      >
        <PlayCircle size={12} />
        Video tersimpan
      </div>
    </div>
  );
}

/* ===================================================
   NEW VIDEO
=================================================== */

function NewVideo({
  file,
  onRemove,
}: {
  file: File;
  onRemove: () => void;
}) {
  const [
    previewUrl,
    setPreviewUrl,
  ] = useState<string | null>(null);

  useEffect(() => {
    const url =
      URL.createObjectURL(file);

    setPreviewUrl(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file]);

  return (
    <div
      className="
        relative
        overflow-hidden
        rounded-2xl
        border
        border-[var(--brand-primary-soft)]
        bg-black
      "
    >
      {previewUrl && (
        <video
          src={previewUrl}
          controls
          muted
          playsInline
          preload="metadata"
          className="
            aspect-video
            w-full
            object-contain
            bg-black
          "
        />
      )}

      <button
        type="button"
        onClick={onRemove}
        className="
          absolute
          right-3
          top-3
          flex
          h-8
          w-8
          items-center
          justify-center
          rounded-xl
          bg-black/65
          text-white
          backdrop-blur-md
          transition-colors
          hover:bg-red-500
        "
        aria-label="Hapus video baru"
      >
        <Trash2 size={14} />
      </button>

      <div
        className="
          absolute
          bottom-3
          left-3
          max-w-[calc(100%-24px)]
          truncate
          rounded-lg
          bg-black/60
          px-2.5
          py-1.5
          text-[9px]
          font-medium
          text-white
          backdrop-blur-md
        "
      >
        {file.name}
      </div>
    </div>
  );
}

/* ===================================================
   EMPTY MEDIA
=================================================== */

function EmptyMedia() {
  return (
    <div
      className="
        flex
        items-center
        gap-3
        rounded-2xl
        border
        border-dashed
        border-[var(--border-soft)]
        bg-[var(--surface-soft)]
        px-4
        py-3.5
      "
    >
      <IconWrapper
        icon={Images}
        variant="primary"
        size={15}
        className="h-8 w-8 rounded-lg"
        iconClassName="opacity-80"
      />

      <div className="min-w-0">
        <p className="text-xs font-medium text-[var(--fg)]">
          Belum ada media produk
        </p>

        <p className="mt-0.5 text-[10px] leading-4 text-[var(--text-soft)]">
          Foto dan video bersifat opsional.
        </p>
      </div>
    </div>
  );
}

/* ===================================================
   SECTION
=================================================== */

function Section({
  eyebrow,
  icon: Icon,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  icon?: LucideIcon;
  title?: string;
  description?: string;
  children: React.ReactNode;
}) {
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
        <div className="mb-7 flex items-start gap-4">
          {Icon && (
            <IconWrapper
              icon={Icon}
              variant="primary"
              size={18}
              className="
                h-10
                w-10
                rounded-xl
                border
                border-[var(--brand-primary-soft)]
              "
              iconClassName="opacity-90"
            />
          )}

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              {eyebrow && (
                <span
                  className="
                    text-[10px]
                    font-bold
                    tracking-[0.12em]
                    text-[var(--brand-primary)]
                  "
                >
                  {eyebrow}
                </span>
              )}

              <h2 className="text-base font-semibold text-[var(--fg)]">
                {title}
              </h2>
            </div>

            {description && (
              <p className="mt-1 max-w-3xl text-xs leading-5 text-[var(--text-soft)]">
                {description}
              </p>
            )}
          </div>
        </div>

        {children}
      </div>
    </div>
  );
}