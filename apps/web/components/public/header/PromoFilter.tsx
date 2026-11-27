//==================================================
// apps/web/components/public/header/PromoFilter.tsx
//==================================================

"use client";

import {
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";

import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";

export default function PromoFilter() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // =====================================================
  // STATE
  // =====================================================

  const active =
    searchParams.get("promo") === "1";

  // =====================================================
  // TOGGLE
  // =====================================================

  const togglePromo = () => {
    const params =
      new URLSearchParams(
        searchParams.toString(),
      );

    if (active) {
      params.delete("promo");
    } else {
      params.set("promo", "1");
    }

    const query =
      params.toString();
    const isProductContext = pathname === "/products" || (pathname === "/search" && Boolean(searchParams.get("q")));
    const targetPath = isProductContext || active ? pathname : "/products";

    router.push(
      query
        ? `${targetPath}?${query}`
        : targetPath,
    );
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div
      className="
        flex
        shrink-0
        items-center
      "
    >
      <CheckboxFilterItem
        label="Produk Promo"
        checked={active}
        onChange={togglePromo}
      />
    </div>
  );
}
