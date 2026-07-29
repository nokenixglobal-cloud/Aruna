//===============================================================
// D:\aruna\apps\web\components\public\product\ProductGallery.tsx
//===============================================================
//===============================================================
// D:\aruna\apps\web\components\public\product\ProductGallery.tsx
//===============================================================

"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";

type MediaItem = {
  type: "image" | "video";
  url: string;
};

type Props = {
  product?: any;
  fileBase?: string;
};

export default function ProductGallery({
  product,
  fileBase = "",
}: Props) {
  const medias = useMemo(() => {
    const arr: MediaItem[] = [];

    const toUrl = (x: string) =>
      x?.startsWith("http")
        ? x
        : `${fileBase}${x}`;

    // Foto utama
    if (product?.image_url) {
      arr.push({
        type: "image",
        url: toUrl(product.image_url),
      });
    }

    // Gallery foto
    if (Array.isArray(product?.gallery)) {
      product.gallery
        .filter(Boolean)
        .forEach((x: string) => {
          arr.push({
            type: "image",
            url: toUrl(x),
          });
        });
    }

    // Video utama
    if (product?.video_url) {
      arr.push({
        type: "video",
        url: toUrl(product.video_url),
      });
    }

    return arr;
  }, [product, fileBase]);

  const [active, setActive] = useState(0);

  const current = medias[active];

  return (
    <div className="space-y-4">

      {/* PREVIEW BESAR */}
      <div className="relative aspect-square rounded-3xl overflow-hidden border bg-white shadow-sm">

        {current?.type === "video" ? (
          <video
            src={current.url}
            controls
            className="w-full h-full object-cover"
          />
        ) : (
          <Image
            src={
              current?.url ||
              "/placeholder.png"
            }
            alt="media"
            fill
            unoptimized
            className="object-cover"
          />
        )}

      </div>

      {/* THUMBNAIL */}
      <div className="grid grid-cols-5 gap-3">

        {medias.map((item, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setActive(i)}
            className={`relative aspect-square rounded-xl overflow-hidden bg-white transition-all duration-200 hover:scale-[1.02] ${
              active === i
                ? "ring-1 ring-emerald-500 shadow-sm"
                : "ring-0"
            }`}
          >
            {item.type === "video" ? (
              <>
                <video
                  src={item.url}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                  <Play
                    size={20}
                    className="text-white fill-white"
                  />
                </div>
              </>
            ) : (
              <Image
                src={item.url}
                alt={`thumb-${i}`}
                fill
                unoptimized
                className="object-cover"
              />
            )}
          </button>
        ))}

      </div>

    </div>
  );
}