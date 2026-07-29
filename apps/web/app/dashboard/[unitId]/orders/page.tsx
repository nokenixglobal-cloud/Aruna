//====================================================================
// D:\aruna\apps\web\app\dashboard\bidang-usaha\[kode]\orders\page.tsx
//====================================================================
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  Loader2,
  AlertTriangle,
  ShoppingBag,
  User,
} from "lucide-react";

type OrderItem = {
  id: string;
  code: string;
  customer_name: string;
  status: string;
  total?: number;
  created_at?: string;
};

export default function SellerOrdersPage() {
  const { tenantId } = useParams<{ tenantId: string }>();

  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const res = await fetch(`/api/seller/${tenantId}/orders`, {
          credentials: "include",
        });

        if (!res.ok) {
          throw new Error("Gagal memuat data pesanan");
        }

        const data = await res.json();
        setOrders(data || []);
      } catch (err: any) {
        setError(err.message || "Terjadi kesalahan");
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, [tenantId]);

  // =========================
  // LOADING
  // =========================
  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-white">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-400 mb-3" />
        <p className="text-sm text-white/60">
          Memuat pesanan toko...
        </p>
      </div>
    );
  }

  // =========================
  // ERROR
  // =========================
  if (error) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center text-white px-6">
        <AlertTriangle className="w-10 h-10 text-red-400 mb-4" />
        <h2 className="text-lg font-semibold mb-2">
          Gagal memuat pesanan
        </h2>
        <p className="text-sm text-white/60 mb-6">
          {error}
        </p>
        <button
          onClick={() => window.location.reload()}
          className="px-5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 font-medium"
        >
          Coba Lagi
        </button>
      </div>
    );
  }

  // =========================
  // EMPTY STATE
  // =========================
  if (orders.length === 0) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center text-center text-white/60">
        <ShoppingBag className="w-12 h-12 mb-4 text-white/30" />
        <h2 className="text-lg font-semibold text-white mb-1">
          Belum ada pesanan
        </h2>
        <p className="text-sm">
          Pesanan dari pelanggan akan muncul di sini.
        </p>
      </div>
    );
  }

  // =========================
  // MAIN CONTENT
  // =========================
  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div>
        <h1 className="text-2xl font-bold">
          Pesanan
        </h1>
        <p className="text-sm text-white/60 mt-1">
          Daftar pesanan yang masuk ke toko Anda
        </p>
      </div>

      {/* ORDERS LIST */}
      <div className="space-y-3">
        {orders.map((order) => (
          <OrderCard key={order.id} order={order} />
        ))}
      </div>
    </div>
  );
}

// ==================================================
// COMPONENTS
// ==================================================

function OrderCard({ order }: { order: OrderItem }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-4 flex items-center justify-between hover:border-emerald-400/40 transition">
      <div className="flex items-center gap-4">
        <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400">
          <ShoppingBag className="w-5 h-5" />
        </div>

        <div>
          <div className="font-semibold">
            #{order.code}
          </div>
          <div className="flex items-center gap-1 text-sm text-white/60">
            <User className="w-3.5 h-3.5" />
            {order.customer_name}
          </div>
        </div>
      </div>

      <div className="text-right">
        <div
          className={`text-sm font-medium ${statusColor(
            order.status
          )}`}
        >
          {order.status}
        </div>
        {order.total !== undefined && (
          <div className="text-sm text-white/70 mt-1">
            {formatRupiah(order.total)}
          </div>
        )}
      </div>
    </div>
  );
}

// ==================================================
// HELPERS
// ==================================================

function statusColor(status: string) {
  switch (status) {
    case "paid":
    case "completed":
      return "text-emerald-400";
    case "pending":
      return "text-amber-400";
    case "cancelled":
      return "text-red-400";
    default:
      return "text-white/60";
  }
}

function formatRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}
