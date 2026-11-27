//============================================================
//apps\web\shared\marketplace\checkout\components\CheckoutSuccess.tsx
//============================================================

import { useEffect, useState } from "react";
import { CheckCircle2, Clock3, Copy, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import BaseModal from "@/components/modals/BaseModal";
import type { CheckoutOrder, CheckoutPaymentSession } from "../types/checkout.types";
import { CHECKOUT_API, money } from "../utils/checkout.utils";

function getBankLogoUrl(path?: string) {
  if (!path) return null;
  if (/^(https?:|data:)/i.test(path)) return path;
  if (typeof window === "undefined") return path;
  try { return new URL(path, new URL(CHECKOUT_API, window.location.origin).origin).toString(); }
  catch { return path; }
}

export default function CheckoutSuccess({ orders, paymentSession, paymentError, warning, busy, onRetryPayment, onSimulatePaid }: {
  orders: CheckoutOrder[];
  paymentSession: CheckoutPaymentSession | null;
  paymentError: string;
  warning: string;
  busy: boolean;
  onRetryPayment: () => void;
  onSimulatePaid: () => void;
}) {
  const paid = paymentSession?.status === "PAID";
  const waitingForQuote = orders.some((order) => ["QUOTE_PENDING", "QUOTE_OFFERED"].includes(String(order.shipping_status ?? "").toUpperCase()));
  const [paymentModalOpen, setPaymentModalOpen] = useState(Boolean(paymentSession));

  useEffect(() => {
    if (paymentSession) setPaymentModalOpen(true);
  }, [paymentSession?.id]);

  return <>
    <main className="mx-auto max-w-3xl space-y-5 px-4 py-10 sm:py-14">
      <section className="overflow-hidden rounded-[30px] border border-[var(--border-soft)] bg-[var(--card)] shadow-xl">
        <div className="bg-gradient-to-br from-emerald-500/10 via-[var(--card)] to-[var(--surface-soft)] px-6 py-9 text-center sm:px-12">
          {paid ? <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" /> : <Clock3 className="mx-auto h-14 w-14 text-[var(--primary)]" />}
          <h1 className="mt-4 text-2xl font-extrabold text-[var(--fg)]">{paid ? "Pembayaran berhasil" : waitingForQuote ? "Menunggu konfirmasi ongkir" : "Pesanan menunggu pembayaran"}</h1>
          <p className="mt-2 text-[var(--text-soft)]">{orders.length > 1 ? `${orders.length} permintaan dari toko pilihan Anda.` : `Nomor referensi: ${orders[0]?.order_number}`}</p>
        </div>

        {warning && <p role="status" className="mx-5 mt-5 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-sm text-[var(--text-soft)] sm:mx-7">{warning}</p>}
        <div className="mx-auto max-w-xl space-y-2 px-5 py-5 text-left">
          {orders.map((order) => <div key={order.id} className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/60 px-4 py-3 text-sm">
            <span><strong className="block text-[var(--fg)]">{order.store_name || "Toko"}</strong><span className="text-xs text-[var(--text-soft)]">{order.order_number}</span></span>
            <strong className="text-[var(--fg)]">{money(Number(order.total_amount || 0))}</strong>
          </div>)}
        </div>

        <div className="border-t border-[var(--border-soft)] px-5 py-5 text-center sm:px-7">
          {paymentSession ? <div className="space-y-3">
            <p role="status" className="text-sm font-semibold text-[var(--text-soft)]">{paid ? "Pembayaran telah dikonfirmasi." : "Instruksi pembayaran tersedia untuk pesanan ini."}</p>
            <button type="button" onClick={() => setPaymentModalOpen(true)} className="rounded-xl bg-[var(--primary)] px-5 py-3 font-bold text-white">{paid ? "Lihat detail pembayaran" : "Lihat instruksi pembayaran"}</button>
            {paymentError && <p role="alert" className="text-sm text-rose-700">{paymentError}</p>}
          </div> : waitingForQuote ? <div className="mx-auto max-w-xl rounded-2xl border border-amber-500/20 bg-amber-500/5 p-5 text-left"><p className="text-sm font-semibold text-[var(--fg)]">Permintaan ongkir sudah dikirim ke penjual.</p><p className="mt-1 text-sm leading-6 text-[var(--text-soft)]">Ini belum menjadi pesanan siap diproses dan Anda belum membayar. Kami akan memberi tahu Anda saat tarif tersedia. Tinjau dan setujui ongkir di halaman Pesanan Saya untuk melanjutkan ke pembayaran.</p></div> : <div className="mx-auto max-w-xl space-y-3 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-5 text-left">
            <p className="text-sm leading-6 text-[var(--text-soft)]">{paymentError || "Sesi pembayaran belum tersedia."} Pesanan sudah tersimpan; coba siapkan sesi pembayaran kembali.</p>
            <button type="button" disabled={busy} onClick={onRetryPayment} className="rounded-xl bg-[var(--primary)] px-4 py-3 font-bold text-white disabled:opacity-60">{busy ? "Menyiapkan..." : "Coba lagi"}</button>
          </div>}
        </div>

        <div className="flex flex-wrap justify-center gap-3 border-t border-[var(--border-soft)] px-5 py-5">
          <Link className="inline-flex rounded-xl bg-[var(--primary)] px-5 py-3 font-semibold text-white" href="/profile/orders">Lihat status pesanan</Link>
          <Link className="inline-flex rounded-xl border border-[var(--border-soft)] px-5 py-3 font-semibold text-[var(--fg)]" href="/products">Kembali ke marketplace</Link>
        </div>
      </section>
    </main>

    <BaseModal
      open={Boolean(paymentSession) && paymentModalOpen}
      onClose={() => setPaymentModalOpen(false)}
      title={paymentSession?.instructions.title || "Instruksi pembayaran"}
      subtitle={`Instruksi pembayaran · ${paymentSession?.instructions.simulated ? "Simulasi" : paymentSession?.provider || "Marketplace"}`}
      icon={<Clock3 size={18} />}
      size="md"
      scroll="modal"
      footer={<div className="flex w-full flex-wrap items-center justify-between gap-2">
        <Link href="/profile/orders" className="text-sm font-semibold text-[var(--primary)] hover:underline">Lihat status pesanan</Link>
        <button type="button" onClick={() => setPaymentModalOpen(false)} className="rounded-xl border border-[var(--border-soft)] px-4 py-2.5 text-sm font-semibold text-[var(--fg)]">Tutup</button>
      </div>}
    >
      {paymentSession && <div className="space-y-4">
        <div className="flex items-start justify-between gap-3"><p className="text-sm text-[var(--text-soft)]">{paymentSession.instructions.note}</p><strong className="shrink-0 text-[var(--fg)]">{money(Number(paymentSession.amount))}</strong></div>
        {paymentSession.instructions.qr_payload && <div className="flex justify-center rounded-xl border border-[var(--border-soft)] bg-white p-5"><QRCodeSVG value={paymentSession.instructions.qr_payload} size={220} level="M" title="QR pembayaran" /></div>}
        {paymentSession.instructions.account_number && <div className="flex items-center gap-3 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] px-4 py-3">
          {getBankLogoUrl(paymentSession.instructions.bank_logo) && <img src={getBankLogoUrl(paymentSession.instructions.bank_logo)!} alt="Logo bank" className="h-9 w-9 shrink-0 object-contain" />}
          <span className="min-w-0 flex-1"><span className="block font-mono text-lg font-bold tracking-wider text-[var(--fg)]">{paymentSession.instructions.account_number}</span>{paymentSession.instructions.account_name && <span className="mt-1 block text-xs text-[var(--text-soft)]">a.n. {paymentSession.instructions.account_name}</span>}</span>
          <button type="button" aria-label="Salin nomor rekening" onClick={() => void navigator.clipboard?.writeText(paymentSession.instructions.account_number!)} className="rounded-lg p-2 text-[var(--text-soft)] hover:bg-[var(--card)]"><Copy size={16} /></button>
        </div>}
        <p className="text-xs text-[var(--text-soft)]">Referensi: {paymentSession.reference} · Berlaku sampai {new Date(paymentSession.expires_at).toLocaleString("id-ID")}</p>
        {paymentError && <p role="alert" className="rounded-xl bg-rose-500/10 p-3 text-sm text-rose-700">{paymentError}</p>}
        {paid
          ? <p className="flex items-center gap-2 text-sm font-semibold text-emerald-600"><ShieldCheck size={17} /> Status pembayaran: Lunas</p>
          : paymentSession.status === "PENDING" && paymentSession.instructions.simulated
            ? <button type="button" disabled={busy} onClick={onSimulatePaid} className="w-full rounded-xl bg-[var(--primary)] px-4 py-3 font-bold text-white disabled:opacity-60">{busy ? "Memproses simulasi..." : "Simulasikan pembayaran berhasil"}</button>
            : <div className="space-y-3"><p role="status" className="text-sm font-semibold text-[var(--text-soft)]">Status pembayaran: {paymentSession.status === "EXPIRED" ? "Kedaluwarsa" : paymentSession.status}</p>{(paymentSession.status === "EXPIRED" || paymentSession.status === "FAILED") && <button type="button" disabled={busy} onClick={onRetryPayment} className="rounded-xl bg-[var(--primary)] px-4 py-3 font-bold text-white disabled:opacity-60">{busy ? "Menyiapkan..." : "Buat ulang instruksi pembayaran"}</button>}</div>}
      </div>}
    </BaseModal>
  </>;
}
