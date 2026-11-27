//==============================================================
//apps\web\shared\unit-features\pesanan\components\OrderEdit.tsx
//==============================================================

"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import GlassCard from "@/components/ui/cards/GlassCard";
import OrderForm from "./OrderForm";
import { useOrders } from "../hooks/Orders.hooks";
import type { OrderMode } from "../types/Orders.types";
import { mapOrderToForm } from "../utils/orders.utils";

type OrderEditProps = {
  mode: OrderMode;
  entityId: string;
  orderId: string;
  basePath: string;
};

export default function OrderEdit({ mode, entityId, orderId, basePath }: OrderEditProps) {
  const router = useRouter();
  const [initialLoading, setInitialLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const {
    form, setForm, handleFormChange, loadOrder, save, loading, errorMessage,
  } = useOrders({
    mode,
    entityId,
    fetchUrl: "/api/inventory/orders?source=dashboard",
    saveUrl: "/api/inventory/orders",
  });

  useEffect(() => {
    let active = true;
    setInitialLoading(true);
    void loadOrder(orderId).then((order) => {
      if (!active) return;
      if (order) setForm(mapOrderToForm(order));
      else setNotFound(true);
      setInitialLoading(false);
    });
    return () => { active = false; };
  }, [loadOrder, orderId, setForm]);

  const updateNested = useCallback((section: "customer" | "pic", field: string, value: string) => {
    setForm((current) => ({
      ...current,
      [section]: { ...current[section], [field]: value },
    }));
  }, [setForm]);

  const handleSave = async () => {
    if (await save(form, orderId)) router.push(`${basePath}/${orderId}/preview`);
  };

  if (initialLoading) {
    return <div className="px-4 py-12 text-center text-sm text-[var(--text-soft)]">Memuat pesanan...</div>;
  }

  if (notFound) {
    return (
      <div className="px-3 py-8 sm:px-4">
        <GlassCard className="p-6 text-center">
          <p className="font-semibold">Pesanan tidak ditemukan</p>
          <button className="mt-3 text-sm text-[var(--brand-primary)]" onClick={() => router.push(basePath)}>Kembali ke daftar pesanan</button>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {errorMessage && (
        <GlassCard className="mx-3 border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-600 sm:mx-4">
          {errorMessage}
        </GlassCard>
      )}
      <OrderForm
        mode={mode}
        loading={loading}
        editId={orderId}
        form={form}
        onClose={() => router.push(basePath)}
        onSave={handleSave}
        onChange={handleFormChange}
        onCustomerChange={(field, value) => updateNested("customer", field, value)}
        onPicChange={(field, value) => updateNested("pic", field, value)}
        onItemsChange={(items) => setForm((current) => ({ ...current, items }))}
        children={
          <div className="space-y-3">
            {form.items.map((item, index) => (
              <div key={`${item.product_id || item.name}-${index}`} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-4">
                <div className="min-w-0">
                  <p className="font-medium">{item.name || "Item pesanan"}</p>
                  <p className="mt-1 text-xs text-[var(--text-soft)]">Qty {item.quantity} · Rp {Number(item.base_price || 0).toLocaleString("id-ID")}/item</p>
                </div>
                <p className="text-sm font-semibold">Rp {Number(item.total_price || 0).toLocaleString("id-ID")}</p>
              </div>
            ))}
            <p className="text-xs text-[var(--text-soft)]">Daftar item dipertahankan saat informasi pesanan disimpan.</p>
          </div>
        }
      />
    </div>
  );
}
