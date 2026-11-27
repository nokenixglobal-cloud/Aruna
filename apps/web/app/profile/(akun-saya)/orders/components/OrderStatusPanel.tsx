//=======================================================================
//apps\web\app\profile\(akun-saya)\orders\components\OrderStatusPanel.tsx
//=======================================================================
"use client";

import { BadgeCheck, Clock3, Copy, CreditCard, Package, RefreshCw, Truck, XCircle } from "lucide-react";
import type { MarketplaceBankAccount, MarketplacePaymentChoice, MarketplacePaymentMethod } from "@/shared/marketplace/payment";
import OrderPaymentPanel from "./OrderPaymentPanel";
import type { CustomerOrder } from "../types/customer-order.types";
import type { OrderPaymentSession } from "../types/order-payment.types";
import { canConfirmDelivery, formatPaymentStatus, formatShippingStatus, getPrimaryStatus, isPaymentPending } from "../utils/order-status";

const money = (value: number) => `Rp ${Number(value || 0).toLocaleString("id-ID")}`;

export default function OrderStatusPanel({ order, paymentLoading, paymentError, onContinuePayment, onConfirmDelivery, onAcceptShippingQuote, quoteAccepting, quoteAcceptError, onRequestCancel, orderCanceling, paymentMethods, paymentBanks, paymentChoice, onPaymentChoiceChange, paymentOptionsLoading, paymentOptionsError, onRetryPaymentOptions, paymentSessionState, onRetrySessionCheck }: {
  order: CustomerOrder;
  paymentLoading: boolean;
  paymentError: string;
  onContinuePayment: () => void;
  onConfirmDelivery: () => void;
  onAcceptShippingQuote: () => void;
  quoteAccepting: boolean;
  quoteAcceptError: string;
  onRequestCancel: () => void;
  orderCanceling: boolean;
  paymentMethods: MarketplacePaymentMethod[];
  paymentBanks: MarketplaceBankAccount[];
  paymentChoice: MarketplacePaymentChoice;
  onPaymentChoiceChange: (choice: MarketplacePaymentChoice) => void;
  paymentOptionsLoading: boolean;
  paymentOptionsError: string;
  onRetryPaymentOptions: () => void;
  paymentSessionState?: { loading: boolean; error?: string; session?: OrderPaymentSession | null };
  onRetrySessionCheck: () => void;
}) {
  const primary = getPrimaryStatus(order);
  const unpaid = isPaymentPending(order.payment_status);
  const hasCourier = Boolean(order.shipping_courier);
  const quoteStatus = String(order.shipping_quote?.status || "").toUpperCase();
  const quotePending = ["QUOTE_PENDING", "QUOTE_OFFERED"].includes(String(order.shipping_status || "").toUpperCase());
  const quoteAccepted = String(order.shipping_quote?.status || "").toUpperCase() === "ACCEPTED";
  const canCancel = unpaid && ["PENDING_SELLER", "OFFERED"].includes(quoteStatus)
    && ["QUOTE_PENDING", "QUOTE_OFFERED"].includes(String(order.shipping_status || "").toUpperCase())
    && String(order.status || "").toUpperCase() === "WAITING_SELLER_SHIPPING_QUOTE";
  return (
    <section className={`mt-5 overflow-hidden rounded-2xl border ${primary.border} ${primary.background}`}>
      <div className="flex items-start gap-3 p-4">
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${primary.icon}`}>
          {primary.kind === "cancelled" ? <XCircle size={19} /> : primary.kind === "complete" ? <BadgeCheck size={19} /> : primary.kind === "waiting" ? <Clock3 size={19} /> : <Package size={19} />}
        </span>
        <div className="min-w-0 flex-1">
          <p className={`text-[9px] font-bold uppercase tracking-[0.16em] ${primary.text}`}>Status pesanan</p>
          <h3 className={`mt-1 text-sm font-extrabold ${primary.text}`}>{primary.label}</h3>
          <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">{primary.description}</p>
        </div>
      </div>

      {quotePending && <div className="border-t border-[var(--border-soft)] bg-[var(--card)]/60 px-4 py-3">
        {quoteStatus === "OFFERED" ? <div className="space-y-3">
          <div><p className="text-[9px] font-bold uppercase tracking-[0.13em] text-[var(--text-soft)]">Penawaran ongkir penjual</p><p className="mt-1 text-sm font-bold text-[var(--fg)]">{order.shipping_quote?.courier} · {order.shipping_quote?.service}</p><p className="mt-1 text-xs text-[var(--text-soft)]">Paket {order.shipping_quote?.package_weight_kg} kg · {order.shipping_quote?.package_length_cm} × {order.shipping_quote?.package_width_cm} × {order.shipping_quote?.package_height_cm} cm</p>{order.shipping_quote?.estimated_min_days && order.shipping_quote?.estimated_max_days && <p className="mt-1 text-xs font-semibold text-[var(--primary)]">Estimasi tiba {order.shipping_quote.estimated_min_days}–{order.shipping_quote.estimated_max_days} hari kerja setelah diserahkan ke kurir</p>}</div>
          <div className="space-y-1.5 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/60 p-3 text-xs"><div className="flex justify-between gap-3"><span className="text-[var(--text-soft)]">Ongkir kurir</span><span className="font-semibold tabular-nums text-[var(--fg)]">{money(Number(order.shipping_quote?.shipping_amount || 0))}</span></div>{Number(order.shipping_quote?.packaging_amount || 0) > 0 && <div className="flex justify-between gap-3"><span className="text-[var(--text-soft)]">Biaya kemasan</span><span className="font-semibold tabular-nums text-[var(--fg)]">{money(Number(order.shipping_quote?.packaging_amount || 0))}</span></div>}<div className="flex justify-between gap-3 border-t border-[var(--border-soft)] pt-1.5 font-bold"><span className="text-[var(--fg)]">Total biaya pengiriman</span><span className="tabular-nums text-[var(--primary)]">{money(Number(order.shipping_quote?.shipping_amount || 0) + Number(order.shipping_quote?.packaging_amount || 0))}</span></div></div>
          <p className="text-xs leading-5 text-[var(--text-soft)]">Setujui total biaya pengiriman ini untuk memperbarui total pesanan dan membuka pembayaran.</p>
          {quoteAcceptError && <p role="alert" className="text-xs text-rose-600">{quoteAcceptError}</p>}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            {quoteStatus === "OFFERED" && <button type="button" disabled={quoteAccepting || orderCanceling} onClick={onAcceptShippingQuote} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-xs font-bold text-white disabled:opacity-60">{quoteAccepting ? <RefreshCw size={14} className="animate-spin" /> : <BadgeCheck size={14} />}{quoteAccepting ? "Menyimpan persetujuan…" : "Setujui ongkir"}</button>}
            {canCancel && <button type="button" disabled={quoteAccepting || orderCanceling} onClick={onRequestCancel} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-[var(--card)] px-4 py-2.5 text-xs font-bold text-rose-700 transition hover:bg-rose-500/5 disabled:opacity-60">{orderCanceling ? <RefreshCw size={14} className="animate-spin" /> : <XCircle size={14} />}Batalkan pesanan</button>}
          </div>
        </div> : <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><p className="text-xs leading-5 text-[var(--text-soft)]">Menunggu penjual mengirim penawaran ongkir untuk produk rakitan. Pembayaran baru tersedia setelah Anda menyetujui tarifnya.</p>{canCancel && <button type="button" disabled={orderCanceling} onClick={onRequestCancel} className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-[var(--card)] px-4 py-2.5 text-xs font-bold text-rose-700 transition hover:bg-rose-500/5 disabled:opacity-60">{orderCanceling ? <RefreshCw size={14} className="animate-spin" /> : <XCircle size={14} />}Batalkan pesanan</button>}</div>}
      </div>}

      <div className="border-t border-[var(--border-soft)]/70 bg-[var(--card)]/45 px-4 py-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex min-w-0 items-start gap-2.5">
            <CreditCard size={15} className="mt-0.5 shrink-0 text-[var(--text-soft)]" />
            <div className="min-w-0">
              <p className="text-[9px] font-bold uppercase tracking-[0.13em] text-[var(--text-soft)]">Pembayaran</p>
              <p className={`mt-1 text-xs font-bold ${unpaid ? "text-amber-700 dark:text-amber-300" : ["PAID", "SETTLED", "SUCCESS"].includes(String(order.payment_status).toUpperCase()) ? "text-emerald-700 dark:text-emerald-300" : "text-[var(--fg)]"}`}>
                {formatPaymentStatus(order.payment_status)}
              </p>
            </div>
          </div>
          <div className="flex min-w-0 items-start gap-2.5">
            <Truck size={15} className="mt-0.5 shrink-0 text-[var(--text-soft)]" />
            <div className="min-w-0">
              <p className="text-[9px] font-bold uppercase tracking-[0.13em] text-[var(--text-soft)]">Pengiriman</p>
              <p className="mt-1 truncate text-xs font-bold text-[var(--fg)]">
                {hasCourier ? formatShippingStatus(order.shipping_status || "PENDING") : order.shipping_status === "UNSELECTED" ? "Kurir ditentukan setelah pembayaran" : "Kurir belum dipilih"}
              </p>
              {hasCourier && <p className="mt-0.5 truncate text-[10px] text-[var(--text-soft)]">{order.shipping_courier}{order.shipping_service ? ` · ${order.shipping_service}` : ""}</p>}
            </div>
          </div>
        </div>

        {order.shipping_tracking_number && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-soft)]/70 pt-2.5 text-xs">
            <span className="text-[var(--text-soft)]">Nomor resi</span>
            <span className="flex items-center gap-2"><strong className="font-mono font-semibold tracking-wide text-[var(--fg)]">{order.shipping_tracking_number}</strong><button type="button" onClick={() => void navigator.clipboard?.writeText(order.shipping_tracking_number!)} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 font-semibold text-[var(--primary)] hover:bg-[var(--primary)]/5"><Copy size={12} /> Salin</button></span>
          </div>
        )}
        {hasCourier && order.shipping_cost != null && (
          <div className="mt-2 flex items-center justify-between gap-2 text-[10px] text-[var(--text-soft)]">
            <span>Ongkos kirim</span><span className="font-semibold tabular-nums text-[var(--fg)]">{money(Number(order.shipping_cost))}</span>
          </div>
        )}
        {hasCourier && <ShippingProgress order={order} />}
      </div>

      {unpaid && !quotePending && !["CANCELLED", "CANCELED", "REJECTED"].includes(String(order.status || "").toUpperCase()) && (
        <OrderPaymentPanel
          orderTotal={order.total_amount}
          quoteAccepted={quoteAccepted}
          paymentLoading={paymentLoading}
          paymentError={paymentError}
          onContinuePayment={onContinuePayment}
          paymentMethods={paymentMethods}
          paymentBanks={paymentBanks}
          paymentChoice={paymentChoice}
          onPaymentChoiceChange={onPaymentChoiceChange}
          paymentOptionsLoading={paymentOptionsLoading}
          paymentOptionsError={paymentOptionsError}
          onRetryPaymentOptions={onRetryPaymentOptions}
          paymentSessionState={paymentSessionState}
          onRetrySessionCheck={onRetrySessionCheck}
        />
      )}
      {canConfirmDelivery(order) && (
        <div className="flex flex-col gap-2 border-t border-emerald-500/15 bg-emerald-500/5 p-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-4">
          <p className="text-xs leading-5 text-[var(--text-soft)]">Barang sudah sampai? Konfirmasi penerimaan agar pesanan selesai dan pembayaran penjual dapat diproses.</p>
          <button type="button" onClick={onConfirmDelivery} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700">
            <BadgeCheck size={14} /> Barang sudah diterima
          </button>
        </div>
      )}
    </section>
  );
}

function ShippingProgress({ order }: { order: CustomerOrder }) {
  const current = String(order.shipping_status || "").toUpperCase();
  const orderStatus = String(order.status || "").toUpperCase();
  const paymentStatus = String(order.payment_status || "").toUpperCase();
  const paid = ["PAID", "SETTLED", "SUCCESS"].includes(paymentStatus);
  const activeStep = current === "DELIVERED"
    ? 3
    : current === "IN_TRANSIT"
      ? 2
      : ["SHIPPED", "PICKED_UP", "BOOKED"].includes(current)
        ? 1
        : paid && ["CONFIRMED", "PROCESSING"].includes(orderStatus)
          ? 0
          : -1;
  const steps = ["Disiapkan", "Dikirim", "Dalam perjalanan", "Diterima"];
  return (
    <div className="mt-4 border-t border-[var(--border-soft)]/70 pt-4">
      <div className="grid grid-cols-4 gap-1">
        {steps.map((label, index) => {
          const complete = index <= activeStep;
          return <div key={label} className="relative text-center">
            {index > 0 && <span className={`absolute left-[-50%] top-2.5 h-0.5 w-full ${index <= activeStep ? "bg-emerald-500" : "bg-slate-200 dark:bg-slate-700"}`} />}
            <span className={`relative z-10 mx-auto flex h-5 w-5 items-center justify-center rounded-full border text-[9px] font-bold ${complete ? "border-emerald-500 bg-emerald-500 text-white" : "border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500"}`}>{complete ? "✓" : index + 1}</span>
            <span className={`mt-1.5 block text-[9px] font-semibold leading-3 sm:text-[10px] ${complete ? "text-emerald-700 dark:text-emerald-300" : "text-slate-400 dark:text-slate-500"}`}>{label}</span>
          </div>;
        })}
      </div>
    </div>
  );
}

