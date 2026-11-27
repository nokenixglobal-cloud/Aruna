"use client";

//======================================================
// apps\web\shared\unit-features\penjualan\layouts\PosLayout.tsx
//======================================================

import { useMemo, useState } from "react";
import { LayoutGrid, List, Sparkles } from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import { useTheme } from "@/components/ui/theme";

import ProductGrid from "../components/ProductGrid";
import ProductList from "../components/ProductList";
import ProductSearch from "../components/ProductSearch";
import PosHeader from "../components/PosHeader";
import CartTable from "../components/CartTable";
import TotalsSection from "../components/TotalsSection";
import CustomerInfoForm from "../components/CustomerInfoForm";
import { PaymentModal } from "../components/payment";
import PosActionFooter from "./PosActionFooter";

import useCart from "../hooks/useCart";
import useCustomer from "../hooks/useCustomer";
import usePayment from "../hooks/usePayment";
import useCheckout from "../hooks/useCheckout";
import usePendingOrders from "../hooks/usePendingOrders";
import usePosSettings from "../hooks/usePosSettings";

import type { Product } from "../types/product";
import type { PenjualanMode } from "../pages/PenjualanPage";

//======================================================
// PROPS
//======================================================

interface PosLayoutProps {
  mode: PenjualanMode;
  entityId: string;
  products: Product[];
}

//======================================================
// COMPONENT
//======================================================

export default function PosLayout({
  mode,
  entityId,
  products,
}: PosLayoutProps) {
  const { palette } = useTheme();

  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const { settings } = usePosSettings({ mode, entityId });
  const { orders } = usePendingOrders({ mode, entityId });

  const {
    customer,
    setCustomer,
    orderDp,
    sourceOrderId,
    selectOrder,
    resetCustomer,
  } = useCustomer();

  const {
    cart,
    addToCart,
    updateQty,
    updateUnit,
    removeItem,
    replaceCart,
    clearCart,
    subtotal,
    discount,
    tax,
    service,
    grandTotal,
  } = useCart({ products, settings });

  const payment = usePayment({
    total: grandTotal,
    dpInitial: orderDp,
  });

  const checkout = useCheckout({ mode, entityId });

  //====================================================
  // FILTER PRODUCTS
  //====================================================

  const filteredProducts = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) {
      return products;
    }

    return products.filter((product) =>
      product.name?.toLowerCase().includes(keyword),
    );
  }, [products, search]);

  //====================================================
  // ORDER
  //====================================================

const handleSelectOrder = (order: any) => {
  console.log(
    "ORDER YANG DIPILIH:",
    JSON.stringify(order, null, 2),
  );

  const cartItems = selectOrder(order);

  console.log(
    "CART HASIL MAPPING:",
    JSON.stringify(cartItems, null, 2),
  );

  replaceCart(cartItems);
};

  //====================================================
  // CHECKOUT
  //====================================================

console.log(
  "CHECKOUT ITEMS:",
  JSON.stringify(
    cart.map((item) => ({
      id: item.id,
      product_id: item.product_id,
      variant_id: item.variant_id,
      assembled_id: item.assembled_id,
      name: item.name,
      qty: item.qty,
      unit: item.unit,
      price: item.price,
    })),
    null,
    2,
  ),
);
  
  const handleCheckout = async (
    paymentData: any,
    cashAccountId?: string | null,
  ) => {
    try {
      await checkout.checkout({
        customer,
        payment: paymentData,
        cash_account_id: cashAccountId,
        order_id: sourceOrderId,
        warehouse_id: cart[0]?.warehouse_id ?? null,
        totals: {
          subtotal,
          discount,
          tax,
          service,
          grand_total: grandTotal,
        },
        items: cart.map((item) => ({
          product_id: item.product_id ?? null,
          variant_id: item.variant_id ?? null,
          assembled_id: item.assembled_id ?? null,
          warehouse_id: item.warehouse_id ?? null,
          name: item.name,
          qty: item.qty,
          ...(item.unit ? { unit_id: item.unit } : {}),
          price: item.price,
          subtotal: item.qty * item.price,
        })),
      });

      // Checkout sukses.
      // Reset halaman UTAMA baru dilakukan setelah user klik OK
      return {
        success: true,
        payment: paymentData,
      };
    } catch (error: any) {
      return {
        success: false,
        message:
          error?.message ??
          "Pembayaran gagal.",
      };
    }
  };

  //====================================================
  // FINISH PAYMENT
  //====================================================

  const handlePaymentFinish = () => {
    clearCart();
    resetCustomer();
    payment.reset();
    payment.setOpen(false);
  };

  //====================================================
  // RENDER
  //====================================================

  return (
    <div className="relative space-y-5 px-2 pb-28 pt-5 text-[var(--fg)]">
      {/* =================================================
          PAGE AMBIENT
      ================================================= */}

      <div
        aria-hidden="true"
        className="pointer-events-none fixed -right-40 -top-40 z-0 h-96 w-96 rounded-full opacity-[0.035] blur-3xl"
        style={{ background: palette.primary }}
      />

      {/* =================================================
          MAIN POS GRID
      ================================================= */}

      <div className="relative z-10 grid flex-1 grid-cols-1 gap-5 overflow-hidden xl:grid-cols-2">
        {/* =================================================
            LEFT
        ================================================= */}

        <div className="flex flex-col gap-4 overflow-hidden">
          {/* CUSTOMER */}

          <GlassCard>
            <CustomerInfoForm
              customer={customer}
              onChange={setCustomer}
              unitUuid={mode === "UNIT" ? entityId : undefined}
              pendingOrders={orders}
              onSelectOrder={handleSelectOrder}
              showOrderSearch
            />
          </GlassCard>

          {/* PRODUCTS */}

          <GlassCard className="flex flex-1 flex-col overflow-hidden">
            {/* Product toolbar */}

            <div className="sticky top-0 z-10 border-b border-[var(--border-soft)] bg-[var(--card)]/90 pb-3 backdrop-blur-xl">
              <div className="flex items-center gap-2">
                {/* Search */}

                <div className="min-w-0 flex-1">
                  <ProductSearch value={search} onChange={setSearch} />
                </div>

                {/* View switcher */}

                <div className="flex shrink-0 items-center gap-1 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-1">
                  {/* GRID */}

                  <button
                    type="button"
                    aria-label="Tampilan grid"
                    aria-pressed={viewMode === "grid"}
                    onClick={() => setViewMode("grid")}
                    className="flex h-8 w-8 items-center justify-center rounded-lg transition-all"
                    style={
                      viewMode === "grid"
                        ? {
                            background: palette.primary,
                            color: palette.primaryForeground,
                            boxShadow: `0 4px 12px ${palette.primary}25`,
                          }
                        : undefined
                    }
                  >
                    <LayoutGrid size={15} />
                  </button>

                  {/* LIST */}

                  <button
                    type="button"
                    aria-label="Tampilan list"
                    aria-pressed={viewMode === "list"}
                    onClick={() => setViewMode("list")}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-soft)] transition-all hover:text-[var(--primary)]"
                    style={
                      viewMode === "list"
                        ? {
                            background: palette.primary,
                            color: palette.primaryForeground,
                            boxShadow: `0 4px 12px ${palette.primary}25`,
                          }
                        : undefined
                    }
                  >
                    <List size={15} />
                  </button>
                </div>
              </div>
            </div>

            {/* Product content */}

            <div className="flex-1 overflow-y-auto pr-1 pt-3 scrollbar-thin">
              {viewMode === "grid" ? (
                <ProductGrid
                  products={filteredProducts}
                  onSelectProduct={addToCart}
                />
              ) : (
                <ProductList
                  products={filteredProducts}
                  onSelectProduct={addToCart}
                />
              )}
            </div>
          </GlassCard>
        </div>

        {/* =================================================
            RIGHT
        ================================================= */}

        <div className="flex flex-col gap-4 overflow-hidden">
          {/* POS HEADER */}

          <GlassCard>
            <PosHeader customer={customer} grandTotal={grandTotal} />
          </GlassCard>

          {/* CART */}

          <GlassCard className="flex flex-1 flex-col overflow-hidden">
            {/* Cart header */}

            <div className="flex shrink-0 items-center justify-between border-b border-[var(--border-soft)] pb-3">
              <div className="flex items-center gap-2">
                <div
                  className="flex h-7 w-7 items-center justify-center rounded-lg"
                  style={{
                    background: `${palette.primary}12`,
                    color: palette.primary,
                  }}
                >
                  <Sparkles size={13} />
                </div>

                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--fg)]">
                  Keranjang
                </span>
              </div>

              <span className="text-[9px] font-medium text-[var(--text-soft)]">
                {cart.length} item
              </span>
            </div>

            {/* Cart content */}

            <div className="flex-1 overflow-y-auto pr-1 pt-3 scrollbar-thin">
              <CartTable
                items={cart.map((item) => ({
                  name: item.name,
                  qty: item.qty,
                  unit: item.unit,
                  price: item.price,
                  units: item.units,
                  onQtyChange: (value: number) =>
                    updateQty(item.id, value),
                  onUnitChange: (unitId: string) =>
                    updateUnit(item.id, unitId),
                  onRemove: () => removeItem(item.id),
                }))}
              />
            </div>

            {/* Totals */}

            <div className="shrink-0 border-t border-[var(--border-soft)] pt-3">
              <TotalsSection
                subtotal={subtotal}
                discount={discount}
                tax={tax}
                serviceFee={service}
                total={grandTotal}
                taxRate={settings.taxRate}
                serviceRate={settings.serviceRate}
              />
            </div>
          </GlassCard>
        </div>
      </div>

      {/* =================================================
          ACTION FOOTER
      ================================================= */}

      <PosActionFooter
        total={grandTotal}
        onPrint={() => {}}
        onInvoice={() => {}}
        onPay={() => payment.setOpen(true)}
      />

      {/* =================================================
          PAYMENT MODAL
      ================================================= */}

      <PaymentModal
        open={payment.open}
        mode={mode}
        entityId={entityId}
        onClose={() => payment.setOpen(false)}
        onPaymentFinish={handlePaymentFinish}
        total={grandTotal}
        dpInitial={orderDp}
        creditLimit={customer.credit_limit ?? 0}
        qr={payment.qr}
        loadingQr={payment.loadingQr}
        onGenerateQr={(payMode, amount) =>
          payment.generateQr(payMode, amount)
        }
        onCheckPaymentStatus={payment.checkPaymentStatus}
        onSubmit={handleCheckout}
      />
    </div>
  );
}

