//===================================================
// apps\web\components\public\product\ProductCard.tsx
//===================================================

import Link from "next/link";
import SmartImage from "@/components/ui/common/SmartImage";
import { Star, Layers } from "lucide-react";
import { ReactNode } from "react";

/* ================= TYPES ================= */

type PriceMode = "SIMPLE" | "VARIANT";

interface VariantInfo {
  price?: number | null;
  stock?: number | null;
}

interface Props {
  slug: string;
  name: string;

  /* pricing */
  price?: number | null;         
  originalPrice?: number;
  priceMode: PriceMode;           
  variants?: VariantInfo[];         

  /* meta */
  rating?: number;
  sold?: number;
  badge?: string;
  image: string;
  tenant?: ReactNode;

  /* state */
  isActive?: boolean;
  hideRating?: boolean;
}

/* ================= BADGE STYLE ================= */

const badgeStyle: Record<
  NonNullable<Props["badge"]>,
  string
> = {
  "Best Seller": "bg-emerald-600 text-white",
  Promo: "bg-rose-600 text-white",
  New: "bg-indigo-600 text-white",
};

/* ================= COMPONENT ================= */

export default function ProductCard({
  slug,
  name,
  price,
  originalPrice,
  priceMode,
  variants,
  rating = 4.8,
  sold = 0,
  badge,
  image,
  tenant,
  isActive = true,
  hideRating = false,
}: Props) {
  /* ================= DRAFT LOGIC ================= */
  const isDraft =
    priceMode === "VARIANT" &&
    (!variants || variants.length === 0);

  /* ================= PRICE LOGIC ================= */
  const variantPrices =
    variants
      ?.map(v => v.price)
      .filter((p): p is number => typeof p === "number") ?? [];

  const priceLabel =
    priceMode === "VARIANT"
      ? variantPrices.length > 0
        ? `Rp ${Math.min(...variantPrices).toLocaleString(
            "id-ID"
          )} – ${Math.max(...variantPrices).toLocaleString("id-ID")}`
        : "Harga belum ditentukan"
      : typeof price === "number"
      ? `Rp ${price.toLocaleString("id-ID")}`
      : "Harga belum ditentukan";

  /* ================= RENDER ================= */

  return (
    <div
      className={`
        relative rounded-2xl overflow-hidden
        bg-white dark:bg-neutral-900
        border border-neutral-200 dark:border-neutral-800
        shadow-sm hover:shadow-xl
        transition-all duration-300
        group
        ${
          !isActive || isDraft
            ? "opacity-80"
            : ""
        }
      `}
    >
      {/* CLICKABLE OVERLAY */}
      <Link
        href={`/products/${slug}`}
        aria-label={name}
        className="absolute inset-0 z-20"
      />

      {/* ================= BADGE ================= */}
      {badge && (
        <span
          className={`
            absolute z-30 top-2 left-2
            rounded-full px-2 py-0.5
            text-[10px] font-semibold
            shadow-sm
            ${badgeStyle[badge]}
          `}
        >
          {badge}
        </span>
      )}

      {/* ================= PRICE MODE BADGE ================= */}
      {priceMode === "VARIANT" && (
        <span
          className="
            absolute z-30 top-2 right-2
            flex items-center gap-1
            rounded-full px-2 py-0.5
            text-[10px] font-medium
            bg-black/60 text-white backdrop-blur
          "
        >
          <Layers className="w-3 h-3" />
          Varian
        </span>
      )}

      {/* ================= IMAGE ================= */}
      <div className="relative w-full aspect-square overflow-hidden">
        <SmartImage
          src={image}
          alt={name}
          className={`
            w-full h-full object-cover block
            transition-all duration-500
            group-hover:scale-105
            ${isDraft ? "grayscale brightness-75" : ""}
          `}
        />

        {isDraft && (
          <div className="absolute inset-0 bg-black/30 flex items-center justify-center z-10">
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-black/70 text-white backdrop-blur">
              DRAFT • Lengkapi Varian
            </span>
          </div>
        )}
      </div>

      {/* ================= CONTENT ================= */}
      <div className="p-3 space-y-1.5">
        <h3 className="text-[15px] font-semibold tracking-tight text-neutral-900 dark:text-neutral-100 line-clamp-2 leading-snug">
          {name}
        </h3>

        {/* RATING */}
        {!hideRating && (
          <div className="flex items-center gap-2 text-xs text-neutral-500">
          <div className="flex items-center gap-0.5">
            <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
            <span className="text-neutral-700 dark:text-neutral-300">
              {rating.toFixed(1)}
            </span>
          </div>
        {sold > 0 && <span>• {sold}+ terjual</span>}
          </div>
        )}

        {/* PRICE */}
        <div className="flex items-baseline gap-2">
          <span className="text-[20px] font-bold text-emerald-600 tabular-nums">
            {priceLabel}
          </span>
          {originalPrice && (
            <span className="text-[11px] text-neutral-400 line-through decoration-neutral-300">
              Rp {originalPrice.toLocaleString("id-ID")}
            </span>
          )}
        </div>

        {/* TENANT */}
        <p className="text-[11px] text-neutral-500 truncate">
          {tenant}
        </p>
      </div>
    </div>
  );
}
