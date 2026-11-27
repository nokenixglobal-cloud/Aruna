//===================================================
// apps/web/components/public/product/ProductCard.tsx
//===================================================

import Link from "next/link";
import SmartImage from "@/components/ui/common/SmartImage";
import { Star, Layers, Tag, Store } from "lucide-react";
import { ReactNode } from "react";
import { getActiveProductPromotion } from "@/lib/product-promotion";

/* ================= TYPES ================= */

type PriceMode =
  | "SIMPLE"
  | "VARIANT";

interface VariantInfo {
  price?: number | null;
  stock?: number | null;
  discount_price?: number | null;
  discount_start_at?: string | null;
  discount_end_at?: string | null;
  discount_type?: string | null;
}

interface Props {

  slug: string;
  name: string;

  /* pricing */
  price?: number | null;
  originalPrice?: number;
  unit?: string;
  priceMode: PriceMode;
  variants?: VariantInfo[];

  /* meta */
  rating?: number;
  sold?: number;
  badge?: string;
  image: string;
  brandName?: string;
  tenant?: ReactNode;
  storeName?: string;

  /* state */
  isActive?: boolean;
  hideRating?: boolean;
}


/* ================= BADGE STYLE ================= */

const badgeStyle: Record<
  string,
  string
> = {

  "Best Seller":
    `
      bg-[var(--success)]
      text-white
    `,

  Promo:
    `
      bg-[var(--danger)]
      text-white
    `,

  New:
    `
      bg-[var(--info)]
      text-white
    `,

};


/* ================= COMPONENT ================= */

export default function ProductCard({

  slug,
  name,
  price,
  originalPrice,
  unit,
  priceMode,
  variants,
  rating = 4.8,
  sold = 0,
  badge,
  image,
  brandName,
  tenant,
  storeName,
  isActive = true,
  hideRating = false,

}: Props) {


  /* ================= DRAFT ================= */

  const isDraft =
    priceMode === "VARIANT" &&
    (!variants ||
      variants.length === 0);



  /* ================= PRICE ================= */

  const variantPrices =
    variants
      ?.map(v => v.price)
      .filter(
        (p): p is number =>
          typeof p === "number",
      )
      ?? [];
  const hasVariantPromotion = Boolean(variants?.some((variant) => getActiveProductPromotion(variant)));


  const priceValues = priceMode === "VARIANT" ? variantPrices : [];
  const numericPrice = typeof price === "number" && Number.isFinite(price) ? price : null;
  const hasPrice = priceMode === "VARIANT" ? priceValues.length > 0 : numericPrice !== null;
  const priceLabel = priceMode === "VARIANT"
    ? priceValues.length > 0
      ? `${Math.min(...priceValues).toLocaleString("id-ID")} – ${Math.max(...priceValues).toLocaleString("id-ID")}`
      : "Harga belum ditentukan"
    : numericPrice !== null
      ? numericPrice.toLocaleString("id-ID")
      : "Harga belum ditentukan";



  return (

    <div
      className={`
        group
        relative
        overflow-hidden
        rounded-2xl

        bg-[var(--card)]

        border
        border-[var(--border-soft)]

        shadow-sm

        transition-all
        duration-300

        hover:-translate-y-1
        hover:shadow-xl

        ${
          !isActive ||
          isDraft
            ? "opacity-80"
            : ""
        }
      `}
    >


      {/* CLICK */}

      <Link
        href={`/products/${slug}`}
        aria-label={name}
        className="
          absolute
          inset-0
          z-20
        "
      />



      {/* ================= BADGE ================= */}

      {(badge || hasVariantPromotion) && (

        <span
          className={`
            absolute
            left-2
            top-2
            z-30

            rounded-full

            px-2
            py-0.5

            text-[10px]
            font-semibold

            shadow-sm

            ${
              badgeStyle[hasVariantPromotion ? "Promo" : badge!]
              ??
              `
              bg-[var(--brand-primary)]
              text-white
              `
            }
          `}
        >

          {hasVariantPromotion ? "Promo" : badge}

        </span>

      )}



      {/* ================= VARIANT ================= */}

      {priceMode === "VARIANT" && (

        <span
          className="
            absolute
            right-2
            top-2
            z-30

            flex
            items-center
            gap-1

            rounded-full

            bg-black/50
            text-white

            px-2
            py-0.5

            text-[10px]
            font-medium

            backdrop-blur
          "
        >

          <Layers
            className="h-3 w-3"
          />

          Varian

        </span>

      )}



      {/* ================= IMAGE ================= */}

      <div
        className="
          relative
          aspect-square
          overflow-hidden
        "
      >

        <SmartImage
          src={image}
          alt={name}
          className={`
            block
            h-full
            w-full
            object-cover

            transition-all
            duration-500

            group-hover:scale-105

            ${
              isDraft
                ? "grayscale brightness-75"
                : ""
            }
          `}
        />


        {isDraft && (

          <div
            className="
              absolute
              inset-0

              z-10

              flex
              items-center
              justify-center

              bg-black/30
            "
          >

            <span
              className="
                rounded-full

                bg-black/70

                px-3
                py-1

                text-xs
                font-semibold

                text-white

                backdrop-blur
              "
            >
              DRAFT • Lengkapi Varian
            </span>

          </div>

        )}

      </div>




      {/* ================= CONTENT ================= */}

      <div
        className="
          space-y-1
          px-2
          pb-2
          pt-1.5
        "
      >


        <h3
          className="
            truncate
            whitespace-nowrap
            text-[15px]
            font-semibold
            leading-snug
            tracking-tight
            text-[var(--fg)]
          "
        >
          {name}
        </h3>

        <div className="flex min-w-0 items-center gap-1.5 text-[11px] text-[var(--text-soft)]">
          <Tag size={12} className="shrink-0 text-[var(--brand-primary)]" />
          <span className="truncate">{brandName?.trim() || "Tanpa merek"}</span>
        </div>

        {/* ================= PRICE ================= */}

        <div className="min-w-0 -translate-y-1">
          <div className="flex h-[22px] min-w-0 items-stretch gap-0.5 whitespace-nowrap">
            {hasPrice && <span className="mt-[5px] shrink-0 self-start text-[11px] font-semibold leading-[12px] text-[var(--brand-primary)]">Rp.</span>}
            <span className={`min-w-0 truncate font-extrabold tabular-nums text-[var(--brand-primary)] ${hasPrice ? "text-[17px] leading-[22px] sm:text-lg" : "text-xs leading-4"}`}>
              {priceLabel}
            </span>
            {hasPrice && unit && <span className="shrink-0 self-end mb-px text-[9px] font-semibold leading-[9px] text-[var(--text-soft)]">/{formatProductUnit(unit)}</span>}
          </div>
          {originalPrice != null && originalPrice > 0 && (
            <p className="mt-1 truncate text-[10px] leading-none text-[var(--text-soft)] line-through">
              Rp. {originalPrice.toLocaleString("id-ID")}
            </p>
          )}
        </div>




        {/* ================= RATING ================= */}

        {!hideRating && (
          <div className="flex min-w-0 items-center gap-1.5 text-[10px] leading-none text-[var(--text-soft)]">
            <Star aria-hidden="true" className="h-3 w-3 shrink-0 fill-[var(--warning)] text-[var(--warning)]" />
            <span aria-label={`Rating ${rating.toFixed(1)} dari 5`} className="font-semibold text-[var(--fg)]">{rating.toFixed(1)}</span>
            {sold > 0 && <>
              <span aria-hidden="true" className="text-[var(--border)]">·</span>
              <span className="truncate">{sold.toLocaleString("id-ID")} terjual</span>
            </>}
          </div>
        )}

        {/* ================= TENANT ================= */}

        <div className="flex min-w-0 items-center gap-1.5 pt-0.5 text-[10px] text-[var(--text-soft)]">
          <Store size={12} className="shrink-0 text-[var(--brand-primary)]" />
          <span className="truncate">{storeName?.trim() || tenant || "Toko"}</span>
        </div>


      </div>


    </div>

  );
}

function formatProductUnit(value: string) {
  const normalized = value.trim().toLowerCase().replace(/\s+/g, "").replace(/[²³]/g, (power) => power === "²" ? "2" : "3");
  const unitLabels: Record<string, string> = {
    m2: "m²",
    cm2: "cm²",
    mm2: "mm²",
    m3: "m³",
    cm3: "cm³",
    mm3: "mm³",
  };

  return unitLabels[normalized] ?? value.trim();
}
