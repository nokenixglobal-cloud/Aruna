//===============================================================================
// apps\web\shared\unit-features\assembled-products\assembled-products-detail\components\AssembledProductMedia.tsx
//===============================================================================

"use client";

import {
  Image as ImageIcon,
  Play,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import IconWrapper from "@/components/ui/common/IconWrapper";

import {
  getProductMedia,
} from "../utils/assembledProductDetail.utils";

import type {
  AssembledProductDetail,
  AssembledProductMedia as MediaItem,
} from "../types/assembledProductDetail.types";

/* ============================================================
   PROPS
============================================================ */

type AssembledProductMediaProps = {
  product: AssembledProductDetail;
};

/* ============================================================
   COMPONENT
============================================================ */

export default function AssembledProductMedia({
  product,
}: AssembledProductMediaProps) {
  const media = getProductMedia(product);

  return (
    <GlassCard
      className="
        rounded-3xl
        p-6
        md:p-8
      "
    >
      <div className="space-y-6">
        {/* ============================================================
            HEADER
        ============================================================ */}

        <div className="flex items-center gap-3">
          <IconWrapper
            icon={ImageIcon}
            variant="primary"
            size={20}
            className="
              h-10
              w-10
              rounded-xl
            "
          />

          <div>
            <h3
              className="
                text-base
                font-bold
                text-[var(--fg)]
              "
            >
              Media Produk
            </h3>

            <p
              className="
                mt-0.5
                text-xs
                text-[var(--text-soft)]
              "
            >
              Foto dan video yang terkait
              dengan produk.
            </p>
          </div>
        </div>

        {/* ============================================================
            EMPTY STATE
        ============================================================ */}

        {media.length === 0 ? (
          <div
            className="
              flex
              flex-col
              items-center
              justify-center
              rounded-2xl
              border
              border-dashed
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              px-6
              py-12
              text-center
            "
          >
            <IconWrapper
              icon={ImageIcon}
              variant="primary"
              size={22}
              className="
                h-12
                w-12
                rounded-2xl
              "
            />

            <p
              className="
                mt-4
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Belum ada media
            </p>

            <p
              className="
                mt-1
                max-w-sm
                text-xs
                leading-5
                text-[var(--text-soft)]
              "
            >
              Produk ini belum memiliki foto
              atau video.
            </p>
          </div>
        ) : (
          /* ============================================================
             MEDIA GRID
          ============================================================ */

          <div
            className="
              grid
              grid-cols-2
              gap-3
              sm:grid-cols-3
              lg:grid-cols-4
            "
          >
            {media.map((item, index) => (
              <MediaCard
                key={
                  item.id ??
                  `${item.url}-${index}`
                }
                item={item}
              />
            ))}
          </div>
        )}
      </div>
    </GlassCard>
  );
}

/* ============================================================
   MEDIA CARD
============================================================ */

function MediaCard({
  item,
}: {
  item: MediaItem;
}) {
  const isVideo =
    item.type === "video" ||
    /\.(mp4|webm|mov|avi|m4v)$/i.test(
      item.url,
    );

  return (
    <div
      className="
        group
        relative
        aspect-square
        overflow-hidden
        rounded-2xl
        border
        border-[var(--border-soft)]
        bg-[var(--surface-soft)]
      "
    >
      {isVideo ? (
        <video
          src={item.url}
          className="
            h-full
            w-full
            object-cover
          "
          controls
          preload="metadata"
        />
      ) : (
        <img
          src={item.url}
          alt={
            item.name ||
            "Media produk"
          }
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

      {/* ============================================================
          VIDEO BADGE
      ============================================================ */}

      {isVideo && (
        <div
          className="
            pointer-events-none
            absolute
            left-3
            top-3
            flex
            items-center
            gap-1.5
            rounded-lg
            bg-black/60
            px-2
            py-1.5
            text-white
            backdrop-blur-sm
          "
        >
          <Play
            size={12}
            fill="currentColor"
          />

          <span
            className="
              text-[10px]
              font-semibold
            "
          >
            Video
          </span>
        </div>
      )}

      {/* ============================================================
          NAME
      ============================================================ */}

      {item.name && (
        <div
          className="
            pointer-events-none
            absolute
            inset-x-0
            bottom-0
            bg-gradient-to-t
            from-black/70
            to-transparent
            px-3
            pb-3
            pt-8
          "
        >
          <p
            className="
              truncate
              text-xs
              font-medium
              text-white
            "
          >
            {item.name}
          </p>
        </div>
      )}
    </div>
  );
}