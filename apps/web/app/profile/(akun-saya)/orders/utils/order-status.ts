//=============================================================
//apps\web\app\profile\(akun-saya)\orders\utils\order-status.ts
//=============================================================
import type { CustomerOrder } from "../types/customer-order.types";

export function canConfirmDelivery(order: CustomerOrder) {
  const shipping = String(order.shipping_status || "").toUpperCase();
  const status = String(order.status || "").toUpperCase();
  return ["PAID", "SETTLED", "SUCCESS"].includes(String(order.payment_status || "").toUpperCase())
    && ["SHIPPED", "PICKED_UP", "IN_TRANSIT"].includes(shipping)
    && !["CANCELLED", "CANCELED", "REJECTED", "COMPLETED", "DONE"].includes(status);
}

export function isPaymentPending(status: string) {
  return ["UNPAID", "PENDING"].includes(String(status || "").toUpperCase());
}

export function getPrimaryStatus(order: CustomerOrder) {
  const orderStatus = String(order.status || "").toUpperCase();
  const shippingStatus = String(order.shipping_status || "").toUpperCase();
  if (["QUOTE_PENDING", "QUOTE_OFFERED"].includes(shippingStatus)) {
    return { kind: "waiting", label: shippingStatus === "QUOTE_OFFERED" ? "Menunggu persetujuan ongkir" : "Menunggu penawaran ongkir", description: shippingStatus === "QUOTE_OFFERED" ? "Tinjau tarif pengiriman dari penjual untuk melanjutkan pembayaran." : "Penjual sedang mengonfirmasi ukuran paket dan tarif kurir.", border: "border-amber-400/30", background: "bg-gradient-to-br from-amber-500/10 via-[var(--card)] to-[var(--card)]", icon: "bg-amber-500/10 text-amber-700 dark:text-amber-300", text: "text-amber-800 dark:text-amber-200" };
  }
  if (["CANCELLED", "CANCELED", "REJECTED"].includes(orderStatus)) {
    return { kind: "cancelled", label: "Pesanan dibatalkan", description: "Pesanan ini tidak akan dilanjutkan.", border: "border-rose-500/20", background: "bg-rose-500/5", icon: "bg-rose-500/10 text-rose-600 dark:text-rose-300", text: "text-rose-700 dark:text-rose-300" };
  }
  if (isPaymentPending(order.payment_status) || orderStatus === "WAITING_PAYMENT") {
    return { kind: "waiting", label: "Menunggu pembayaran", description: "Bayar pesanan untuk mulai diproses.", border: "border-amber-400/30", background: "bg-gradient-to-br from-amber-500/10 via-[var(--card)] to-[var(--card)]", icon: "bg-amber-500/10 text-amber-700 dark:text-amber-300", text: "text-amber-800 dark:text-amber-200" };
  }
  if (["DELIVERED", "COMPLETED", "DONE"].includes(orderStatus) || shippingStatus === "DELIVERED") {
    return { kind: "complete", label: orderStatus === "COMPLETED" || orderStatus === "DONE" ? "Pesanan selesai" : "Pesanan telah diterima", description: "Terima kasih telah berbelanja. Semoga produk Anda bermanfaat.", border: "border-emerald-500/20", background: "bg-emerald-500/5", icon: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300", text: "text-emerald-700 dark:text-emerald-300" };
  }
  return { kind: "progress", label: formatOrderStatus(order.status), description: "Perkembangan pesanan akan diperbarui di sini.", border: "border-[var(--primary)]/20", background: "bg-gradient-to-br from-[var(--primary)]/8 via-[var(--card)] to-[var(--card)]", icon: "bg-[var(--primary)]/10 text-[var(--primary)]", text: "text-[var(--primary)]" };
}

export function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Tanggal tidak tersedia" : new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export function formatOrderStatus(status: string) {
  const labels: Record<string, string> = {
    WAITING_PAYMENT: "Menunggu pembayaran",
    CONFIRMED: "Pesanan dikonfirmasi",
    PROCESSING: "Sedang disiapkan",
    SHIPPED: "Sedang dikirim",
    DELIVERED: "Pesanan diterima",
    COMPLETED: "Pesanan selesai",
    CANCELLED: "Pesanan dibatalkan",
    CANCELED: "Pesanan dibatalkan",
  };
  const key = String(status || "").toUpperCase();
  return labels[key] || String(status || "Pesanan diterima").replaceAll("_", " ").toLowerCase();
}

export function formatPaymentStatus(status: string) {
  if (["UNPAID", "PENDING"].includes(String(status || "").toUpperCase())) return "Belum dibayar";
  if (String(status || "").toUpperCase() === "PAID") return "Sudah dibayar";
  return String(status || "Status pembayaran belum tersedia").replaceAll("_", " ").toLowerCase();
}

export function formatShippingStatus(status: string) {
  const labels: Record<string, string> = { UNSELECTED: "Menunggu konfirmasi ongkir", PENDING: "Menunggu diproses penjual", BOOKED: "Pengiriman dibuat", PICKED_UP: "Paket dijemput", IN_TRANSIT: "Dalam perjalanan", DELIVERED: "Terkirim" };
  return labels[status] || String(status || "Menunggu informasi").replaceAll("_", " ").toLowerCase();
}

