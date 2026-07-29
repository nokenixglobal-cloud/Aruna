//========================================================
// D:\aruna\apps\web\components\public\product\RecommendedProducts.tsx
//========================================================

"use client";

import Image from "next/image";
import Link from "next/link";

type Item = {
  id?: string | number;
  slug?: string;
  name?: string;
  image?: string;
  price?: number;
};

type Props = {
  items?: Item[];
};

export default function RecommendedProducts({
  items = [
    {
      id: 1,
      slug: "produk-a",
      name: "Produk Premium A",
      image: "/placeholder.png",
      price: 129000,
    },
    {
      id: 2,
      slug: "produk-b",
      name: "Produk Premium B",
      image: "/placeholder.png",
      price: 189000,
    },
    {
      id: 3,
      slug: "produk-c",
      name: "Produk Premium C",
      image: "/placeholder.png",
      price: 259000,
    },
    {
      id: 4,
      slug: "produk-d",
      name: "Produk Premium D",
      image: "/placeholder.png",
      price: 99000,
    },
  ],
}: Props) {
  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-2xl font-bold">
          Produk Rekomendasi
        </h3>
        <p className="text-sm text-gray-500 mt-1">
          Pilihan lain yang mungkin Anda suka
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {items.map((item) => (
          <Link
            key={item.id}
            href={`/products/${item.slug || "#"}`}
            className="rounded-3xl border bg-white shadow-sm overflow-hidden hover:shadow-md transition"
          >
            <div className="relative aspect-square bg-gray-50">
              <Image
                src={item.image || "/placeholder.png"}
                alt={item.name || "Produk"}
                fill
                className="object-cover"
                unoptimized
              />
            </div>

            <div className="p-4 space-y-2">
              <h4 className="font-semibold text-sm line-clamp-2 min-h-[40px]">
                {item.name}
              </h4>

              <p className="font-bold text-emerald-600">
                Rp{" "}
                {Number(
                  item.price || 0
                ).toLocaleString("id-ID")}
              </p>

              <p className="text-xs text-gray-500">
                Lihat Detail →
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}