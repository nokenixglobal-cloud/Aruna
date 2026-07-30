//==================================================
// apps\web\app\(public)\products\ProductsClient.tsx
//==================================================

"use client";

import { useState } from "react";


import HeroBanner from "@/components/public/hero/HeroBanner";
import CategoryQuickAccess from "@/components/public/product/CategoryQuickAccess";
import ProductGrid from "@/components/public/product/ProductGrid";

export default function ProductsClient() {

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-neutral-950 dark:text-neutral-100 transition-colors duration-300">
      {/* ================= HEADER ================= */}


      {/* ================= HERO ================= */}
      <section className="bg-white dark:bg-neutral-900 border-b dark:border-neutral-800 transition-colors">
        <HeroBanner />
      </section>

      {/* ================= CATEGORY ================= */}
      <section className="bg-gray-50 dark:bg-neutral-950 transition-colors -mt-3">
        <CategoryQuickAccess />
      </section>

      {/* ================= MAIN ================= */}
      <main className="max-w-[1440px] mx-auto px-6 py-8 space-y-6">
        {/* INFO BAR */}
        <div className="flex items-center justify-between">
        </div>

        {/* PRODUCT GRID */}
        <div className="bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-2xl p-6 transition-colors">
          <ProductGrid />
        </div>
      </main>
    </div>
  );
}
