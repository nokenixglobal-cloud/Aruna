//=================================================================
// D:\aruna\apps\web\components\company\units\orders\OrdersPage.tsx
//=================================================================

"use client";

import { useEffect, useMemo, useState, } from "react";
import React from "react";
import { useRouter } from "next/navigation";
import {
  ShoppingCart,
  Plus,
  List,
  LayoutGrid,
  ChevronDown,
  ChevronRight,
  Receipt,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StatusPill from "@/components/ui/common/StatusPill";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import SearchInput from "@/components/ui/forms/SearchInput";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import ActionBar from "@/components/ui/common/ActionBar";
import EmptyState from "@/components/ui/common/EmptyState";
import BaseModal from "@/components/modals/BaseModal";
import TextInput from "@/components/ui/forms/TextInput";

/* ================= TYPES ================= */

type OrderItem = {
  id: string;
  product_name: string;
  qty: number;
  price: number;
  subtotal: number;
};

type Order = {
  id: string;
  code: string;
  customer_name?: string;
  pic_name?: string;
  pickup_date?: string;
  pickup_time?: string;
  total: number;
  status: string;
  payment_status: string;
  production_status: string;
  created_at?: string;
  items?: OrderItem[];
};

/* ================= COMPONENT ================= */

export default function OrdersPage({
  unitId,
  fetchUrl,
  basePath,
}: {
  unitId: string;
  fetchUrl: string;
  basePath: string;
}) {
  const router = useRouter();

  /* ================= STATE ================= */

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [payment, setPayment] = useState("");
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const [sendId, setSendId] = useState<string | null>(null);

  const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [password, setPassword] = useState("");

  /* ================= LOAD ================= */

  const loadOrders = async () => {
    try {
      setLoading(true);

      const res = await fetch(fetchUrl, {
        credentials: "include",
      });

      const json = await res.json();
      const raw = Array.isArray(json)
        ? json
        : json.data || json.orders || json.items || [];

      // ✅ NORMALIZE DATA DARI BE → FE
      const mapped = raw.map((o: any) => ({
        id: o.id,
        code: o.order_number,
        customer_name: o.customer_name || "-",
        pic_name: o.pic_name || "-",
        pickup_date: o.pickup_date || null,
        pickup_time: o.pickup_time || "-",
        total: Number(o.total_amount || 0),
        status: (o.status || "draft").toLowerCase(),
        payment_status: o.payment_status || "unpaid",
        production_status: o.production_status || "queue",
        created_at: o.created_at,

        items: (o.items || []).map((it: any) => ({
          id: it.id,
          product_name: it.name,
          qty: Number(it.quantity || 0),
          price: Number(it.base_price || 0),
          subtotal: Number(it.total_price || 0),
        })),
      }));

      setOrders(mapped);
    } catch (err) {
      console.error("LOAD ORDERS ERROR:", err);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!unitId || !fetchUrl) return;
    loadOrders();
  }, [unitId, fetchUrl]);
  
  /* ================= FILTER ================= */

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      if (search && !o.code.toLowerCase().includes(search.toLowerCase()))
        return false;

      if (status && o.status !== status) return false;
      if (payment && o.payment_status !== payment) return false;

      return true;
    });
  }, [orders, search, status, payment]);

  /* ================= DELETE ================= */

  const handleDelete = async () => {
    if (!deleteId) return;

    await fetch(`${fetchUrl}/${deleteId}`, {
      method: "DELETE",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });

    setDeleteId(null);
    setPassword("");
    loadOrders();
  };

  const handleSendToKasir = async () => {
    if (!sendId) return;

    await fetch(`/api/inventory/orders/${sendId}/send-to-kasir`, {
      method: "PATCH",
      credentials: "include",
    });

    setSendId(null);
    loadOrders();
  };

  /* ================= UI ================= */

  return (
    <div className="px-4 pb-32 space-y-6">

      {/* HEADER */}
      <PageHeader
        title="Orders Management"
        subtitle="Kelola transaksi & pesanan"
        icon={<ShoppingCart size={24} />}
				className="mt-3"         
        actions={
          <ActionButton
            icon={Plus}
            onClick={() =>
              router.push(`${basePath}/create`)
            }
          >
            Buat Pesanan
          </ActionButton>
        }
      />

      {/* FILTER */}
      <ActionBar layout="custom">
        <div className="flex items-center gap-2 w-full">

          {/* SEARCH */}
          <div className="flex-[2] min-w-0">
            <SearchInput
              placeholder="Cari kode order…"
              value={search}
              onChange={setSearch}
            />
          </div>

          {/* STATUS */}
          <div className="flex-[1] min-w-0">
            <SelectDropdown
              placeholder="Status"
              value={status}
              onChange={(v) => setStatus(String(v))}
              options={[
                { label: "Semua", value: "" },
                { label: "Draft", value: "draft" },
                { label: "Diproses", value: "process" },
                { label: "Selesai", value: "done" },
                { label: "Batal", value: "cancel" },
              ]}
            />
          </div>

          {/* PEMBAYARAN */}
          <div className="flex-[1] min-w-0">
            <SelectDropdown
              placeholder="Pembayaran"
              value={payment}
              onChange={(v) => setPayment(String(v))}
              options={[
                { label: "Semua", value: "" },
                { label: "Belum Bayar", value: "unpaid" },
                { label: "Sebagian", value: "partial" },
                { label: "Lunas", value: "paid" },
              ]}
            />
          </div>

          {/* 🔥 VIEW MODE (SERAGAM POS) */}
          <div className="flex items-center gap-1 ml-auto">

            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded-lg ${
                viewMode === "grid"
                  ? "bg-teal-500 text-white"
                  : "bg-muted"
              }`}
            >
              <LayoutGrid size={16} />
            </button>

            <button
              onClick={() => setViewMode("list")}
              className={`p-2 rounded-lg ${
                viewMode === "list"
                  ? "bg-teal-500 text-white"
                  : "bg-muted"
              }`}
            >
              <List size={16} />
            </button>

          </div>

        </div>
      </ActionBar>

      {/* EMPTY */}
      {filtered.length === 0 && !loading && (
        <EmptyState
          icon={<Receipt />}
          title="Belum ada pesanan"
          description="Mulai buat transaksi baru"
        />
      )}

      {/* GRID */}
      {viewMode === "grid" && (
        <div className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(260px,1fr))]">
          {filtered.map((o) => (
            <GlassCard key={o.id} className="p-4 space-y-3">

              <div className="flex justify-between">
                <div className="font-semibold">{o.code}</div>
{o.status === "draft" ? (
  <button onClick={() => setSendId(o.id)}>
    <StatusPill status={o.status} />
  </button>
) : (
  <StatusPill status={o.status} />
)}
              </div>

              <div className="text-sm opacity-70">
                {o.customer_name || "Umum"}
              </div>

              <div className="text-lg font-bold text-emerald-400">
                {formatRupiah(o.total)}
              </div>

              <div className="flex justify-between items-center">
                <div className="text-xs opacity-60">
                  {o.items?.length || 0} item
                </div>

                <RowActionMenu
                  onPreview={() => router.push(`/orders/${o.id}`)}
                  onDelete={() => setDeleteId(o.id)}
                />
              </div>

            </GlassCard>
          ))}
        </div>
      )}

      {/* TABLE */}
      {viewMode === "list" && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-white/10 text-left">
              <tr>
                <th className="py-3 px-3">Aksi</th>
                <th className="py-3 px-3">Order</th>
                <th className="py-3 px-3">Customer</th>
                <th className="py-3 px-3">PIC</th>
                <th className="py-3 px-3">Deadline</th>
                <th className="py-3 px-3">Total</th>
                <th className="py-3 px-3">Pembayaran</th>
                <th className="py-3 px-3">Produksi</th>
                <th className="py-3 px-3">Status</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((o) => {
                const isExpanded = expandedRows[o.id];

                return (
                  <React.Fragment key={o.id}>
                    {/* MAIN ROW */}
<tr className="border-b border-white/5 hover:bg-white/5">

  {/* AKSI */}
  <td className="py-3 px-3">
    <div className="flex items-center gap-2">
      <button
        onClick={() =>
          setExpandedRows((p) => ({
            ...p,
            [o.id]: !p[o.id],
          }))
        }
      >
        {isExpanded ? (
          <ChevronDown size={16} />
        ) : (
          <ChevronRight size={16} />
        )}
      </button>

      <RowActionMenu
        onPreview={() => router.push(`/orders/${o.id}`)}
        onDelete={() => setDeleteId(o.id)}
      />
    </div>
  </td>

  {/* ORDER */}
  <td className="py-3 px-3 font-semibold">
    {o.code}
  </td>

  {/* CUSTOMER */}
  <td className="py-3 px-3">
    {o.customer_name || "-"}
  </td>

  {/* PIC */}
  <td className="py-3 px-3">
    {o.pic_name || "-"}
  </td>

  {/* DEADLINE */}
  <td className="py-3 px-3 text-xs whitespace-nowrap">
    {o.pickup_date
      ? new Date(o.pickup_date)
          .toLocaleDateString("id-ID")
          .replace(/\//g, "-")
      : "-"}{" "}
    ||{" "}
    {o.pickup_time || "-"}
  </td>

  {/* TOTAL */}
  <td className="py-3 px-3 font-semibold text-emerald-400">
    {formatRupiah(o.total)}
  </td>

  {/* PEMBAYARAN */}
  <td className="py-3 px-3">
    <StatusPill status={o.payment_status} />
  </td>

  {/* PRODUKSI */}
  <td className="py-3 px-3">
    <StatusPill status={o.production_status} />
  </td>

  {/* STATUS */}
  <td className="py-3 px-3">
    {o.status === "draft" ? (
      <button onClick={() => setSendId(o.id)}>
        <StatusPill status={o.status} />
      </button>
    ) : (
      <StatusPill status={o.status} />
    )}
  </td>

</tr>

                    {/* EXPANDED ITEMS */}
                    {isExpanded &&
                      (o.items?.length ? (
                        o.items.map((it) => (
                          <tr key={it.id} className="bg-white/5 text-xs">
                            <td className="pl-14 py-2">{it.product_name}</td>
                            <td className="py-2">x{it.qty}</td>
                            <td className="py-2">{formatRupiah(it.price)}</td>
                            <td className="py-2">{formatRupiah(it.subtotal)}</td>
                            <td></td>
                          </tr>
                        ))
                      ) : (
                        <tr className="bg-white/5 text-xs">
                          <td className="pl-14 py-2 text-gray-400" colSpan={5}>
                            Tidak ada item
                          </td>
                        </tr>
                      ))}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* DELETE MODAL */}
      <BaseModal
        open={!!deleteId}
        title="Konfirmasi Hapus Order"
        onClose={() => setDeleteId(null)}
      >
        <TextInput
          type="password"
          label="Password"
          value={password}
          onChange={(v) => setPassword(String(v))}
        />
        <div className="flex justify-end gap-2 mt-4">
          <ActionButton variant="outline" onClick={() => setDeleteId(null)}>
            Batal
          </ActionButton>
          <ActionButton variant="destructive" onClick={handleDelete}>
            Hapus
          </ActionButton>
        </div>
      </BaseModal>
      <BaseModal
        open={!!sendId}
        title="Kirim ke Kasir"
        onClose={() => setSendId(null)}
      >
        <div className="text-sm text-slate-600">
          Apakah draft ini akan dikirim ke kasir?
        </div>

        <div className="flex justify-end gap-2 mt-4">
          <ActionButton
            variant="outline"
            onClick={() => setSendId(null)}
          >
            Batal
          </ActionButton>

          <ActionButton onClick={handleSendToKasir}>
            Kirim Sekarang
          </ActionButton>
        </div>
      </BaseModal>      
    </div>
  );
}

/* ================= HELPER ================= */

function formatRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}