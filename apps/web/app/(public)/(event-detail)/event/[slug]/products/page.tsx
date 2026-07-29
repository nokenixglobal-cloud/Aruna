//=============================================================================
// D:\aruna\apps\web\app\(public)\(event-detail)\event\[slug]\products\page.tsx
//=============================================================================

"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import SectionTitle from "@/components/ui/common/SectionTitle";
import GlassCard from "@/components/ui/cards/GlassCard";
import SmartImage from "@/components/ui/common/SmartImage";
import { ShoppingBag } from "lucide-react";

type Product = {
  id: string;
  name: string;
  price: number;
  image_url?: string;
  stock?: number;
};

export default function EventProductsPage() {
  const { slug } = useParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "").replace("/api", "");

  useEffect(() => {
    if (!slug) return;

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/events/${slug}/products`)
      .then((res) => res.json())
      .then((json) => {
        const data = Array.isArray(json) ? json : json?.data || [];
        setProducts(data);
      })
      .finally(() => setLoading(false));
  }, [slug]);

  return (
    <main className="max-w-[1440px] mx-auto px-6 py-10 space-y-10">

      <SectionTitle
        title="Produk di Event Ini"
        subtitle="Semua produk yang tersedia selama event berlangsung"
      />

      {loading ? (
        <div className="text-center py-20 text-slate-400">Memuat produk...</div>
      ) : products.length === 0 ? (
        <div className="py-24 flex flex-col items-center justify-center text-slate-400">
          <ShoppingBag size={48} className="mb-4 opacity-40" />
          <p>Belum ada produk di event ini</p>
        </div>
      ) : (

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">

          {products.map((p) => (
            <GlassCard
              key={p.id}
              className="group p-0 overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl"
            >
              {/* IMAGE */}
              <div className="relative aspect-square overflow-hidden">
                {p.image_url ? (
                  <SmartImage
                    src={`${API_BASE}${p.image_url}`}
                    alt={p.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-gray-400 bg-slate-100 dark:bg-slate-800">
                    No Image
                  </div>
                )}
              </div>

              {/* INFO */}
              <div className="p-5 space-y-2">
                <h3 className="font-semibold text-sm line-clamp-2">{p.name}</h3>

                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>
                    Stok:{" "}
                    <span className="font-medium text-gray-700 dark:text-gray-200">
                      {p.stock ?? 0}
                    </span>
                  </span>
                </div>

                <div className="pt-2 text-lg font-bold text-primary">
                  Rp {p.price.toLocaleString("id-ID")}
                </div>
              </div>
            </GlassCard>
          ))}

        </div>
      )}
    </main>
  );
}
