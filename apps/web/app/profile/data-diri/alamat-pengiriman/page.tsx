//=========================================================
//apps\web\app\profile\data-diri\alamat-pengiriman\page.tsx
//=========================================================
"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import AddressBookScreen from "./components/AddressBookScreen";

function ShippingAddressPageContent() {
  const searchParams = useSearchParams();
  const identityFlow = searchParams.get("mode") !== "manage";
  return <AddressBookScreen key={identityFlow ? "identity" : "manage"} identityFlow={identityFlow} />;
}

export default function ShippingAddressStepPage() {
  return (
    <Suspense fallback={<div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--card)] p-6 text-center text-sm text-[var(--text-soft)]">Memuat buku alamat…</div>}>
      <ShippingAddressPageContent />
    </Suspense>
  );
}
