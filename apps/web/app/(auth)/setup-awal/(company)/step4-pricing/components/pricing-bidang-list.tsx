//======================================================
// apps/web/app/(auth)/setup-awal/(company)/step4-pricing/components/pricing-bidang-list.tsx
//======================================================

"use client";

import {
  Building2,
  Check,
  Tag,
} from "lucide-react";

import type {
  PricingRow,
} from "../types/pricing.types";


/* =====================================================
   PROPS
===================================================== */

type PricingBidangListProps = {
  rows: PricingRow[];
};


/* =====================================================
   HELPERS
===================================================== */

const rupiah = (
  value: number,
) =>
  `Rp ${Number(
    value || 0,
  ).toLocaleString(
    "id-ID",
  )}`;


/* =====================================================
   COMPONENT
===================================================== */

export default function PricingBidangList({
  rows,
}: PricingBidangListProps) {

  return (
    <section className="space-y-3">

      {/* =================================================
          SECTION HEADER
      ================================================= */}

      <div
        className="
          flex
          items-center
          gap-3
        "
      >

        <div
          className="
            flex
            h-9
            w-9
            shrink-0
            items-center
            justify-center
            rounded-xl
            bg-[var(--brand-primary-soft)]
            text-[var(--brand-primary)]
          "
        >
          <Building2
            size={17}
          />
        </div>

        <div className="min-w-0">

          <p
            className="
              text-sm
              font-bold
              text-[var(--fg)]
            "
          >
            Biaya Bidang Usaha
          </p>

          <p
            className="
              mt-0.5
              text-xs
              text-[var(--text-soft)]
            "
          >
            Rincian biaya berdasarkan
            bidang usaha dan jumlah unit.
          </p>

        </div>

      </div>


      {/* =================================================
          LIST
      ================================================= */}

      {rows.length > 0 ? (

        <div className="space-y-3">

          {rows.map(
            (row) => (

              <div
                key={row.id}
                className="
                  group
                  relative
                  overflow-hidden
                  rounded-2xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface)]
                  p-4
                  transition-all
                  duration-200
                  hover:border-[var(--brand-primary)]/30
                  hover:shadow-sm
                "
              >

                {/* Accent */}

                <div
                  className="
                    absolute
                    bottom-0
                    left-0
                    top-0
                    w-1
                    bg-[var(--brand-primary)]
                    opacity-60
                  "
                />


                <div
                  className="
                    flex
                    items-start
                    justify-between
                    gap-4
                  "
                >

                  {/* ===================================
                      LEFT
                  =================================== */}

                  <div
                    className="
                      flex
                      min-w-0
                      items-start
                      gap-3
                    "
                  >

                    <div
                      className="
                        flex
                        h-10
                        w-10
                        shrink-0
                        items-center
                        justify-center
                        rounded-xl
                        bg-[var(--brand-primary-soft)]
                        text-[var(--brand-primary)]
                      "
                    >

                      <Building2
                        size={17}
                      />

                    </div>


                    <div
                      className="
                        min-w-0
                      "
                    >

                      <div
                        className="
                          flex
                          flex-wrap
                          items-center
                          gap-2
                        "
                      >

                        <p
                          className="
                            truncate
                            text-sm
                            font-bold
                            text-[var(--fg)]
                          "
                        >
                          {row.nama}
                        </p>


                        <span
                          className="
                            inline-flex
                            items-center
                            gap-1
                            rounded-full
                            bg-[var(--success)]/10
                            px-2
                            py-0.5
                            text-[9px]
                            font-bold
                            text-[var(--success)]
                          "
                        >

                          <Check
                            size={10}
                          />

                          Aktif

                        </span>

                      </div>


                      <div
                        className="
                          mt-1.5
                          flex
                          flex-wrap
                          items-center
                          gap-x-3
                          gap-y-1
                          text-[10px]
                          text-[var(--text-muted)]
                        "
                      >

                        <span>
                          {row.unitCount}{" "}
                          {row.unitCount === 1
                            ? "unit"
                            : "unit"}
                        </span>


                        <span
                          className="
                            h-1
                            w-1
                            rounded-full
                            bg-[var(--border-soft)]
                          "
                        />


                        <span>
                          {rupiah(
                            row.price_per_unit,
                          )}
                          {" / unit"}
                        </span>

                      </div>


                      {/* DISCOUNT */}

                      {row.discount_rp >
                        0 && (

                        <div
                          className="
                            mt-2
                            inline-flex
                            items-center
                            gap-1.5
                            rounded-lg
                            bg-[var(--success)]/10
                            px-2
                            py-1
                            text-[9px]
                            font-semibold
                            text-[var(--success)]
                          "
                        >

                          <Tag
                            size={10}
                          />

                          Diskon{" "}
                          {row.discount_pct}
                          %

                        </div>

                      )}

                    </div>

                  </div>


                  {/* ===================================
                      PRICE
                  =================================== */}

                  <div
                    className="
                      shrink-0
                      text-right
                    "
                  >

                    <p
                      className="
                        text-[9px]
                        font-semibold
                        uppercase
                        tracking-wider
                        text-[var(--text-muted)]
                      "
                    >
                      Subtotal
                    </p>


                    <p
                      className="
                        mt-1
                        text-sm
                        font-extrabold
                        tracking-tight
                        text-[var(--primary)]
                        sm:text-base
                      "
                    >
                      {rupiah(
                        row.subtotal,
                      )}
                    </p>

                  </div>

                </div>


                {/* =================================================
                    UNIT DETAIL
                ================================================= */}

                <div
                  className="
                    mt-4
                    flex
                    items-center
                    justify-between
                    gap-3
                    border-t
                    border-[var(--border-soft)]
                    pt-3
                  "
                >

                  <span
                    className="
                      text-[10px]
                      text-[var(--text-soft)]
                    "
                  >
                    {row.unitCount} unit ×{" "}
                    {rupiah(
                      row.price_per_unit,
                    )}
                  </span>


                  <span
                    className="
                      text-[10px]
                      font-semibold
                      text-[var(--text-soft)]
                    "
                  >
                    Termasuk dalam paket
                  </span>

                </div>

              </div>

            ),
          )}

        </div>

      ) : (

        /* =================================================
           EMPTY
        ================================================= */

        <div
          className="
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            px-5
            py-8
            text-center
          "
        >

          <div
            className="
              mx-auto
              flex
              h-11
              w-11
              items-center
              justify-center
              rounded-xl
              bg-[var(--surface)]
              text-[var(--text-muted)]
            "
          >

            <Building2
              size={18}
            />

          </div>


          <p
            className="
              mt-3
              text-sm
              font-semibold
              text-[var(--fg)]
            "
          >
            Belum ada biaya bidang usaha
          </p>


          <p
            className="
              mt-1
              text-xs
              leading-5
              text-[var(--text-soft)]
            "
          >
            Silakan kembali ke langkah
            sebelumnya dan pilih bidang usaha.
          </p>

        </div>

      )}

    </section>
  );
}
