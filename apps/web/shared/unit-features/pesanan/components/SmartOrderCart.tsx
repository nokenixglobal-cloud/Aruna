//===============================================================
// apps\web\shared\unit-features\pesanan\components\SmartOrderCart.tsx
//===============================================================

"use client";

import TotalsOrder from "./TotalsOrder";
import SmartOrderCartItem from "./SmartOrderCartItem";

import type {
  CartItem,
  ExtendedProduct,
  SmartOrderMode,
} from "./SmartOrderBuilder";

// =====================================================
// PROPS
// =====================================================

export type SmartOrderCartProps = {
  mode: SmartOrderMode;

  entityId: string;

  tenantId?: string | null;

  unitUuid?: string | null;

  customer: any;

  cart: CartItem[];

  products: ExtendedProduct[];

  subtotal: number;

  tax: number;

  serviceFee: number;

  total: number;

  taxRate: number;

  serviceRate: number;

  dp: number;

  onDpChange: (
    value: number,
  ) => void;

  onEditItem: (
    item: CartItem,
  ) => void;

  onRemoveItem: (
    id: string,
  ) => void;

  renderMeta: (
    meta:
      | Record<string, any>
      | null
      | undefined,
    product: ExtendedProduct,
  ) => string;
};

// =====================================================
// COMPONENT
// =====================================================

export default function SmartOrderCart({
  mode,
  entityId,
  tenantId,
  unitUuid,
  customer,
  cart,
  products,
  subtotal,
  tax,
  serviceFee,
  total,
  taxRate,
  serviceRate,
  dp,
  onDpChange,
  onEditItem,
  onRemoveItem,
  renderMeta,
}: SmartOrderCartProps) {
  return (
    <div
      className="
        flex
        flex-col
        gap-4
      "
    >
      <div
        className="
          flex
          flex-col
          gap-4
          rounded-2xl
          border
          p-5
          shadow-sm
        "
      >
        {/* =================================================
            CUSTOMER
        ================================================= */}

        <div
          className="
            border-b
            pb-3
          "
        >
          <div
            className="
              text-sm
              font-semibold
              text-[var(--fg)]
            "
          >
            {customer?.name ||
              "-"}
          </div>

          <div
            className="
              text-xs
              text-[var(--text-soft)]
            "
          >
            {customer?.phone ||
              "-"}{" "}
            •{" "}
            {customer?.email ||
              "-"}
          </div>
        </div>

        {/* =================================================
            CART ITEMS
        ================================================= */}

        <div
          className="
            flex
            max-h-[300px]
            flex-col
            gap-2
            overflow-auto
          "
        >
          {cart.map(
            (item) => {
              const product =
                products.find(
                  (
                    candidate,
                  ) =>
                    candidate.id ===
                    item.productId,
                );

              return (
                <SmartOrderCartItem
                  key={item.id}
                  item={item}
                  product={
                    product
                  }
                  onEdit={
                    onEditItem
                  }
                  onRemove={
                    onRemoveItem
                  }
                  renderMeta={
                    renderMeta
                  }
                />
              );
            },
          )}

          {/* =================================================
              EMPTY STATE
          ================================================= */}

          {cart.length ===
            0 && (
            <div
              className="
                py-10
                text-center
                text-[var(--text-soft)]
              "
            >
              Belum ada
              pesanan
            </div>
          )}
        </div>

        {/* =================================================
            TOTAL
        ================================================= */}

        <TotalsOrder
          mode={mode}
          entityId={entityId}
          tenantId={tenantId}
          unitUuid={unitUuid}
          subtotal={subtotal}
          tax={tax}
          serviceFee={serviceFee}
          total={total}
          taxRate={taxRate}
          serviceRate={
            serviceRate
          }
          dp={dp}
          onDpChange={
            onDpChange
          }
        />
      </div>
    </div>
  );
}
