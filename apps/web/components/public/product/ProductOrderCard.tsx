//========================================================
// apps\web\components\public\product\ProductOrderCard.tsx
//========================================================

"use client";

import { useMemo, useState } from "react";
import ActionButton from "@/components/ui/buttons/ActionButton";

type Props = {
  product?: any;
  selectedVariant?: any;
  onVariantChange?: (variant: any) => void;
};

export default function ProductOrderCard({ product, selectedVariant, onVariantChange }: Props) {
  const [qty, setQty] = useState(1);

  const variants = product?.variants || [];
  const active = selectedVariant || variants?.[0] || null;

  const price = Number(
    active?.price || product?.price || product?.selling_price || product?.min_price || 0
  );

  const stock = Number(active?.stock || product?.stock || 99);

  const subtotal = useMemo(() => qty * price, [qty, price]);

  const increase = () => setQty((q) => Math.min(q + 1, stock));
  const decrease = () => setQty((q) => Math.max(q - 1, 1));

  return (
    <div className="rounded-3xl border bg-white shadow-sm p-6 space-y-5 sticky top-24">
      <div>
        <h3 className="text-xl font-bold">Atur Pesanan</h3>
        <p className="text-sm text-gray-500 mt-1">Panel transaksi cepat</p>
      </div>

      {variants.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-semibold">Pilih Varian</p>
          <div className="grid gap-2">
            {variants.map((item: any) => {
              const isActive = active?.id === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onVariantChange?.(item)}
                  className={`w-full text-left px-4 py-3 rounded-2xl border transition ${
                    isActive
                      ? "border-emerald-600 bg-emerald-50"
                      : "hover:border-gray-400"
                  }`}
                >
                  <div className="font-medium">
                    {item?.attributes?.dimensi || item?.name}
                  </div>
                  <div className="text-sm text-gray-500 mt-1">
                    Rp {Number(item?.price || 0).toLocaleString("id-ID")}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="space-y-2">
        <p className="text-sm font-semibold">Jumlah</p>
        <div className="flex items-center gap-3">
          <button
            onClick={decrease}
            className="w-10 h-10 rounded-xl border text-lg"
          >
            -
          </button>

          <div className="min-w-[70px] text-center font-bold text-lg">
            {qty}
          </div>

          <button
            onClick={increase}
            className="w-10 h-10 rounded-xl border text-lg"
          >
            +
          </button>
        </div>
        <p className="text-xs text-gray-500">Stok tersedia: {stock}</p>
      </div>

      <div className="rounded-2xl bg-gray-50 border p-4 space-y-3">
        <div className="flex justify-between text-sm">
          <span>Harga</span>
          <span>Rp {price.toLocaleString("id-ID")}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span>Qty</span>
          <span>{qty}</span>
        </div>
        <div className="border-t pt-3 flex justify-between font-bold text-lg">
          <span>Subtotal</span>
          <span className="text-emerald-600">
            Rp {subtotal.toLocaleString("id-ID")}
          </span>
        </div>
      </div>

      <div className="grid gap-3">
        <ActionButton variant="primary" size="lg">
          Beli Sekarang
        </ActionButton>
        <ActionButton variant="outline" size="lg">
          + Keranjang
        </ActionButton>
        <ActionButton variant="ghost" size="lg">
          Chat Penjual
        </ActionButton>
      </div>

      <div className="text-xs text-gray-500 leading-6">
        ✔ Transaksi Aman <br />
        ✔ Dukungan Penjual <br />
        ✔ Produk Terverifikasi
      </div>
    </div>
  );
}
