//========================================================================
//apps\web\app\profile\(akun-saya)\orders\components\OrderPaymentPanel.tsx
//========================================================================
"use client";

import { CreditCard, RefreshCw } from "lucide-react";
import { isBankPaymentMethod, PaymentMethodSelector, type MarketplaceBankAccount, type MarketplacePaymentChoice, type MarketplacePaymentMethod } from "@/shared/marketplace/payment";
import type { OrderPaymentSession } from "../types/order-payment.types";

function money(value: number) {
  return `Rp ${Number(value || 0).toLocaleString("id-ID")}`;
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
}

export default function OrderPaymentPanel({
  orderTotal,
  quoteAccepted,
  paymentLoading,
  paymentError,
  onContinuePayment,
  paymentMethods,
  paymentBanks,
  paymentChoice,
  onPaymentChoiceChange,
  paymentOptionsLoading,
  paymentOptionsError,
  onRetryPaymentOptions,
  paymentSessionState,
  onRetrySessionCheck,
}: {
  orderTotal: number;
  quoteAccepted: boolean;
  paymentLoading: boolean;
  paymentError: string;
  onContinuePayment: () => void;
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
  const activeSession = paymentSessionState?.session?.status === "PENDING" ? paymentSessionState.session : null;
  const method = paymentMethods.find((item) => item.id === paymentChoice.payment_method_id);
  const needsBank = Boolean(method && isBankPaymentMethod(method));

  return <div className="space-y-4 border-t border-amber-400/20 bg-amber-500/5 p-4 sm:p-5">
    <div className="flex items-start gap-3">
      <span className="rounded-xl bg-amber-500/10 p-2 text-amber-700 dark:text-amber-300"><CreditCard size={17} /></span>
      <div><h4 className="text-sm font-bold text-[var(--fg)]">Selesaikan pembayaran agar pesanan dapat diproses</h4><p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">{quoteAccepted ? "Ongkos kirim yang Anda setujui sudah masuk ke total pesanan. Pilih metode pembayaran untuk melanjutkan." : "Gunakan instruksi pembayaran yang sudah dibuat saat checkout, atau pilih metode untuk membuat instruksi baru."}</p></div>
    </div>

    {paymentSessionState?.loading ? <div role="status" className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--text-soft)]">Memeriksa instruksi pembayaran pesanan…</div>
      : activeSession ? <div className="flex flex-col gap-3 rounded-2xl border border-[var(--primary)]/20 bg-[var(--primary)]/5 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--primary)]">Instruksi pembayaran aktif</p><p className="mt-1 text-sm font-bold text-[var(--fg)]">{activeSession.instructions.title || activeSession.method}</p><p className="mt-1 text-xs text-[var(--text-soft)]">{money(Number(activeSession.amount || orderTotal))} · Berlaku sampai {formatDate(activeSession.expires_at)}</p></div>
        <button type="button" disabled={paymentLoading} onClick={onContinuePayment} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:brightness-110 disabled:opacity-60">{paymentLoading ? <RefreshCw size={14} className="animate-spin" /> : <CreditCard size={14} />}{paymentLoading ? "Memuat instruksi…" : "Lihat instruksi pembayaran"}</button>
      </div>
        : paymentSessionState?.error ? <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-4"><p role="alert" className="text-xs leading-5 text-rose-700 dark:text-rose-300">Status sesi pembayaran belum dapat diperiksa. Periksa ulang sebelum membuat instruksi baru agar tidak membuat pembayaran ganda.</p><button type="button" onClick={onRetrySessionCheck} className="mt-2 text-xs font-bold text-[var(--primary)] hover:underline">Periksa lagi</button></div>
          : <>
            {paymentOptionsError ? <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-3"><p role="alert" className="text-xs text-rose-700 dark:text-rose-300">{paymentOptionsError}</p><button type="button" onClick={onRetryPaymentOptions} className="mt-2 text-xs font-bold text-[var(--primary)] hover:underline">Muat ulang metode pembayaran</button></div> : <PaymentMethodSelector
              methods={paymentMethods}
              bankAccounts={paymentBanks}
              value={paymentChoice}
              onChange={onPaymentChoiceChange}
              title="Pilih metode pembayaran"
              description="Pilih metode dan rekening tujuan. Instruksi akan menampilkan jumlah total pesanan yang harus dibayar."
              compact
              loading={paymentOptionsLoading}
            />}
            {!paymentOptionsError && <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-soft)] bg-[var(--surface)] px-4 py-3"><span><span className="block text-xs font-semibold text-[var(--fg)]">Total yang dibayar</span><span className="mt-0.5 block text-[10px] text-[var(--text-soft)]">{quoteAccepted ? "Termasuk ongkir yang telah disetujui" : "Sesuai total pesanan"}</span></span><strong className="shrink-0 text-base font-extrabold tabular-nums text-[var(--primary)]">{money(orderTotal)}</strong></div>}
            <button type="button" disabled={paymentLoading || paymentOptionsLoading || Boolean(paymentOptionsError) || !paymentChoice.payment_method_id || (needsBank && !paymentChoice.cash_account_id)} onClick={onContinuePayment} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto">
              {paymentLoading ? <RefreshCw size={15} className="animate-spin" /> : <CreditCard size={15} />}
              {paymentLoading ? "Menyiapkan instruksi…" : "Lanjutkan pembayaran"}
            </button>
          </>}
    {paymentError && <p role="alert" className="rounded-xl border border-rose-500/15 bg-rose-500/5 px-3 py-2 text-xs text-rose-600">{paymentError}</p>}
  </div>;
}
