//=============================================================
// apps/web/components/ui/cards/ProductCard.tsx
// Super Titan Premium reusable product card
// Public + Admin + Marketplace + Assembled Products
//=============================================================

"use client";

import React from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  Heart,
  Layers,
  Package,
  ShoppingBag,
  Star,
  Tag,
  type LucideIcon,
} from "lucide-react";
import clsx from "clsx";

import SmartImage from "@/components/ui/common/SmartImage";

/* ============================================================
   TYPES
============================================================ */

type ProductCardVariant =
  | "default"
  | "glass"
  | "soft"
  | "featured";

type ProductCardTone =
  | "primary"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "neutral";

type ProductCardStockTone =
  | "success"
  | "warning"
  | "danger"
  | "neutral";

type ProductCardStatusPosition =
  | "top"
  | "bottom";

/* ============================================================
   PROPS
============================================================ */

export interface ProductCardProps {
  /* ----------------------------------------------------------
     CORE
  ---------------------------------------------------------- */

  title: string;
  price: string;

  /* ----------------------------------------------------------
     PRODUCT MEDIA
  ---------------------------------------------------------- */

  image?: string | null;
  imageAlt?: string;

  fallbackIcon?: LucideIcon;

  imageSlot?: React.ReactNode;

  /* ----------------------------------------------------------
     SECONDARY INFORMATION
  ---------------------------------------------------------- */

  subtitle?: string;
  description?: React.ReactNode;

  meta?: string;
  metaIcon?: LucideIcon;

  contentSlot?: React.ReactNode;

  /* ----------------------------------------------------------
     STATUS / BADGES
  ---------------------------------------------------------- */

  badge?: React.ReactNode;
  status?: React.ReactNode;

  statusLabel?: string;
  statusTone?: ProductCardTone;

  statusPosition?: ProductCardStatusPosition;

  /* ----------------------------------------------------------
     MARKETPLACE
  ---------------------------------------------------------- */

  originalPrice?: string;
  discount?: string;
  rating?: number;
  reviewCount?: number;

  seller?: string;

  /* ----------------------------------------------------------
     INVENTORY
  ---------------------------------------------------------- */

  stock?: number;
  stockLabel?: string;

  stockTone?: ProductCardStockTone;

  showStockIcon?: boolean;

  /* ----------------------------------------------------------
     ASSEMBLED PRODUCT
  ---------------------------------------------------------- */

  componentCount?: number;
  componentLabel?: string;

  /* ----------------------------------------------------------
     ACTIONS
  ---------------------------------------------------------- */

  onClick?: () => void;
  onFavorite?: () => void;
  onAddToCart?: () => void;

  favorite?: boolean;

  actionLabel?: string;

  actionIcon?: LucideIcon;

  actionSlot?: React.ReactNode;

  topActionSlot?: React.ReactNode;

  /* ----------------------------------------------------------
     DISPLAY
  ---------------------------------------------------------- */

  variant?: ProductCardVariant;

  compact?: boolean;

  featured?: boolean;

  disabled?: boolean;

  className?: string;
}

/* ============================================================
   HELPERS
============================================================ */

const toneConfig: Record<
  ProductCardTone,
  {
    text: string;
    bg: string;
    border: string;
  }
> = {
  primary: {
    text: "text-[var(--primary)]",
    bg: "bg-[var(--primary)]/[0.10]",
    border: "border-[var(--primary)]/20",
  },

  success: {
    text: "text-[var(--success)]",
    bg: "bg-[var(--success)]/[0.10]",
    border: "border-[var(--success)]/20",
  },

  warning: {
    text: "text-[var(--warning)]",
    bg: "bg-[var(--warning)]/[0.10]",
    border: "border-[var(--warning)]/20",
  },

  danger: {
    text: "text-[var(--danger)]",
    bg: "bg-[var(--danger)]/[0.10]",
    border: "border-[var(--danger)]/20",
  },

  info: {
    text: "text-[var(--info)]",
    bg: "bg-[var(--info)]/[0.10]",
    border: "border-[var(--info)]/20",
  },

  neutral: {
    text: "text-[var(--text-soft)]",
    bg: "bg-[var(--surface-soft)]",
    border: "border-[var(--border-soft)]",
  },
};

const stockToneConfig: Record<
  ProductCardStockTone,
  string
> = {
  success:
    "bg-[var(--success)]/[0.10] text-[var(--success)]",

  warning:
    "bg-[var(--warning)]/[0.10] text-[var(--warning)]",

  danger:
    "bg-[var(--danger)]/[0.10] text-[var(--danger)]",

  neutral:
    "bg-[var(--surface-soft)] text-[var(--text-soft)]",
};

/* ============================================================
   COMPONENT
============================================================ */

export default function ProductCard({
  title,
  price,

  image,
  imageAlt,

  fallbackIcon: FallbackIcon = Package,

  imageSlot,

  subtitle,
  description,

  meta,
  metaIcon: MetaIcon = Package,

  contentSlot,

  badge,
  status,

  statusLabel,
  statusTone = "success",

  statusPosition = "bottom",

  originalPrice,
  discount,
  rating,
  reviewCount,

  seller,

  stock,
  stockLabel,

  stockTone,

  showStockIcon = true,

  componentCount,
  componentLabel = "komponen",

  onClick,
  onFavorite,
  onAddToCart,

  favorite = false,

  actionLabel = "Lihat Detail",
  actionIcon: ActionIcon = ArrowUpRight,

  actionSlot,
  topActionSlot,

  variant = "glass",

  compact = false,

  featured = false,

  disabled = false,

  className,
}: ProductCardProps) {
  const tone = toneConfig[statusTone];

  const hasMarketplaceMeta =
    rating !== undefined ||
    reviewCount !== undefined ||
    !!seller;

  const hasInventory =
    stock !== undefined;

  const hasAssembly =
    componentCount !== undefined;

  const interactive =
    !!onClick && !disabled;

  const resolvedStockTone =
    stockTone ??
    (stock === undefined
      ? "neutral"
      : stock === 0
        ? "danger"
        : stock <= 5
          ? "warning"
          : "success");

  /* ==========================================================
     HANDLERS
  ========================================================== */

  const handleCardClick = () => {
    if (!disabled) {
      onClick?.();
    }
  };

  const handleFavorite = (
    event: React.MouseEvent<HTMLButtonElement>,
  ) => {
    event.stopPropagation();

    if (!disabled) {
      onFavorite?.();
    }
  };

  const handleCart = (
    event: React.MouseEvent<HTMLButtonElement>,
  ) => {
    event.stopPropagation();

    if (!disabled) {
      onAddToCart?.();
    }
  };

  /* ==========================================================
     IMAGE
  ========================================================== */

  const renderFallback = () => (
    <div
      className="
        relative
        flex
        h-full
        w-full
        items-center
        justify-center
        overflow-hidden
        bg-gradient-to-br
        from-[var(--surface-soft)]
        via-[var(--surface)]
        to-[var(--brand-primary-soft)]
      "
    >
      <div
        className="
          pointer-events-none
          absolute
          inset-0
          bg-[radial-gradient(circle_at_50%_35%,rgba(255,255,255,0.55),transparent_55%)]
          dark:bg-[radial-gradient(circle_at_50%_35%,rgba(255,255,255,0.06),transparent_55%)]
        "
      />

      <div
        className="
          relative
          flex
          h-16
          w-16
          items-center
          justify-center
          rounded-2xl
          border
          border-[var(--border-soft)]
          bg-[var(--surface)]/90
          text-[var(--brand-primary)]
          shadow-[0_12px_35px_rgba(15,23,42,0.08)]
          backdrop-blur-xl
          transition-all
          duration-500
          group-hover:scale-105
          group-hover:shadow-[0_18px_45px_rgba(15,23,42,0.12)]
        "
      >
        <FallbackIcon
          size={28}
          strokeWidth={1.7}
        />
      </div>
    </div>
  );

  const renderImage = () => {
    if (imageSlot) {
      return imageSlot;
    }

    if (!image) {
      return renderFallback();
    }

    return (
      <SmartImage
        src={image}
        alt={imageAlt || title}
        sizes="
          (max-width: 640px) 50vw,
          (max-width: 1024px) 33vw,
          (max-width: 1280px) 25vw,
          20vw
        "
        className="
          h-full
          w-full
          object-cover
          transition-transform
          duration-700
          ease-out
          group-hover:scale-[1.045]
        "
        fallback={renderFallback()}
      />
    );
  };

  /* ==========================================================
     RENDER
  ========================================================== */

  return (
    <article
      className={clsx(
        /*
         * BASE
         */
        "group relative overflow-hidden rounded-3xl border",
        "transition-all duration-300 ease-out",

        /*
         * PREMIUM SHADOW
         */
        "shadow-[0_8px_30px_rgba(15,23,42,0.05)]",
        "dark:shadow-[0_10px_35px_rgba(0,0,0,0.18)]",

        /*
         * GLASS
         */
        variant === "glass" && [
          "border-[var(--border-soft)]",
          "bg-[var(--surface)]/90",
          "backdrop-blur-xl",
        ],

        /*
         * DEFAULT
         */
        variant === "default" && [
          "border-[var(--border-soft)]",
          "bg-[var(--card)]",
        ],

        /*
         * SOFT
         */
        variant === "soft" && [
          "border-transparent",
          "bg-[var(--surface-soft)]",
        ],

        /*
         * FEATURED
         */
        variant === "featured" && [
          "border-[var(--brand-primary)]/25",
          "bg-[var(--surface)]",
          "shadow-[0_12px_40px_rgba(59,130,246,0.10)]",
        ],

        /*
         * INTERACTION
         */
        interactive && [
          "cursor-pointer",
          "hover:-translate-y-1",
          "hover:border-[var(--brand-primary)]/30",
          "hover:shadow-[0_18px_45px_rgba(15,23,42,0.10)]",
          "dark:hover:shadow-[0_18px_45px_rgba(0,0,0,0.28)]",
        ],

        /*
         * DISABLED
         */
        disabled && [
          "cursor-not-allowed",
          "opacity-60",
        ],

        /*
         * FEATURED RING
         */
        featured && [
          "ring-1",
          "ring-[var(--brand-primary)]/15",
        ],

        className,
      )}
      onClick={handleCardClick}
      role={
        interactive
          ? "button"
          : undefined
      }
      tabIndex={
        interactive
          ? 0
          : undefined
      }
      onKeyDown={(event) => {
        if (!interactive) {
          return;
        }

        if (
          event.key === "Enter" ||
          event.key === " "
        ) {
          event.preventDefault();
          handleCardClick();
        }
      }}
    >
      {/* ======================================================
          PREMIUM TOP ACCENT
      ====================================================== */}

      <span
        className="
          pointer-events-none
          absolute
          inset-x-0
          top-0
          z-40
          h-px
          bg-gradient-to-r
          from-transparent
          via-[var(--brand-primary)]
          to-transparent
          opacity-0
          transition-opacity
          duration-500
          group-hover:opacity-80
        "
      />

      {/* ======================================================
          MEDIA
      ====================================================== */}

      <div
        className="
          relative
          aspect-square
          overflow-hidden
          bg-[var(--surface-soft)]
        "
      >
        {renderImage()}

        {/* ----------------------------------------------------
            MEDIA VIGNETTE
        ---------------------------------------------------- */}

        <div
          className="
            pointer-events-none
            absolute
            inset-0
            z-[5]
            bg-gradient-to-t
            from-black/25
            via-transparent
            to-black/5
            opacity-70
          "
        />

        {/* ----------------------------------------------------
            MEDIA BOTTOM GLOW
        ---------------------------------------------------- */}

        <div
          className="
            pointer-events-none
            absolute
            inset-x-0
            bottom-0
            z-[6]
            h-24
            bg-gradient-to-t
            from-black/30
            via-black/5
            to-transparent
          "
        />

        {/* ----------------------------------------------------
            FEATURED
        ---------------------------------------------------- */}

        {(featured ||
          variant === "featured") && (
          <div
            className="
              absolute
              left-3
              top-3
              z-20
            "
          >
            <span
              className="
                inline-flex
                items-center
                gap-1.5
                rounded-full
                border
                border-white/20
                bg-black/35
                px-2.5
                py-1
                text-[10px]
                font-semibold
                text-white
                shadow-lg
                backdrop-blur-md
              "
            >
              <Star
                size={11}
                fill="currentColor"
              />

              Unggulan
            </span>
          </div>
        )}

        {/* ----------------------------------------------------
            BADGE
        ---------------------------------------------------- */}

        {badge && (
          <div
            className="
              absolute
              left-3
              top-3
              z-20
            "
          >
            {badge}
          </div>
        )}

        {/* ----------------------------------------------------
            DISCOUNT
        ---------------------------------------------------- */}

        {discount && (
          <div
            className="
              absolute
              bottom-3
              left-3
              z-20
              inline-flex
              items-center
              gap-1
              rounded-lg
              border
              border-white/10
              bg-[var(--danger)]
              px-2
              py-1
              text-[10px]
              font-bold
              text-white
              shadow-lg
              backdrop-blur-md
            "
          >
            <Tag size={10} />

            {discount}
          </div>
        )}

        {/* ----------------------------------------------------
            FAVORITE
        ---------------------------------------------------- */}

        {onFavorite && (
          <button
            type="button"
            aria-label={
              favorite
                ? "Hapus dari favorit"
                : "Tambah ke favorit"
            }
            aria-pressed={favorite}
            disabled={disabled}
            onClick={handleFavorite}
            className="
              absolute
              right-3
              top-3
              z-30
              flex
              h-9
              w-9
              items-center
              justify-center
              rounded-xl
              border
              border-white/20
              bg-black/25
              text-white
              shadow-lg
              backdrop-blur-md
              transition-all
              duration-200
              hover:scale-105
              hover:bg-black/40
              focus:outline-none
              focus:ring-2
              focus:ring-white/70
            "
          >
            <Heart
              size={16}
              fill={
                favorite
                  ? "currentColor"
                  : "none"
              }
            />
          </button>
        )}

        {/* ----------------------------------------------------
            TOP ACTION
        ---------------------------------------------------- */}

        {topActionSlot && (
          <div
            className="
              absolute
              right-3
              top-3
              z-30
            "
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            {topActionSlot}
          </div>
        )}

        {/* ----------------------------------------------------
            STATUS TOP
        ---------------------------------------------------- */}

        {status &&
          statusPosition === "top" && (
            <div
              className="
                absolute
                bottom-3
                right-3
                z-20
              "
            >
              {status}
            </div>
          )}
      </div>

      {/* ======================================================
          CONTENT
      ====================================================== */}

      <div
        className={clsx(
          "relative",
          compact
            ? "p-4"
            : "p-5",
        )}
      >
        {/* ----------------------------------------------------
            TITLE
        ---------------------------------------------------- */}

        <div className="min-w-0">
          {subtitle && (
            <p
              className="
                mb-1
                truncate
                text-[10px]
                font-semibold
                uppercase
                tracking-[0.12em]
                text-[var(--text-soft)]
              "
            >
              {subtitle}
            </p>
          )}

          <h3
            className="
              line-clamp-2
              text-sm
              font-bold
              leading-5
              tracking-tight
              text-[var(--fg)]
              transition-colors
              duration-200
              group-hover:text-[var(--brand-primary)]
            "
            title={title}
          >
            {title}
          </h3>

          {description && (
            <div
              className="
                mt-1.5
                line-clamp-2
                text-xs
                leading-5
                text-[var(--text-soft)]
              "
            >
              {description}
            </div>
          )}
        </div>

        {/* ----------------------------------------------------
            MARKETPLACE META
        ---------------------------------------------------- */}

        {hasMarketplaceMeta && (
          <div
            className="
              mt-3
              flex
              min-w-0
              items-center
              gap-2
              text-[11px]
              text-[var(--text-soft)]
            "
          >
            {rating !== undefined && (
              <span
                className="
                  inline-flex
                  items-center
                  gap-1
                  font-semibold
                  text-[var(--fg)]
                "
              >
                <Star
                  size={12}
                  className="text-amber-500"
                  fill="currentColor"
                />

                {rating.toFixed(1)}
              </span>
            )}

            {reviewCount !== undefined && (
              <span>
                (
                {reviewCount.toLocaleString(
                  "id-ID",
                )}
                )
              </span>
            )}

            {seller && (
              <>
                {(rating !== undefined ||
                  reviewCount !==
                    undefined) && (
                  <span className="text-[var(--border)]">
                    •
                  </span>
                )}

                <span className="truncate">
                  {seller}
                </span>
              </>
            )}
          </div>
        )}

        {/* ----------------------------------------------------
            META / ASSEMBLED / INVENTORY
        ---------------------------------------------------- */}

        {(meta ||
          hasAssembly ||
          hasInventory) && (
          <div
            className="
              mt-3
              flex
              flex-wrap
              items-center
              gap-2
            "
          >
            {meta && (
              <span
                className="
                  inline-flex
                  items-center
                  gap-1.5
                  rounded-lg
                  bg-[var(--surface-soft)]
                  px-2
                  py-1
                  text-[10px]
                  font-medium
                  text-[var(--text-soft)]
                "
              >
                <MetaIcon size={12} />

                {meta}
              </span>
            )}

            {hasAssembly && (
              <span
                className="
                  inline-flex
                  items-center
                  gap-1.5
                  rounded-lg
                  bg-[var(--primary)]/[0.08]
                  px-2
                  py-1
                  text-[10px]
                  font-semibold
                  text-[var(--primary)]
                "
              >
                <Layers size={12} />

                {componentCount}{" "}
                {componentLabel}
              </span>
            )}

            {hasInventory && (
              <span
                className={clsx(
                  "inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[10px] font-semibold",
                  stockToneConfig[
                    resolvedStockTone
                  ],
                )}
              >
                {showStockIcon && (
                  <Package size={12} />
                )}

                {stockLabel ??
                  (stock === 0
                    ? "Stok habis"
                    : `${stock} stok`)}
              </span>
            )}
          </div>
        )}

        {/* ----------------------------------------------------
            CUSTOM CONTENT SLOT
        ---------------------------------------------------- */}

        {contentSlot && (
          <div className="mt-3">
            {contentSlot}
          </div>
        )}

        {/* ----------------------------------------------------
            PRICE + ACTION
        ---------------------------------------------------- */}

        <div
          className="
            mt-4
            flex
            items-end
            justify-between
            gap-3
          "
        >
          <div className="min-w-0">
            <div
              className="
                truncate
                text-[10px]
                font-medium
                uppercase
                tracking-wider
                text-[var(--text-soft)]
              "
            >
              Harga
            </div>

            <div
              className="
                mt-0.5
                truncate
                text-base
                font-bold
                tracking-tight
                text-[var(--brand-primary)]
              "
            >
              {price}
            </div>

            {originalPrice && (
              <div
                className="
                  mt-0.5
                  truncate
                  text-[10px]
                  font-medium
                  text-[var(--text-soft)]
                  line-through
                "
              >
                {originalPrice}
              </div>
            )}
          </div>

          {actionSlot ? (
            <div
              onClick={(event) =>
                event.stopPropagation()
              }
            >
              {actionSlot}
            </div>
          ) : onAddToCart ? (
            <button
              type="button"
              disabled={disabled}
              onClick={handleCart}
              className="
                inline-flex
                h-9
                shrink-0
                items-center
                gap-1.5
                rounded-xl
                bg-[var(--primary)]
                px-3
                text-[11px]
                font-semibold
                text-white
                shadow-sm
                transition-all
                duration-200
                hover:brightness-105
                hover:shadow-md
                focus:outline-none
                focus:ring-2
                focus:ring-[var(--primary)]
                focus:ring-offset-2
                focus:ring-offset-[var(--bg)]
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              <ShoppingBag size={13} />

              Tambah
            </button>
          ) : onClick ? (
            <button
              type="button"
              disabled={disabled}
              onClick={(event) => {
                event.stopPropagation();
                handleCardClick();
              }}
              className="
                inline-flex
                h-9
                shrink-0
                items-center
                gap-1.5
                rounded-xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface)]
                px-3
                text-[11px]
                font-semibold
                text-[var(--fg)]
                shadow-sm
                transition-all
                duration-200
                hover:border-[var(--brand-primary)]/30
                hover:bg-[var(--brand-primary-soft)]
                hover:text-[var(--brand-primary)]
                focus:outline-none
                focus:ring-2
                focus:ring-[var(--primary)]
                focus:ring-offset-2
                focus:ring-offset-[var(--bg)]
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              {actionLabel}

              <ActionIcon size={13} />
            </button>
          ) : null}
        </div>

        {/* ----------------------------------------------------
            STATUS TEXT
        ---------------------------------------------------- */}

        {statusLabel && (
          <div
            className={clsx(
              "mt-3 flex items-center gap-1.5 text-[10px] font-medium",
              tone.text,
            )}
          >
            <CheckCircle2 size={12} />

            {statusLabel}
          </div>
        )}

        {/* ----------------------------------------------------
            STATUS BOTTOM
        ---------------------------------------------------- */}

        {status &&
          statusPosition === "bottom" && (
            <div className="mt-3">
              {status}
            </div>
          )}
      </div>

      {/* ======================================================
          PREMIUM BOTTOM GLOW
      ====================================================== */}

      <span
        className="
          pointer-events-none
          absolute
          -bottom-20
          -right-20
          h-40
          w-40
          rounded-full
          bg-[var(--brand-primary)]
          opacity-0
          blur-3xl
          transition-opacity
          duration-500
          group-hover:opacity-[0.08]
        "
      />

      {/* ======================================================
          PREMIUM EDGE HIGHLIGHT
      ====================================================== */}

      <span
        className="
          pointer-events-none
          absolute
          inset-0
          rounded-3xl
          border
          border-white/[0.04]
          opacity-0
          transition-opacity
          duration-500
          group-hover:opacity-100
        "
      />
    </article>
  );
}

