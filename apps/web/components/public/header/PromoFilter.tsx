//===========================================================
// D:\aruna\apps\web\components\public\header\PromoFilter.tsx
//===========================================================


"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";

export default function PromoFilter() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const active = searchParams.get("promo") === "1";

  const togglePromo = () => {
    const params = new URLSearchParams(searchParams.toString());
    if (active) params.delete("promo");
    else params.set("promo", "1");

    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="flex items-center gap-3">
      <CheckboxFilterItem
        label="Produk Promo"
        checked={active}
        onChange={togglePromo}
      />
    </div>
  );
}
