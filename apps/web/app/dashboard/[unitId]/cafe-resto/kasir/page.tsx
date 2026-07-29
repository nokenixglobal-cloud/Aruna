//===================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\cafe-resto\kasir\page.tsx
//===================================================================

"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import GlobalPosPenjualan, {
  PosItem,
} from "@/components/company/units/pos-penjualan/GlobalPosPenjualan";

const API_BASE =
  (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(
    /\/api$/,
    ""
  );

export default function CafeRestoPOSPage() {
  const params = useParams();
  const unitId = params?.unitId as string; //  

  const [products, setProducts] = useState<PosItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadProducts = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/products`, {
        credentials: "include",
      });
      const result = await res.json();
      const mapped: PosItem[] = (result.data || [])
        .filter((p: any) => p.unit_uuid === unitId)
        .map((p: any) => {
          const isVariant = p.price_mode === "VARIANT";
          const variantPrices =
            p.variants
              ?.map((v: any) => v.price)
              .filter((v: any) => typeof v === "number") || [];
          const price = isVariant
            ? variantPrices.length
              ? Math.min(...variantPrices)
              : 0
            : p.price || 0;
          const image =
            p.image_url ||
            (p.gallery && p.gallery.length ? p.gallery[0] : null);

          const fullImage = image
            ? image.startsWith("http")
              ? image
              : `${API_BASE}${image.startsWith("/") ? "" : "/"}${image}`
            : null;
          return {
            id: p.id,
            name: p.name,
            price,
            qty: 0,
            unit: "item",
            image_url: fullImage,  
          };
        })
        .filter((p: PosItem) => p.price > 0)

      setProducts(mapped);
    } catch (err) {
      console.error("Gagal load produk POS", err);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    if (unitId) loadProducts();
  }, [unitId]);

  if (loading) {
    return <div className="p-6">Memuat produk...</div>;
  }
  return (
    <GlobalPosPenjualan
      products={products}
    />
  );
}