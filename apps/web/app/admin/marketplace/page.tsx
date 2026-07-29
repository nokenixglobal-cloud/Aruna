//====================================================
// D:\aruna\apps\web\app\admin\marketplace\page.tsx
//====================================================

"use client";

import AdminGuard from "../adminGuard";
import PageHeader from "@/components/ui/common/PageHeader";
import InteractiveCard from "@/components/ui/cards/InteractiveCard";
import {
  Store,
  Layers, 
  Tags,
  Package,
  SlidersHorizontal,
  Ruler,
} from "lucide-react";
import Link from "next/link";

export default function AdminMarketplacePage() {
  const marketplaceMenu = [

    {
      title: "Product Class",
      description: "Kelola klasifikasi utama produk (fisik, digital, jasa, dll).",
      href: "/admin/marketplace/product-classes",
      icon: <Layers className="w-8 h-8" />,
    },

    {
      title: "Products Configuration",
      description: "Kelola kategori produk yang digunakan di Marketplace.",
      href: "/admin/marketplace/products-configuration",
      icon: <Tags className="w-8 h-8" />,
    },

    {
      title: "Satuan Unit",
      description:
        "Kelola master satuan produk (pcs, kg, liter, dll).",
      icon: <Ruler className="w-8 h-8" />,
      href: "/admin/marketplace/product-units",
    },

    {
      title: "Brand Produk",
      description: "Kelola brand / merek produk Marketplace.",
      href: "/admin/marketplace/brands",
      icon: <Package className="w-8 h-8" />,
    },
  ];

  return (
    <AdminGuard>
      <div className="space-y-8">
        <PageHeader
          title="Marketplace"
          subtitle="Kelola master & konfigurasi aplikasi Marketplace"
          icon={<Store className="w-10 h-10 text-teal-400" />}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-2 gap-6">
          {marketplaceMenu.map((item) => (
            <Link key={item.title} href={item.href}>
              <InteractiveCard className="h-full p-6 cursor-pointer transition-all hover:scale-[1.015] hover:border-teal-400/40 dark:hover:border-teal-300/40">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-2xl bg-teal-500/10 dark:bg-teal-400/10 text-teal-500 dark:text-teal-300">
                    {item.icon}
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-1">
                      {item.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {item.description}
                    </p>
                  </div>
                </div>
              </InteractiveCard>
            </Link>
          ))}
        </div>
      </div>
    </AdminGuard>
  );
}
