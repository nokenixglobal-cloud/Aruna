//====================================================
// apps/web/components/public/product/StickyBuyBar.tsx
//====================================================

"use client";

import ActionButton from "@/components/ui/buttons/ActionButton";

type Props = {
  price?: number;
};

export default function StickyBuyBar({
  price = 0,
}: Props) {

  return (
    <div
      className="
        fixed
        bottom-0
        left-0
        right-0
        z-50
        border-t
        border-[var(--border-soft)]
        bg-[var(--card)]
        p-3
        shadow-2xl
        backdrop-blur-xl
        transition-colors
        duration-300
        md:hidden
      "
    >

      <div
        className="
          flex
          items-center
          gap-3
        "
      >

        {/* =================================================
            PRICE
        ================================================= */}

        <div
          className="
            flex-1
          "
        >

          <p
            className="
              text-xs
              text-[var(--text-soft)]
            "
          >
            Harga
          </p>


          <p
            className="
              font-bold
              text-[var(--brand-primary)]
            "
          >
            Rp{" "}
            {price.toLocaleString(
              "id-ID",
            )}
          </p>

        </div>


        {/* =================================================
            ACTION
        ================================================= */}

        <div
          className="
            flex-[2]
          "
        >

          <ActionButton
            variant="primary"
            size="lg"
            onClick={() =>
              document
                .getElementById("product-order-panel")
                ?.scrollIntoView({ behavior: "smooth", block: "center" })
            }
            className="
              w-full
              shadow-lg
              shadow-[var(--brand-primary-soft)]
            "
          >
            Atur & beli
          </ActionButton>

        </div>


      </div>

    </div>
  );
}
