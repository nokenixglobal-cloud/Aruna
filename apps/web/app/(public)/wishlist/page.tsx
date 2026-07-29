//=================================================
// D:\aruna\apps\web\app\(public)\wishlist\page.tsx
//=================================================

"use client";

import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";
import { Heart } from "lucide-react";

export default function WishlistPage() {
  const wishlist: any[] = [];

  if (!wishlist.length)
    return (
      <EmptyState
        title="Wishlist Kosong"
        description="Produk yang kamu sukai akan tersimpan di sini."
      />
    );

  return (
    <div className="grid md:grid-cols-3 gap-6">
      {wishlist.map((p, i) => (
        <GlassCard key={i} className="p-4">
          <div className="h-32 bg-neutral-100 dark:bg-neutral-800 rounded-xl mb-4" />
          <h3 className="font-semibold">{p.name}</h3>
          <Heart className="text-emerald-500 mt-2" />
        </GlassCard>
      ))}
    </div>
  );
}
