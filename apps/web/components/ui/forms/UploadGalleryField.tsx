//======================================================
// D:\aruna\apps\web\components\ui\forms\UploadGalleryField.tsx
//======================================================

"use client";

import {
  X,
  ImagePlus,
  PlayCircle,
  FileVideo,
} from "lucide-react";
import { useEffect, useState } from "react";

interface UploadGalleryFieldProps {
  label: string;
  files: File[];
  onChange: (files: File[]) => void;
  existingUrls?: string[];
  onRemoveExisting?: (urls: string[]) => void;
  maxPreview?: number;
  maxFiles?: number;
  disabled?: boolean;
}

export default function UploadGalleryField({
  label,
  files = [],
  onChange,
  existingUrls = [],
  onRemoveExisting,
  maxPreview = 4,
  maxFiles = 8,
  disabled = false,
}: UploadGalleryFieldProps) {
  const [previewUrls, setPreviewUrls] = useState<
    { url: string; isVideo: boolean }[]
  >([]);

  /* ===================================================== */
  /* CREATE OBJECT URL */
  /* ===================================================== */

  useEffect(() => {
    const mapped = files.map((file) => ({
      url: URL.createObjectURL(file),
      isVideo: file.type.startsWith("video/"),
    }));

    setPreviewUrls(mapped);

    return () => {
      mapped.forEach((item) =>
        URL.revokeObjectURL(item.url)
      );
    };
  }, [files]);

  const totalCount = existingUrls.length + files.length;

  /* ===================================================== */
  /* ADD FILES */
  /* ===================================================== */

  const handleAdd = (newFiles: FileList | null) => {
    if (!newFiles) return;

    const incoming = Array.from(newFiles);

    const filtered = incoming.filter((file) => {
      return (
        file.type.startsWith("image/") ||
        file.type.startsWith("video/")
      );
    });

    const allowed =
      maxFiles - existingUrls.length - files.length;

    const merged = [
      ...files,
      ...filtered.slice(0, allowed),
    ];

    onChange(merged);
  };

  /* ===================================================== */
  /* REMOVE NEW FILE */
  /* ===================================================== */

  const handleRemoveFile = (index: number) => {
    const next = files.filter((_, i) => i !== index);
    onChange(next);
  };

  /* ===================================================== */
  /* REMOVE EXISTING */
  /* ===================================================== */

  const handleRemoveExisting = (index: number) => {
    if (!onRemoveExisting) return;

    const next = existingUrls.filter(
      (_, i) => i !== index
    );

    onRemoveExisting(next);
  };

  /* ===================================================== */
  /* MERGED PREVIEW */
  /* ===================================================== */

  const mergedPreview = [
    ...existingUrls.map((url) => ({
      url,
      type: "existing",
      isVideo:
        /\.(mp4|mov|avi|webm|mkv)$/i.test(url),
    })),

    ...previewUrls.map((item) => ({
      url: item.url,
      type: "new",
      isVideo: item.isVideo,
    })),
  ];

  /* ===================================================== */
  /* UI */
  /* ===================================================== */

  return (
    <div className="space-y-2">

      <p className="text-sm font-medium text-white/80">
        {label}
      </p>

      <div className="grid grid-cols-12 gap-2">

        {mergedPreview
          .slice(0, maxPreview)
          .map((item, i) => (
            <div
              key={i}
              className="relative h-20 rounded-lg border border-white/10 overflow-hidden bg-white/5"
            >
              {item.isVideo ? (
                <div className="relative h-full w-full bg-black flex items-center justify-center">
                  <video
                    src={item.url}
                    className="h-full w-full object-cover"
                  />

                  <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                    <PlayCircle className="h-7 w-7 text-white" />
                  </div>
                </div>
              ) : (
                <img
                  src={item.url}
                  alt=""
                  className="h-full w-full object-cover"
                />
              )}

              <button
                type="button"
                onClick={() => {
                  if (item.type === "existing") {
                    handleRemoveExisting(i);
                  } else {
                    handleRemoveFile(
                      i - existingUrls.length
                    );
                  }
                }}
                className="absolute top-1 right-1 rounded-full bg-black/60 p-1 text-white hover:bg-red-500 transition"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}

        {!disabled && totalCount < maxFiles && (
          <label
            className="
              h-20 w-20 flex-shrink-0
              flex items-center justify-center
              rounded-lg border-2 border-dashed
              border-gray-400
              text-gray-400
              cursor-pointer
              hover:border-emerald-400
              hover:text-emerald-400
              transition
              bg-gray-50/10
            "
          >
            <div className="flex flex-col items-center gap-1">
              <ImagePlus className="h-5 w-5" />
              <FileVideo className="h-4 w-4" />
            </div>

            <input
              type="file"
              accept="image/*,video/*"
              multiple
              className="hidden"
              onChange={(e) => {
                handleAdd(e.target.files);
                e.currentTarget.value = "";
              }}
            />
          </label>
        )}
      </div>

      {totalCount > maxPreview && (
        <p className="text-xs text-white/40">
          +{totalCount - maxPreview} file lainnya
        </p>
      )}

      <p className="text-[11px] text-white/40">
        Support: JPG, PNG, WEBP, MP4, MOV,
        WEBM
      </p>
    </div>
  );
}