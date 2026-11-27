//=================================================
// apps\web\app\profile\(akun-saya)\orders\page.tsx
//=================================================

"use client";

import Link from "next/link";
import { ArrowRight, BadgeCheck, Copy, CreditCard, Package, RefreshCw, XCircle } from "lucide-react";
import { QRCodeSVG } from 'qrcode.react';
import Image from "next/image";
import BaseModal from '@/components/modals/BaseModal';
import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";
import OrderStatusPanel from "./components/OrderStatusPanel";
import { formatDate } from "./utils/order-status";
import { ORDERS_API } from "./services/order-payment.service";
import { useBuyerOrders } from "./hooks/useBuyerOrders";


const API = ORDERS_API;
const money = (value: number) => `Rp ${Number(value || 0).toLocaleString("id-ID")}`;

function resolvePaymentAsset(path?: string | null) {
  if (!path) return null;
  if (/^(https?:|data:)/i.test(path)) return path;
  if (typeof window === "undefined") return path;
  try { return new URL(path, new URL(API, window.location.origin).origin).toString(); }
  catch { return path; }
}

export default function OrdersPage() {
  const {
    orders, loading, error, loadOrders, paymentSession, setPaymentSession, paymentLoading, paymentErrors,
    confirmDeliveryId, setConfirmDeliveryId, deliverySaving, deliveryError, setDeliveryError, quoteAcceptingId, quoteAcceptError,
    cancelOrderId, setCancelOrderId, cancelSaving, cancelError, setCancelError, paymentMethods, paymentBanks, paymentChoices,
    setPaymentChoices, paymentOptionsLoading, paymentOptionsError, sessionLookup, refreshPaymentOptions,
    openPaymentSession, confirmDelivery, acceptShippingQuote, cancelMarketplaceOrder,
  } = useBuyerOrders();
  return (
    <main className="w-full space-y-5 pb-8">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]">
          <Package size={20} />
        </span>
        <div className="min-w-0 pt-0.5">
          <h1 className="text-lg font-bold tracking-tight text-[var(--fg)] sm:text-xl">Pesanan Saya</h1>
          <p className="mt-0.5 text-xs leading-5 text-[var(--text-soft)] sm:text-sm">Pantau status pesanan dan pembayaran Anda.</p>
        </div>
      </div>
      {loading ? (
        <GlassCard className="p-10 text-center text-sm text-[var(--text-soft)]">Memuat riwayat pesanan...</GlassCard>
      ) : error ? (
        <GlassCard className="p-8 text-center">
          <p role="alert" className="text-sm text-red-600">{error}</p>
          <button type="button" onClick={() => void loadOrders()} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[var(--primary)]">
            <RefreshCw size={15} /> Coba lagi
          </button>
        </GlassCard>
      ) : orders.length === 0 ? (
        <div className="space-y-5">
          <EmptyState title="Belum Ada Pesanan" description="Pesanan yang sudah Anda checkout akan muncul di sini." />
          <div className="text-center">
            <Link href="/products" className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--primary)] hover:underline">Jelajahi produk <ArrowRight size={15} /></Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <GlassCard key={order.id} className="!overflow-hidden !rounded-3xl !p-0">
              <div className="p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[var(--primary)]/15 bg-[var(--brand-primary-soft)] text-[var(--primary)]"><Package size={19} /></span>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--text-soft)]">Nomor pesanan</p>
                      <h2 className="mt-1 truncate font-bold tracking-tight text-[var(--fg)]">{order.order_number}</h2>
                      <p className="mt-1 text-xs text-[var(--text-soft)]">Dibuat {formatDate(order.created_at)}</p>
                    </div>
                  </div>
                  <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/60 px-3.5 py-2.5 text-right">
                    <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-[var(--text-soft)]">Total pesanan</p>
                    <strong className="mt-1 block text-sm font-extrabold tabular-nums text-[var(--primary)]">{money(order.total_amount)}</strong>
                  </div>
                </div>

                <OrderStatusPanel
                  order={order}
                  paymentLoading={paymentLoading === order.id}
                  onContinuePayment={() => void openPaymentSession(order.id)}
                  onConfirmDelivery={() => { setDeliveryError(""); setConfirmDeliveryId(order.id); }}
                  onAcceptShippingQuote={() => void acceptShippingQuote(order.id)}
                  quoteAccepting={quoteAcceptingId === order.id}
                  quoteAcceptError={quoteAcceptError}
                  onRequestCancel={() => { setCancelError(""); setCancelOrderId(order.id); }}
                  orderCanceling={cancelSaving && cancelOrderId === order.id}
                  paymentMethods={paymentMethods}
                  paymentBanks={paymentBanks}
                  paymentChoice={paymentChoices[order.id] ?? { payment_method_id: "", cash_account_id: null }}
                  onPaymentChoiceChange={(choice) => setPaymentChoices((current) => ({ ...current, [order.id]: choice }))}
                  paymentOptionsLoading={paymentOptionsLoading}
                  paymentOptionsError={paymentOptionsError}
                  onRetryPaymentOptions={() => void refreshPaymentOptions()}
                  paymentSessionState={sessionLookup[order.id]}
                  onRetrySessionCheck={() => void loadOrders()}
                  paymentError={paymentErrors[order.id] || ""}
                />

                {order.items?.length > 0 && (
                  <div className="mt-5 border-t border-[var(--border-soft)] pt-3">
                    <div className="mb-1 flex items-center justify-between gap-3">
                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-soft)]">Rincian produk</p>
                      <span className="text-[10px] text-[var(--text-soft)]">{order.items.length} jenis</span>
                    </div>
                    {order.items.map((item) => (
                      <div key={item.id} className="flex justify-between gap-3 py-1.5 text-sm">
                        <span className="min-w-0 truncate text-[var(--text-soft)]">{item.name} <span className="text-xs">× {item.quantity}</span></span>
                        <span className="shrink-0 tabular-nums text-[var(--fg)]">{money(item.total_price)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </GlassCard>
          ))}
        </div>
      )}
      <BaseModal
        open={Boolean(paymentSession)}
        onClose={() => setPaymentSession(null)}
        title={paymentSession?.instructions.title || paymentSession?.method || "Instruksi pembayaran"}
        subtitle={`Instruksi pembayaran${paymentSession?.instructions.simulated ? " · Simulasi" : ""}`}
        icon={<CreditCard size={18} />}
        size="sm"
        scroll="modal"
        footer={<button type="button" onClick={() => { setPaymentSession(null); void loadOrders(); }} className="rounded-xl bg-[var(--primary)] px-4 py-2.5 text-sm font-semibold text-white">Tutup dan perbarui status pesanan</button>}
      >
        {paymentSession && <div className="space-y-4">
          {paymentSession.instructions.qr_payload && <div className="flex justify-center rounded-xl border border-[var(--border-soft)] bg-white p-5"><QRCodeSVG value={paymentSession.instructions.qr_payload} size={220} level="M" title="QR pembayaran" /></div>}
          {paymentSession.instructions.account_number && <div className="flex items-center gap-3 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] px-4 py-3">{resolvePaymentAsset(paymentSession.instructions.bank_logo) && <Image src={resolvePaymentAsset(paymentSession.instructions.bank_logo)!} alt="" width={40} height={40} unoptimized className="h-10 w-10 shrink-0 object-contain" />}<div className="min-w-0 flex-1"><p className="text-xs text-[var(--text-soft)]">{paymentSession.instructions.bank_name || "Virtual Account"}</p><p className="mt-1 font-mono text-lg font-bold tracking-wider text-[var(--fg)]">{paymentSession.instructions.account_number}</p>{paymentSession.instructions.account_name && <p className="mt-1 text-xs text-[var(--text-soft)]">a.n. {paymentSession.instructions.account_name}</p>}</div><button type="button" aria-label="Salin nomor Virtual Account" onClick={() => void navigator.clipboard?.writeText(paymentSession.instructions.account_number!)} className="rounded-lg p-2 text-[var(--text-soft)] hover:bg-[var(--card)]"><Copy size={17} /></button></div>}
          <p className="text-sm leading-6 text-[var(--text-soft)]">{paymentSession.instructions.note}</p>
          <p className="text-xs text-[var(--text-soft)]">Total {money(Number(paymentSession.amount))} · Referensi {paymentSession.reference} · Berlaku sampai {formatDate(paymentSession.expires_at)}</p>
        </div>}
      </BaseModal>
      <BaseModal
        open={Boolean(cancelOrderId)}
        onClose={() => { if (!cancelSaving) { setCancelOrderId(""); setCancelError(""); } }}
        title="Batalkan pesanan?"
        subtitle={`Pesanan ${orders.find((order) => order.id === cancelOrderId)?.order_number || "Marketplace"}`}
        icon={<XCircle size={18} />}
        size="sm"
        scroll="modal"
        footer={<div className="flex w-full gap-3"><button type="button" disabled={cancelSaving} onClick={() => { setCancelOrderId(""); setCancelError(""); }} className="flex-1 rounded-xl border border-[var(--border-soft)] px-4 py-2.5 text-sm font-semibold text-[var(--fg)] disabled:opacity-50">Kembali</button><button type="button" disabled={cancelSaving} onClick={() => void cancelMarketplaceOrder()} className="flex-1 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">{cancelSaving ? "Membatalkan…" : "Ya, Batalkan Pesanan"}</button></div>}
      >
        <div className="space-y-3 text-sm leading-6 text-[var(--text-soft)]">
          <p>Pesanan ini akan dibatalkan dan penjual akan diberi tahu. Anda belum membayar pesanan ini.</p>
          <p className="rounded-xl border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-xs">Catatan pesanan tetap tersimpan di riwayat sebagai pesanan dibatalkan.</p>
          {cancelError && <p role="alert" className="rounded-xl bg-rose-500/10 px-3 py-2 text-xs text-rose-700">{cancelError}</p>}
        </div>
      </BaseModal>
      <BaseModal
        open={Boolean(confirmDeliveryId)}
        onClose={() => { if (!deliverySaving) setConfirmDeliveryId(""); }}
        title="Konfirmasi barang diterima"
        subtitle={`Pesanan ${orders.find((order) => order.id === confirmDeliveryId)?.order_number || "Marketplace"}`}
        icon={<BadgeCheck size={18} />}
        size="sm"
        scroll="modal"
        footer={<div className="flex w-full gap-2"><button type="button" disabled={deliverySaving} onClick={() => setConfirmDeliveryId("")} className="flex-1 rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--fg)] disabled:opacity-50">Belum</button><button type="button" disabled={deliverySaving} onClick={() => void confirmDelivery()} className="flex-1 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">{deliverySaving ? "Menyimpan…" : "Ya, barang diterima"}</button></div>}
      >
        <div className="space-y-3 text-sm leading-6 text-[var(--text-soft)]">
          <p>Dengan mengonfirmasi, pesanan ditandai selesai dan nilai penjual dimasukkan ke rekap pembayaran mingguan.</p>
          <p className="rounded-xl border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-xs">Pastikan barang sudah Anda terima dan kondisinya sesuai sebelum melanjutkan.</p>
          {deliveryError && <p role="alert" className="text-xs text-rose-600">{deliveryError}</p>}
        </div>
      </BaseModal>
    </main>
  );
}
