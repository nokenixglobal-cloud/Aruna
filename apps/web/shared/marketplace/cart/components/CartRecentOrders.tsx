import GlassCard from "@/components/ui/cards/GlassCard";
import type { CustomerOrder } from "../types/cart.types";
import { money } from "../utils/cart.utils";

export default function CartRecentOrders({ orders }: { orders: CustomerOrder[] }) {
  if (!orders.length) return null;
  return <GlassCard className="!overflow-hidden !rounded-3xl !p-0">
    <div className="border-b border-[var(--border-soft)] px-5 py-4"><h2 className="text-base font-bold text-[var(--fg)]">Pesanan terbaru</h2><p className="mt-1 text-xs text-[var(--text-soft)]">Status pesanan yang sudah dibuat dari akun ini.</p></div>
    <div className="divide-y divide-[var(--border-soft)]">{orders.slice(0, 8).map((order) => <div key={order.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"><div><p className="text-sm font-semibold text-[var(--fg)]">{order.order_number}</p><p className="mt-1 text-xs text-[var(--text-soft)]">{new Date(order.created_at).toLocaleDateString("id-ID", { dateStyle: "medium" })}</p></div><div className="text-right"><p className="text-sm font-bold text-[var(--fg)]">{money(Number(order.total_amount || 0))}</p><p className="mt-1 text-xs text-[var(--text-soft)]">{order.status || "Menunggu diproses"} · {order.payment_status || "Menunggu pembayaran"}</p></div></div>)}</div>
  </GlassCard>;
}
