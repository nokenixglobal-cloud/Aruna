//===============================================================================
// apps\web\shared\unit-features\assembled-products\assembled-products-detail\components\AssembledProductComponents.tsx
//===============================================================================

"use client";

import {
  Boxes,
  Calculator,
  Package,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import IconWrapper from "@/components/ui/common/IconWrapper";

import {
  calculateComponentTotal,
  calculateComponentsSubtotal,
  formatCurrency,
  formatNumber,
  getComponentDisplayName,
} from "../utils/assembledProductDetail.utils";

import type {
  AssembledProductComponent,
} from "../types/assembledProductDetail.types";

/* ============================================================
   PROPS
============================================================ */

type AssembledProductComponentsProps = {
  components?: AssembledProductComponent[];
};

/* ============================================================
   COMPONENT
============================================================ */

export default function AssembledProductComponents({
  components = [],
}: AssembledProductComponentsProps) {
  const subtotal =
    calculateComponentsSubtotal(
      components,
    );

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

        <div
          className="
            flex
            flex-col
            gap-4
            sm:flex-row
            sm:items-center
            sm:justify-between
          "
        >
          <div className="flex items-center gap-3">
            <IconWrapper
              icon={Boxes}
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
                Komponen Produk
              </h3>

              <p
                className="
                  mt-0.5
                  text-xs
                  text-[var(--text-soft)]
                "
              >
                Material dan komponen yang
                digunakan untuk produk ini.
              </p>
            </div>
          </div>

          <div
            className="
              inline-flex
              w-fit
              items-center
              gap-2
              rounded-xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              px-3
              py-2
            "
          >
            <Package
              size={15}
              className="text-[var(--text-soft)]"
            />

            <span
              className="
                text-xs
                font-semibold
                text-[var(--fg)]
              "
            >
              {components.length} komponen
            </span>
          </div>
        </div>

        {/* ============================================================
            EMPTY STATE
        ============================================================ */}

        {components.length === 0 ? (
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
              icon={Boxes}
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
              Belum ada komponen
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
              Produk ini belum memiliki
              material atau komponen yang
              terdaftar.
            </p>
          </div>
        ) : (
          <>
            {/* ============================================================
                DESKTOP TABLE
            ============================================================ */}

            <div
              className="
                hidden
                overflow-hidden
                rounded-2xl
                border
                border-[var(--border-soft)]
                md:block
              "
            >
              <div
                className="
                  overflow-x-auto
                "
              >
                <table className="w-full min-w-[760px]">
                  <thead>
                    <tr
                      className="
                        border-b
                        border-[var(--border-soft)]
                        bg-[var(--surface-soft)]
                      "
                    >
                      <th
                        className="
                          px-4
                          py-3
                          text-left
                          text-[10px]
                          font-semibold
                          uppercase
                          tracking-[0.08em]
                          text-[var(--text-soft)]
                        "
                      >
                        Komponen
                      </th>

                      <th
                        className="
                          px-4
                          py-3
                          text-right
                          text-[10px]
                          font-semibold
                          uppercase
                          tracking-[0.08em]
                          text-[var(--text-soft)]
                        "
                      >
                        Kuantitas
                      </th>

                      <th
                        className="
                          px-4
                          py-3
                          text-left
                          text-[10px]
                          font-semibold
                          uppercase
                          tracking-[0.08em]
                          text-[var(--text-soft)]
                        "
                      >
                        Satuan
                      </th>

                      <th
                        className="
                          px-4
                          py-3
                          text-right
                          text-[10px]
                          font-semibold
                          uppercase
                          tracking-[0.08em]
                          text-[var(--text-soft)]
                        "
                      >
                        Harga / Unit
                      </th>

                      <th
                        className="
                          px-4
                          py-3
                          text-right
                          text-[10px]
                          font-semibold
                          uppercase
                          tracking-[0.08em]
                          text-[var(--text-soft)]
                        "
                      >
                        Total
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {components.map(
                      (component, index) => (
                        <ComponentRow
                          key={
                            component.id ||
                            `${component.product_id}-${component.variant_id}-${index}`
                          }
                          component={component}
                        />
                      ),
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* ============================================================
                MOBILE LIST
            ============================================================ */}

            <div
              className="
                space-y-3
                md:hidden
              "
            >
              {components.map(
                (component, index) => (
                  <ComponentMobileCard
                    key={
                      component.id ||
                      `${component.product_id}-${component.variant_id}-${index}`
                    }
                    component={component}
                  />
                ),
              )}
            </div>
          </>
        )}

        {/* ============================================================
            SUBTOTAL
        ============================================================ */}

        {components.length > 0 && (
          <div
            className="
              flex
              flex-col
              gap-3
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              p-4
              sm:flex-row
              sm:items-center
              sm:justify-between
            "
          >
            <div className="flex items-center gap-3">
              <IconWrapper
                icon={Calculator}
                variant="primary"
                size={17}
                className="
                  h-9
                  w-9
                  rounded-xl
                "
              />

              <div>
                <p
                  className="
                    text-[10px]
                    font-medium
                    uppercase
                    tracking-[0.08em]
                    text-[var(--text-soft)]
                  "
                >
                  Subtotal Komponen
                </p>

                <p
                  className="
                    mt-1
                    text-xs
                    text-[var(--text-soft)]
                  "
                >
                  Total biaya material
                </p>
              </div>
            </div>

            <p
              className="
                text-lg
                font-bold
                text-[var(--fg)]
                sm:text-right
              "
            >
              {formatCurrency(subtotal)}
            </p>
          </div>
        )}
      </div>
    </GlassCard>
  );
}

/* ============================================================
   DESKTOP ROW
============================================================ */

function ComponentRow({
  component,
}: {
  component: AssembledProductComponent;
}) {
  const total = calculateComponentTotal(
    component,
  );

  return (
    <tr
      className="
        border-b
        border-[var(--border-soft)]
        last:border-b-0
      "
    >
      <td className="px-4 py-4">
        <div className="flex items-center gap-3">
          <IconWrapper
            icon={Package}
            variant="primary"
            size={16}
            className="
              h-9
              w-9
              shrink-0
              rounded-xl
            "
          />

          <div className="min-w-0">
            <p
              className="
                break-words
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              {getComponentDisplayName(
                component,
              )}
            </p>

            {component.variant_name && (
              <p
                className="
                  mt-0.5
                  text-xs
                  text-[var(--text-soft)]
                "
              >
                Varian:{" "}
                {component.variant_name}
              </p>
            )}
          </div>
        </div>
      </td>

      <td
        className="
          px-4
          py-4
          text-right
          text-sm
          font-medium
          text-[var(--fg)]
        "
      >
        {formatNumber(component.quantity)}
      </td>

      <td
        className="
          px-4
          py-4
          text-sm
          text-[var(--text-soft)]
        "
      >
        {component.unit_name || "-"}
      </td>

      <td
        className="
          px-4
          py-4
          text-right
          text-sm
          text-[var(--fg)]
        "
      >
        {formatCurrency(
          component.cost_per_unit,
        )}
      </td>

      <td
        className="
          px-4
          py-4
          text-right
          text-sm
          font-bold
          text-[var(--fg)]
        "
      >
        {formatCurrency(total)}
      </td>
    </tr>
  );
}

/* ============================================================
   MOBILE CARD
============================================================ */

function ComponentMobileCard({
  component,
}: {
  component: AssembledProductComponent;
}) {
  const total = calculateComponentTotal(
    component,
  );

  return (
    <div
      className="
        rounded-2xl
        border
        border-[var(--border-soft)]
        bg-[var(--surface-soft)]
        p-4
      "
    >
      <div className="flex items-start gap-3">
        <IconWrapper
          icon={Package}
          variant="primary"
          size={16}
          className="
            h-9
            w-9
            shrink-0
            rounded-xl
          "
        />

        <div className="min-w-0 flex-1">
          <p
            className="
              break-words
              text-sm
              font-semibold
              text-[var(--fg)]
            "
          >
            {getComponentDisplayName(
              component,
            )}
          </p>

          {component.variant_name && (
            <p
              className="
                mt-0.5
                text-xs
                text-[var(--text-soft)]
              "
            >
              Varian:{" "}
              {component.variant_name}
            </p>
          )}
        </div>
      </div>

      <div
        className="
          mt-4
          grid
          grid-cols-2
          gap-3
          border-t
          border-[var(--border-soft)]
          pt-4
        "
      >
        <MobileValue
          label="Kuantitas"
          value={`${formatNumber(component.quantity)}${
            component.unit_name
              ? ` ${component.unit_name}`
              : ""
          }`}
        />

        <MobileValue
          label="Harga / Unit"
          value={formatCurrency(
            component.cost_per_unit,
          )}
        />

        <div className="col-span-2">
          <MobileValue
            label="Total"
            value={formatCurrency(total)}
            strong
          />
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   MOBILE VALUE
============================================================ */

function MobileValue({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div>
      <p
        className="
          text-[10px]
          font-medium
          uppercase
          tracking-[0.08em]
          text-[var(--text-soft)]
        "
      >
        {label}
      </p>

      <p
        className={`
          mt-1
          text-sm
          text-[var(--fg)]
          ${strong ? "font-bold" : "font-medium"}
        `}
      >
        {value}
      </p>
    </div>
  );
}