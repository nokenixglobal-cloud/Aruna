//======================================================
// apps/web/shared/unit-features/products/product-variants/components/ProductOverview.tsx
//======================================================

"use client";

import ProductGallery from "@/components/public/product/ProductGallery";
import StatusPill from "@/components/ui/common/StatusPill";
import type { Product } from "../types/productVariants.types";

import {
  getProductName,
  getProductPriceMode,
} from "../utils/productVariants.utils";

/* ======================================================
   TYPES
====================================================== */

interface ProductOverviewProps {
  product: Product | null;
}

/* ======================================================
   COMPONENT
====================================================== */

export default function ProductOverview({
  product,
}: ProductOverviewProps) {
  const name = getProductName(product);
  const priceMode = getProductPriceMode(product);

  return (
    <div className="relative">

      {/* ==================================================
          AMBIENT BACKGROUND
      ================================================== */}

      <div
        className="
          pointer-events-none
          absolute
          -right-24
          -top-28
          h-72
          w-72
          rounded-full
          bg-[var(--brand-primary)]/10
          blur-3xl
        "
      />

      <div
        className="
          pointer-events-none
          absolute
          -bottom-32
          left-1/3
          h-64
          w-64
          rounded-full
          bg-blue-400/5
          blur-3xl
        "
      />

      {/* ==================================================
          CONTENT
      ================================================== */}

      <div className="relative">

        <div
          className="
            grid
            items-stretch
            gap-6
            lg:grid-cols-[minmax(0,1.05fr)_minmax(320px,0.95fr)]
          "
        >

          {/* =================================================
              GALLERY
          ================================================= */}

          <div
            className="
              group
              relative
              overflow-hidden
              rounded-[24px]
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]/55
            "
          >
            <div
              className="
                pointer-events-none
                absolute
                inset-0
                z-10
                bg-gradient-to-br
                from-white/10
                via-transparent
                to-black/[0.02]
              "
            />

            <ProductGallery
              product={product}
              fileBase={
                process.env.NEXT_PUBLIC_FILE_URL || ""
              }
            />
          </div>

          {/* =================================================
              PRODUCT DETAILS
          ================================================= */}

          <div className="
            flex
            flex-col
            justify-center
          ">

            {/* PRODUCT NAME */}

            <div>

              <p className="
                text-[10px]
                font-bold
                uppercase
                tracking-[0.18em]
                text-[var(--text-soft)]
              ">
                Product Name
              </p>

              <h3 className="
                mt-2
                text-2xl
                font-black
                tracking-tight
                text-[var(--fg)]
                md:text-3xl
              ">
                {name}
              </h3>

            </div>

            {/* PRICE MODE */}

						{priceMode && (
							<div
								className="
									mt-5
									flex
									items-center
									gap-2
								"
							>
								<span
									className="
										h-1.5
										w-1.5
										rounded-full
										bg-[var(--brand-primary)]
									"
								/>

								<span
									className="
										text-[10px]
										font-semibold
										uppercase
										tracking-[0.14em]
										text-[var(--text-soft)]
									"
								>
									Mode Harga
								</span>

								<StatusPill
									label={priceMode}
									color="blue"
								/>
							</div>
						)}

          </div>

        </div>

      </div>

    </div>
  );
}