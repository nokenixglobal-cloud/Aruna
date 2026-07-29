//==========================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\jasa-produksi\penjualan\page.tsx
//==========================================================================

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

export default function JasaProduksiPenjualanPage() {
  const params = useParams();
  const unitId = params?.unitId as string; //  

  const [products, setProducts] = useState<PosItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadProducts = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/products?unit_uuid=${unitId}`, {
        credentials: "include",
      });
      const result = await res.json();
      const mapped: PosItem[] = (result.data || [])
        .filter((p: any) => !p.unit_uuid || String(p.unit_uuid) === String(unitId))
        .flatMap((p: any) => {
          const image =
            p.image_url ||
            (p.gallery && p.gallery.length ? p.gallery[0] : null);

          const fullImage = image
            ? image.startsWith("http")
              ? image
              : `${API_BASE}${image.startsWith("/") ? "" : "/"}${image}`
            : null;

        const baseUnit =
          p.base_unit?.id ||
          (Array.isArray(p.units)
            ? p.units.find((u: any) => u.is_base)?.unit_id
            : "") ||
          "";

          const isVariant = p.price_mode === "VARIANT";

          // 🔥 VARIANT MODE
          if (isVariant && p.variants?.length) {
            return p.variants.map((v: any) => ({
              id: v.id,
              product_id: p.id,
              variant_id: v.id,
              name: v.name || `${p.name}`,
              price: Number(v.price) || 0,
              qty: 0,
              unit: baseUnit,
              stock: Number(v.stock) || 0,
              warehouse: "-",
              image_url: fullImage,

              // 🔥 TAMBAHKAN INI
              units: Array.isArray(v.units) && v.units.length > 0
                ? v.units.map((u: any) => ({
                    unit_id: String(u.unit_id),
                    name: String(u.name),
                    price: Number(u.price || 0),
                    is_base: Boolean(u.is_base),
                  }))
                : Array.isArray(p.units)
                ? p.units.map((u: any) => ({
                    unit_id: String(u.unit_id),
                    name: String(u.name),
                    price: Number(u.price || 0),
                    is_base: Boolean(u.is_base),
                  }))
                : [],
            }));
          }

          // 🔥 PRODUCT BIASA
          return [
            {
              id: p.id,
              name: p.name,
              price: Number(p.price) || 0,
              qty: 0,
              unit: baseUnit,
              stock: Number(p.stock) || 0,
              warehouse: p.warehouse?.name || "-",
              image_url: fullImage,

              // 🔥 INI YANG HILANG
              units: Array.isArray(p.units)
                ? p.units.map((u: any) => ({
                    unit_id: String(u.unit_id),
                    name: String(u.name),
                    price: Number(u.price || 0),
                    is_base: Boolean(u.is_base),
                  }))
                : [],
            },
          ];
        })
        .filter((p: any) => Number(p.price) > 0);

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