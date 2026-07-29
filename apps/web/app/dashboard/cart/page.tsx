//==============================================
// D:\aruna\apps\web\app\dashboard\cart\page.tsx
//==============================================

"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import EmptyState from "@/components/ui/common/EmptyState";
import { Trash2, Plus, Minus } from "lucide-react";

type CartItem = {
  id: string;
  product_name?: string;
  price_snapshot: number;
  qty: number;
  subtotal: number;
};

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCart = async () => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/cart`, {
      credentials: "include",
    });
    const data = await res.json();
    setItems(data?.items || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const updateQty = async (id: string, qty: number) => {
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/cart/item/${id}`, {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ qty }),
    });
    fetchCart();
  };

  const removeItem = async (id: string) => {
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/cart/item/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    fetchCart();
  };

  const total = items.reduce((sum, i) => sum + Number(i.subtotal), 0);

  if (loading)
    return <EmptyState title="Memuat Keranjang" description="Menyiapkan produk Anda..." />;

  if (!items.length)
    return <EmptyState title="Keranjang Kosong" description="Tambahkan produk ke keranjang dulu" />;

  return (
    <div className="max-w-[1536px] mx-auto px-8 space-y-8">
      <PageHeader title="Keranjang Belanja" subtitle="Daftar produk yang akan Anda beli" />

      <div className="grid lg:grid-cols-[2fr_1fr] gap-8">

        {/* ================= ITEM LIST ================= */}
        <GlassCard className="p-6 space-y-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-6 border-b dark:border-neutral-800 pb-4"
            >
              <div className="flex-1">
                <h4 className="font-semibold text-sm">
                  {item.product_name || "Produk"}
                </h4>
                <p className="text-xs text-neutral-500">
                  Rp {Number(item.price_snapshot).toLocaleString()}
                </p>
              </div>

              {/* QTY CONTROL */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => updateQty(item.id, Math.max(1, item.qty - 1))}
                  className="p-2 rounded-lg bg-gray-100 dark:bg-neutral-800"
                >
                  <Minus size={14} />
                </button>

                <span className="w-8 text-center font-semibold">{item.qty}</span>

                <button
                  onClick={() => updateQty(item.id, item.qty + 1)}
                  className="p-2 rounded-lg bg-gray-100 dark:bg-neutral-800"
                >
                  <Plus size={14} />
                </button>
              </div>

              {/* SUBTOTAL */}
              <div className="w-28 text-right font-semibold text-sm">
                Rp {Number(item.subtotal).toLocaleString()}
              </div>

              {/* DELETE */}
              <button
                onClick={() => removeItem(item.id)}
                className="text-red-500 hover:text-red-600"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </GlassCard>

        {/* ================= SUMMARY ================= */}
        <GlassCard className="p-6 space-y-6 h-fit">
          <h3 className="text-lg font-bold">Ringkasan Belanja</h3>

          <div className="flex justify-between text-sm">
            <span>Total Item</span>
            <span>{items.length}</span>
          </div>

          <div className="flex justify-between font-bold text-lg border-t pt-4 dark:border-neutral-800">
            <span>Total</span>
            <span>Rp {total.toLocaleString()}</span>
          </div>

          <ActionButton
            variant="primary"
            className="w-full"
            onClick={() => (window.location.href = "/checkout")}
          >
            Lanjut ke Checkout
          </ActionButton>
        </GlassCard>

      </div>
    </div>
  );
}
