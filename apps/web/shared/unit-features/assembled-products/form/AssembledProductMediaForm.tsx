//===============================================================================
// apps\web\shared\unit-features\assembled-products\form\AssembledProductMediaForm.tsx
//===============================================================================

"use client";

import {
  Camera,
  FileText,
  ImagePlus,
  NotebookPen,
  X,
} from "lucide-react";

import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import UploadGalleryField from "@/components/ui/forms/UploadGalleryField";
import GlassCard from "@/components/ui/cards/GlassCard";

export type AssembledProductMediaItem = {
  id?: string;
  url: string;
  type?: "image" | "video";
  name?: string | null;
};

type AssembledProductMediaFormProps = {
  gallery: File[];

  existingMedia?: AssembledProductMediaItem[];

  shortDescription: string;
  description: string;

  onGalleryChange: (
    files: File[],
  ) => void;

  onRemoveExistingMedia?: (
    index: number,
  ) => void;

  onShortDescriptionChange: (
    value: string,
  ) => void;

  onDescriptionChange: (
    value: string,
  ) => void;
};

export default function AssembledProductMediaForm({
  gallery,
  existingMedia = [],
  shortDescription,
  description,
  onGalleryChange,
  onRemoveExistingMedia,
  onShortDescriptionChange,
  onDescriptionChange,
}: AssembledProductMediaFormProps) {
  return (
    <>
      {/* ============================================================
          MEDIA & REFERENSI VISUAL
      ============================================================ */}

      <GlassCard
        className="
          overflow-hidden
          rounded-3xl
          p-6
          md:p-8
        "
      >
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2">
              <span
                className="
                  flex
                  h-8
                  w-8
                  items-center
                  justify-center
                  rounded-xl
                  bg-[var(--brand-primary-soft)]
                  text-[var(--brand-primary)]
                "
              >
                <ImagePlus size={17} />
              </span>

              <h2 className="text-base font-semibold text-[var(--fg)]">
                Media & Referensi Visual
              </h2>
            </div>

            <p className="mt-2 text-xs leading-5 text-[var(--text-soft)]">
              Tambahkan foto atau video contoh hasil
              produksi sebagai referensi.
            </p>
          </div>

          {/* ========================================================
              MEDIA LAMA
          ======================================================== */}

          {existingMedia.length > 0 && (
            <div
              className="
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                p-4
              "
            >
              <div className="mb-3 flex items-center gap-2">
                <Camera
                  size={17}
                  className="text-[var(--brand-primary)]"
                />

                <span className="text-sm font-medium text-[var(--fg)]">
                  Media Saat Ini
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {existingMedia.map(
                  (media, index) => (
                    <div
                      key={
                        media.id ??
                        `${media.url}-${index}`
                      }
                      className="
                        group
                        relative
                        overflow-hidden
                        rounded-xl
                        border
                        border-[var(--border-soft)]
                        bg-[var(--surface)]
                      "
                    >
                      {media.type === "video" ? (
                        <video
                          src={media.url}
                          controls
                          className="
                            aspect-square
                            w-full
                            object-cover
                          "
                        />
                      ) : (
                        <img
                          src={media.url}
                          alt={
                            media.name ??
                            "Media produk"
                          }
                          className="
                            aspect-square
                            w-full
                            object-cover
                          "
                        />
                      )}

                      {onRemoveExistingMedia && (
                        <button
                          type="button"
                          onClick={() =>
                            onRemoveExistingMedia(
                              index,
                            )
                          }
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
                            opacity-0
                            transition
                            group-hover:opacity-100
                          "
                          aria-label="Hapus media"
                        >
                          <X size={14} />
                        </button>
                      )}
                    </div>
                  ),
                )}
              </div>
            </div>
          )}

          {/* ========================================================
              UPLOAD MEDIA BARU
          ======================================================== */}

          <div
            className="
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              p-4
            "
          >
            <div className="mb-3 flex items-center gap-2">
              <Camera
                size={17}
                className="text-[var(--brand-primary)]"
              />

              <span className="text-sm font-medium text-[var(--fg)]">
                Foto / Video Hasil Produksi
              </span>
            </div>

            <UploadGalleryField
              label="Foto / Video Contoh Hasil Produksi"
              files={gallery}
              onChange={onGalleryChange}
              maxPreview={4}
              maxFiles={8}
            />
          </div>
        </div>
      </GlassCard>

      {/* ============================================================
          DESKRIPSI & CATATAN PRODUKSI
      ============================================================ */}

      <GlassCard
        className="
          overflow-hidden
          rounded-3xl
          p-6
          md:p-8
        "
      >
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2">
              <span
                className="
                  flex
                  h-8
                  w-8
                  items-center
                  justify-center
                  rounded-xl
                  bg-[var(--brand-primary-soft)]
                  text-[var(--brand-primary)]
                "
              >
                <FileText size={17} />
              </span>

              <h2 className="text-base font-semibold text-[var(--fg)]">
                Deskripsi & Catatan Produksi
              </h2>
            </div>

            <p className="mt-2 text-xs leading-5 text-[var(--text-soft)]">
              Berikan informasi tambahan mengenai produk
              dan proses produksinya.
            </p>
          </div>

          <div className="space-y-5">
            <TextAreaInput
              label="Deskripsi Singkat"
              rows={2}
              value={shortDescription}
              placeholder="Tulis deskripsi singkat produk..."
              iconLeft={
                <NotebookPen size={17} />
              }
              onChange={
                onShortDescriptionChange
              }
            />

            <TextAreaInput
              label="Deskripsi Lengkap / Catatan Produksi"
              rows={3}
              value={description}
              placeholder="Jelaskan detail produk, bahan, proses produksi, finishing, atau catatan lainnya..."
              iconLeft={
                <FileText size={17} />
              }
              onChange={
                onDescriptionChange
              }
            />
          </div>
        </div>
      </GlassCard>
    </>
  );
}