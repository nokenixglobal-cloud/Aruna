//======================================================
// apps\web\shared\marketplace\checkout\CheckoutPage.tsx
//======================================================

"use client";

import Link from "next/link";
import { ArrowLeft, Check, CreditCard, LoaderCircle, MapPin, ShoppingBag } from "lucide-react";
import CheckoutActions from "./components/CheckoutActions";

import CheckoutOrderSummary from "./components/CheckoutOrderSummary";
import CheckoutPaymentSection from "./components/CheckoutPaymentSection";
import CheckoutProfileNotice from "./components/CheckoutProfileNotice";
import CheckoutRecipientSection from "./components/CheckoutRecipientSection";
import CheckoutShippingSection from "./components/CheckoutShippingSection";
import CheckoutSuccess from "./components/CheckoutSuccess";
import { useCheckout } from "./hooks/useCheckout";

export default function CheckoutPage() {
  const checkout = useCheckout();
  const selectedPaymentMethod = checkout.paymentMethods.find((method) => method.id === checkout.paymentChoice.payment_method_id);
  const selectedMethodLabel = `${selectedPaymentMethod?.type ?? ""} ${selectedPaymentMethod?.code ?? ""} ${selectedPaymentMethod?.name ?? ""}`;
  const requiresCashAccount = Boolean(selectedPaymentMethod && !/QRIS|\bQR\b/i.test(selectedMethodLabel) && /BANK|TRANSFER|VIRTUAL.?ACCOUNT|\bVA\b/i.test(selectedMethodLabel));
  const submitDisabledReason = checkout.missingProfileFields.length
    ? "Lengkapi biodata dan alamat pengiriman terlebih dahulu."
    : checkout.shippingSelectionPending
      ? !/^\d{5}$/.test(checkout.destinationPostalCode)
        ? "Pilih alamat dengan kode pos 5 digit untuk menghitung ongkir."
        : checkout.storeGroups.some((store) => checkout.shippingByStore[store.cart_id]?.loading)
          ? "Sedang mencari tarif pengiriman terbaik untuk setiap toko."
          : "Tarif pengiriman belum tersedia untuk semua toko. Periksa alamat dan kelengkapan berat produk."
      : checkout.hasAssembled
        ? ""
        : !checkout.paymentChoice.payment_method_id
        ? "Pilih metode pembayaran terlebih dahulu."
        : requiresCashAccount && !checkout.paymentChoice.cash_account_id
          ? "Pilih bank untuk Virtual Account."
          : "";

  if (checkout.loading) return <main className="flex min-h-[50vh] items-center justify-center gap-3 px-4 text-sm text-[var(--text-soft)]"><LoaderCircle className="animate-spin text-[var(--primary)]" size={20} /> Menyiapkan checkout...</main>;
  if (checkout.orders.length) return <CheckoutSuccess
    orders={checkout.orders}
    paymentSession={checkout.paymentSession}
    paymentError={checkout.paymentError}
    warning={checkout.checkoutWarning}
    busy={checkout.confirmingPayment}
    onRetryPayment={checkout.retryCreatePaymentSession}
    onSimulatePaid={checkout.confirmSimulatedPayment}
  />;
  if (!checkout.items.length) return <main className="mx-auto max-w-3xl px-4 py-16 text-center">
    <div className="rounded-3xl border border-[var(--border-soft)] bg-[var(--card)] px-6 py-12 shadow-sm"><h1 className="text-2xl font-bold text-[var(--fg)]">Belum ada item untuk checkout</h1><p className="mt-2 text-[var(--text-soft)]">Kembali ke keranjang dan pilih produk yang ingin dipesan.</p><Link className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[var(--primary)] px-5 py-3 font-semibold text-white" href="/buyer/cart"><ArrowLeft size={16} /> Kembali ke keranjang</Link>{checkout.error && <p role="alert" className="mt-4 text-sm text-red-600">{checkout.error}</p>}</div>
  </main>;

  return <div className="mx-auto max-w-screen-2xl space-y-6 px-3 pb-24 text-[var(--fg)] sm:px-5 lg:px-8">
    <CheckoutProfileNotice missingFields={checkout.missingProfileFields} />
    <form onSubmit={checkout.submit} className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(340px,.8fr)] lg:gap-6">
      <div className="contents lg:col-start-1 lg:row-start-1 lg:flex lg:flex-col lg:gap-5">
        <div className="order-1 lg:order-none"><CheckoutRecipientSection form={checkout.form} addresses={checkout.savedAddresses} selectedAddressId={checkout.selectedAddressId} onAddressChange={checkout.selectShippingAddress} onNotesChange={(notes) => checkout.setForm((current) => ({ ...current, notes }))} /></div>
        <div className="order-2 lg:order-none"><CheckoutShippingSection stores={checkout.storeGroups} shippingByStore={checkout.shippingByStore} postalCode={checkout.destinationPostalCode} onRateSelect={checkout.setStoreRate} /></div>
        {!checkout.hasAssembled && <div className="order-3 lg:order-none"><CheckoutPaymentSection methods={checkout.paymentMethods} bankAccounts={checkout.bankAccounts} value={checkout.paymentChoice} onChange={checkout.setPaymentChoice} /></div>}
        <div className="order-5 lg:order-none"><CheckoutActions error={checkout.error} submitting={checkout.submitting} disabled={Boolean(submitDisabledReason)} disabledReason={submitDisabledReason} orderCount={checkout.storeGroups.length} hasAssembled={checkout.hasAssembled} /></div>
      </div>
      <div className="order-4 h-fit lg:col-start-2 lg:row-start-1 lg:order-none">
        <CheckoutOrderSummary
          items={checkout.groupedItems}
          stores={checkout.storeGroups}
          shippingByStore={checkout.shippingByStore}
          feesByStore={checkout.feesByStore}
          marketplaceFeeTotal={checkout.marketplaceFeeTotal}
          subtotal={checkout.subtotal}
          shippingTotal={checkout.shippingTotal}
          actualWeightKg={checkout.actualShippingWeightKg}
          billableWeightKg={checkout.billableShippingWeightKg}
          missingProductWeight={checkout.missingProductWeight}
          hasAssembled={checkout.hasAssembled}
          cartError={checkout.cartError}
          updatingItem={checkout.updatingItem}
          onQuantityChange={checkout.changeCartLine}
        />
      </div>
    </form>
  </div>;
}
