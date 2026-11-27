//========================================================
// apps/web/components/public/product/ProductOrderCard.tsx
//========================================================

"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import ActionButton from "@/components/ui/buttons/ActionButton";
import { MessageCircle, ShoppingBag, ShoppingCart } from "lucide-react";
import DynamicCalculatorForm, { type DynamicCalculatorValues } from "@/shared/unit-features/pesanan/components/DynamicCalculatorForm";
import { calculate, getCalculationType, getResultUnit, isAreaType, isLengthType, isVolumeType } from "@/lib/order-engine";
import { authHeaders } from "@/shared/marketplace/checkout/services/checkoutService";
import { CHECKOUT_SELECTION_KEY, CHECKOUT_API } from "@/shared/marketplace/checkout/utils/checkout.utils";

type Props = {
  product?: any;
  selectedVariant?: any;
  onVariantChange?: (variant: any) => void;
  quantity?: number;
  onQuantityChange?: (quantity: number) => void;
  layout?: "sidebar" | "embedded";
  price?: number;
};

export default function ProductOrderCard({
  product,
  selectedVariant,
  onVariantChange,
  quantity,
  onQuantityChange,
  layout,
  price: displayPrice,
}: Props) {
  const router = useRouter();
  const [localQuantity, setLocalQuantity] = useState(1);
  const [busyAction, setBusyAction] = useState<"cart" | "buy" | "chat" | null>(null);
  const [actionMessage, setActionMessage] = useState("");
  const [actionFailed, setActionFailed] = useState(false);
  const [dimensions, setDimensions] = useState<DynamicCalculatorValues>({
    width: 0,
    height: 0,
    depth: 0,
    qty: quantity ?? 1,
  });

  const variants = Array.isArray(product?.variants) ? product.variants : [];
  const activeVariant = selectedVariant || variants[0] || null;
  const currentQuantity = quantity ?? localQuantity;
  const unitPrice = Number(
    displayPrice ?? activeVariant?.price ?? product?.price ?? product?.selling_price ?? product?.min_price ?? 0,
  );
  const baseUnit = (Array.isArray(product?.units) ? product.units : []).find((item: any) => item?.is_base) || product?.base_unit || product?.units?.[0];
  const pricingUnitSymbol = String(product?.pricing_unit_symbol || product?.unit_symbol || baseUnit?.symbol || product?.unit || "").trim();
  const pricingUnitName = String(product?.pricing_unit_name || baseUnit?.name || pricingUnitSymbol || "satuan").trim();
  const calculationProduct = {
    ...(product ?? {}),
    ...(activeVariant ?? {}),
    id: String(product?.id ?? activeVariant?.product_id ?? ""),
    price: unitPrice,
    pricing_unit_name: pricingUnitName,
    pricing_unit_symbol: pricingUnitSymbol,
    unit_name: pricingUnitName,
    unitName: pricingUnitName,
    unit_symbol: pricingUnitSymbol,
    unit: pricingUnitSymbol || pricingUnitName,
  };
  const calculationType = getCalculationType(calculationProduct as any);
  const isDimensionalProduct =
    isAreaType(calculationType) ||
    isVolumeType(calculationType) ||
    isLengthType(calculationType);
  const pricingUnitLabel = isDimensionalProduct ? getResultUnit(calculationProduct as any) : (pricingUnitSymbol || pricingUnitName);
  const tenantId = product?.tenant_id ? String(product.tenant_id) : null;
  const unitUuid = product?.unit_uuid ? String(product.unit_uuid) : null;
  const calculatorMode = unitUuid ? "UNIT" : "TENANT";
  const calculatorEntityId = unitUuid || tenantId || String(product?.id ?? "");
  const calculation = useMemo(
    () => calculate(calculationProduct as any, dimensions),
    [product, activeVariant, unitPrice, dimensions],
  );

  const requireBuyerSession = () => {
    if (typeof window === "undefined") return false;
    if (authHeaders().Authorization) return true;

    const redirect = `${window.location.pathname}${window.location.search}`;
    router.push(`/login?redirect=${encodeURIComponent(redirect)}`);
    return false;
  };
  const stockValue = activeVariant?.stock ?? product?.stock;
  const stock = stockValue === null || stockValue === undefined ? 99 : Math.max(0, Number(stockValue) || 0);
  const subtotal = isDimensionalProduct
    ? Number(calculation.price ?? 0)
    : currentQuantity * unitPrice;

  const changeQuantity = (next: number) => {
    const safeNext = Math.min(Math.max(1, next), Math.max(1, stock));
    if (onQuantityChange) onQuantityChange(safeNext);
    else setLocalQuantity(safeNext);
  };

  const addToCart = async (checkoutNow: boolean) => {
    if (busyAction) return;
    if (!requireBuyerSession()) return;
    setBusyAction(checkoutNow ? "buy" : "cart");
    setActionMessage("");
    setActionFailed(false);
    try {
      const isAssembled = product?.product_source === "ASSEMBLED";
      const safeQty = Math.max(1, Math.floor(Number(isDimensionalProduct ? dimensions.qty : currentQuantity) || 1));
      const payload = isAssembled
        ? {
            product_type: "assembled",
            assembled_id: String(product?.id ?? ""),
            qty: safeQty,
            assembled_spec: {
              width: Number(dimensions.width || 0),
              height: Number(dimensions.height || 0),
              depth: Number(dimensions.depth || 0),
              unit: pricingUnitSymbol,
              qty: safeQty,
            },
          }
        : {
            product_type: "product",
            product_id: String(product?.id ?? ""),
            product_variant_id: activeVariant?.id || undefined,
            qty: safeQty,
          };

      const response = await fetch(`${CHECKOUT_API}/cart/add`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        const message = result?.message;
        throw new Error(Array.isArray(message) ? message.join(", ") : message || "Produk gagal ditambahkan ke keranjang.");
      }

      window.dispatchEvent(new Event("cart:updated"));
      if (checkoutNow) {
        const cartResponse = await fetch(`${CHECKOUT_API}/cart`, {
          credentials: "include",
          cache: "no-store",
          headers: authHeaders(),
        });
        const cart = cartResponse.ok ? await cartResponse.json().catch(() => null) : null;
        const addedLine = (Array.isArray(cart?.items) ? cart.items : []).find((item: any) => item.id === result?.id);
        if (addedLine?.cart_id) {
          sessionStorage.setItem(CHECKOUT_SELECTION_KEY, JSON.stringify([{ cart_id: addedLine.cart_id, item_ids: [addedLine.id] }]));
          router.push("/buyer/checkout");
        } else {
          router.push("/buyer/cart");
        }
        return;
      }
      setActionMessage("Produk berhasil ditambahkan ke keranjang.");
    } catch (error) {
      setActionFailed(true);
      setActionMessage(error instanceof Error ? error.message : "Produk gagal ditambahkan ke keranjang.");
    } finally {
      setBusyAction(null);
    }
  };

  const openProductChat = async () => {
    if (busyAction) return;
    if (!requireBuyerSession()) return;
    setBusyAction("chat");
    setActionMessage("");
    setActionFailed(false);
    try {
      const response = await fetch("/api/chat/conversations", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: String(product?.id ?? ""),
          product_source: product?.product_source === "ASSEMBLED" ? "ASSEMBLED" : "PRODUCT",
        }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        const message = result?.message;
        throw new Error(Array.isArray(message) ? message.join(", ") : message || "Chat dengan penjual gagal dibuka.");
      }
      const conversationId = result?.conversation?.id;
      if (!conversationId) throw new Error("Percakapan berhasil dibuat, tetapi ID chat tidak ditemukan.");
      router.push(`/buyer/chat?conversationId=${encodeURIComponent(conversationId)}`);
    } catch (error) {
      setActionFailed(true);
      setActionMessage(error instanceof Error ? error.message : "Chat dengan penjual gagal dibuka.");
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div className={layout === "embedded" ? "space-y-3 text-[var(--fg)]" : "sticky top-24 space-y-4 rounded-[28px] border border-[var(--border-soft)] bg-[var(--card)] p-5 text-[var(--fg)] shadow-xl transition-colors duration-300"}>
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]">
          <ShoppingBag size={19} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h3 className="text-base font-extrabold leading-5 text-[var(--fg)]">Atur Pesanan</h3>
          <p className="mt-0.5 text-xs text-[var(--text-soft)]">Pilih varian dan jumlah yang diinginkan.</p>
        </div>
      </div>

      {variants.length > 0 && (
        <section className="space-y-2">
          <p className="text-xs font-bold text-[var(--fg)]">Pilih varian</p>
          <div className="grid grid-cols-2 gap-2">
            {variants.map((item: any) => {
              const isActive = activeVariant?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onVariantChange?.(item);
                    setDimensions({ width: 0, height: 0, depth: 0, qty: 1 });
                  }}
                  className={`flex min-w-0 items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition ${isActive ? "border-[var(--brand-primary)] bg-[var(--brand-primary-soft)] ring-1 ring-[var(--brand-primary)]/20" : "border-[var(--border-soft)] bg-[var(--card)] hover:border-[var(--brand-primary)]/50"}`}
                >
                  <span className="truncate text-xs font-semibold text-[var(--fg)]">{item?.attributes?.dimensi || item?.name}</span>
                  <span className="shrink-0 text-[10px] font-bold text-[var(--brand-primary)]">Rp {Number(item?.price || 0).toLocaleString("id-ID")}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {isDimensionalProduct ? (
        <section className="space-y-3 rounded-2xl border-2 border-[var(--brand-primary)]/35 bg-[var(--brand-primary-soft)]/30 p-4 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><ShoppingBag size={15} /></span>
            <div>
              <h4 className="text-xs font-bold text-[var(--fg)]">Hitung ukuran pesanan</h4>
              <p className="text-[10px] text-[var(--text-soft)]">Masukkan dimensi untuk menghitung total otomatis.</p>
            </div>
          </div>
          <DynamicCalculatorForm
            mode={calculatorMode}
            entityId={calculatorEntityId}
            tenantId={tenantId}
            unitUuid={unitUuid}
            product={calculationProduct as any}
            values={dimensions}
            onChange={(nextValues) => {
              setDimensions(nextValues);
              const nextQuantity = Number(nextValues.qty ?? 0);
              if (nextQuantity > 0 && nextQuantity !== currentQuantity) {
                onQuantityChange?.(nextQuantity);
              }
            }}
          />
        </section>
      ) : (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--brand-primary)]/20 bg-[var(--brand-primary-soft)]/25 px-3.5 py-3 shadow-sm">
          <div className="min-w-0">
            <p className="text-xs font-bold text-[var(--fg)]">Jumlah</p>
            <p className="mt-0.5 text-[10px] text-[var(--text-soft)]">Stok tersedia: {stock} {pricingUnitLabel}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--card)] p-1">
            <button type="button" onClick={() => changeQuantity(currentQuantity - 1)} aria-label="Kurangi jumlah" className="grid h-7 w-7 place-items-center rounded-lg text-[var(--text-soft)] transition hover:bg-[var(--brand-primary-soft)] hover:text-[var(--brand-primary)]">−</button>
            <span className="min-w-7 text-center text-sm font-bold text-[var(--fg)]">{currentQuantity}</span>
            <button type="button" onClick={() => changeQuantity(currentQuantity + 1)} aria-label="Tambah jumlah" className="grid h-7 w-7 place-items-center rounded-lg text-[var(--text-soft)] transition hover:bg-[var(--brand-primary-soft)] hover:text-[var(--brand-primary)]">+</button>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between gap-3 rounded-2xl bg-[var(--brand-primary-soft)]/70 px-4 py-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--text-soft)]">{isDimensionalProduct ? "Estimasi total berdasarkan ukuran" : `Subtotal · ${currentQuantity} ${pricingUnitLabel}`}</p>
          <p className="mt-0.5 text-xs text-[var(--text-soft)]">Belum termasuk ongkos kirim</p>
        </div>
        <strong className="shrink-0 text-base font-extrabold tracking-tight text-[var(--brand-primary)]">Rp {subtotal.toLocaleString("id-ID")}</strong>
      </div>

      {actionMessage && <p role={actionFailed ? "alert" : "status"} className={`text-xs ${actionFailed ? "text-[var(--danger)]" : "text-[var(--success)]"}`}>{actionMessage}</p>}
      <div className="grid grid-cols-3 gap-2">
        <ActionButton type="button" variant="primary" size="sm" fullWidth icon={ShoppingBag} loading={busyAction === "buy"} disabled={Boolean(busyAction)} onClick={() => void addToCart(true)} className="min-w-0 whitespace-nowrap px-2 text-[11px]">{product?.product_source === "ASSEMBLED" ? "Ke checkout" : "Beli Sekarang"}</ActionButton>
        <ActionButton type="button" variant="outline" size="sm" fullWidth icon={ShoppingCart} loading={busyAction === "cart"} disabled={Boolean(busyAction)} onClick={() => void addToCart(false)} className="min-w-0 whitespace-nowrap px-2 text-[11px]">Keranjang</ActionButton>
        <ActionButton type="button" variant="ghost" size="sm" fullWidth icon={MessageCircle} loading={busyAction === "chat"} disabled={Boolean(busyAction)} onClick={() => void openProductChat()} className="min-w-0 whitespace-nowrap px-2 text-[11px]">Chat</ActionButton>
      </div>
    </div>
  );
}
