//============================================================
// D:\aruna\apps\web\components\public\product\ProductGrid.tsx
//============================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import ProductCard from "./ProductCard";
import { Loader2, PackageSearch } from "lucide-react";

/* ================= TYPES ================= */

type ProductItem = {
  id: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  tenant?: string;
  badge?: "Best Seller" | "Promo" | "New";
  source?: "normal" | "assembled";
  created_at?: string;
};

type Props = {
  products?: ProductItem[];
};

/* ================= CONFIG ================= */

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api"
).replace(/\/api$/, "");

/* ================= COMPONENT ================= */

export default function ProductGrid({
  products: initialProducts,
}: Props) {
  const [items, setItems] = useState<ProductItem[]>(
    initialProducts ?? []
  );

  const [loading, setLoading] = useState(
    !initialProducts || initialProducts.length === 0
  );
  useEffect(() => {
    if (initialProducts && initialProducts.length > 0) {
      return;
    }

    loadProducts();
  }, [initialProducts]);

  const loadProducts = async () => {
    try {
      setLoading(true);

      const [prodRes, assembledRes] = await Promise.all([
        fetch("/api/products/public/list", {
          method: "GET",
          cache: "no-store",
        }),

        fetch("/api/assembled-products/public/list", {
          method: "GET",
          cache: "no-store",
        }),
      ]);

      const prodJson = prodRes.ok
        ? await prodRes.json()
        : { data: [] };

      const assembledJson = assembledRes.ok
        ? await assembledRes.json()
        : { data: [] };

      /* ================= NORMAL PRODUCTS ================= */

//=========================================
// components/public/product/ProductGrid.tsx
// FIX FINAL PRODUCT VARIANT = jangan null
//=========================================

// GANTI bagian NORMAL PRODUCTS saja

const normalProducts: ProductItem[] = (prodJson.data || []).map(
  (item: any) => ({
    id: String(item.id),

    // ambil semua kemungkinan field slug
  slug: String(
    item.slug ||
    item.product_slug ||
    item.seo_slug ||
    ""
  ),

    name: item.name || "Produk",

    price: Number(
      item.price ||
      item.base_price ||
      item.min_price ||
      0
    ),

    image: normalizeImage(
      item.image_url ||
      item.thumbnail ||
      item.image
    ),

    tenant:
      item.tenant_name ||
      item.unit_name ||
      "Unit Usaha",

    badge: item.is_featured
      ? "Best Seller"
      : item.is_promo
      ? "Promo"
      : item.is_new
      ? "New"
      : undefined,

    source: "normal",
    created_at: item.created_at,
  })
);

      const assembledProducts: ProductItem[] = (
        assembledJson.data || []
      ).map((item: any) => ({
        id: String(item.id),
        slug: String(item.slug || item.id),
        name: item.name || "Produk Rakitan",
        price: Number(
          item.costing?.estimated_price ||
            item.cost_estimate ||
            0
        ),
        image: normalizeImage(item.image_url),
        tenant: "Produk Rakitan",
        badge: "New",
        source: "assembled",
        created_at: item.created_at,
      }));

      /* ================= MERGE ================= */

      const merged = [
        ...normalProducts,
        ...assembledProducts,
      ];

      /* ================= SORT ================= */

      merged.sort((a, b) => {
        const da = new Date(a.created_at || 0).getTime();
        const db = new Date(b.created_at || 0).getTime();
        return db - da;
      });

      setItems(merged);
    } catch (error) {
      console.error(error);
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  const hasData = useMemo(() => items.length > 0, [items]);

  /* ================= LOADING ================= */

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center text-muted-foreground">
        <Loader2 className="w-7 h-7 animate-spin mb-3 text-emerald-500" />
        <p className="text-sm">Memuat produk...</p>
      </div>
    );
  }

  /* ================= EMPTY ================= */

  if (!hasData) {
    return (
      <div className="py-20 flex flex-col items-center justify-center text-muted-foreground">
        <PackageSearch className="w-10 h-10 mb-3 opacity-70" />
        <p className="font-medium">Belum ada produk tersedia</p>
        <p className="text-sm mt-1">
          Silakan cek kembali nanti
        </p>
      </div>
    );
  }

  /* ================= RENDER ================= */

  return (
    <section
      className="
        grid
        grid-cols-2
        sm:grid-cols-3
        md:grid-cols-4
        lg:grid-cols-5
        gap-x-3
        gap-y-6
      "
    >

      {items.map((item) => (
        <ProductCard
          key={`${item.source}-${item.id}`}

          slug={String(item.slug || item.id)}
          name={item.name}
          price={item.price}
          priceMode="SIMPLE"
          image={item.image}
          tenant={item.tenant}
          badge={item.badge}
        />
      ))}
    </section>
  );
}

/* ================= HELPERS ================= */

function normalizeImage(path?: string | null) {
  if (!path) return "/placeholder.png";

  if (path.startsWith("http")) return path;

  return `${API_BASE}${path.startsWith("/") ? "" : "/"}${path}`;
}