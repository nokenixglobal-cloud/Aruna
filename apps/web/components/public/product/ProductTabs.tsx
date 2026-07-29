//============================================================
// D:\aruna\apps\web\components\public\product\ProductTabs.tsx
//============================================================

"use client";

import { useState } from "react";

type Props = {
  product?: any;
};

export default function ProductTabs({ product }: Props) {
  const [tab, setTab] = useState("deskripsi");

  const tabs = [
    { key: "deskripsi", label: "Deskripsi" },
    { key: "spesifikasi", label: "Spesifikasi" },
    { key: "review", label: "Review" },
    { key: "faq", label: "FAQ" },
  ];

  return (
    <div className="rounded-3xl border bg-white shadow-sm overflow-hidden">
      <div className="flex flex-wrap border-b bg-gray-50">
        {tabs.map((item) => {
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              onClick={() => setTab(item.key)}
              className={`px-6 py-4 text-sm font-semibold transition ${
                active
                  ? "text-emerald-600 border-b-2 border-emerald-600 bg-white"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="p-6 md:p-8 text-sm text-gray-700 leading-7">
        {tab === "deskripsi" && (
          <div className="space-y-4">
            <h3 className="text-lg font-bold">Deskripsi Produk</h3>
            <p>
              {product?.description ||
                product?.short_description ||
                "Produk premium dengan kualitas terbaik, dirancang untuk kebutuhan modern dan penggunaan jangka panjang."}
            </p>
          </div>
        )}

        {tab === "spesifikasi" && (
          <div className="space-y-4">
            <h3 className="text-lg font-bold">Spesifikasi</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl border p-4">
                <div className="text-gray-500">Kategori</div>
                <div className="font-semibold">{product?.category_name || "Umum"}</div>
              </div>
              <div className="rounded-2xl border p-4">
                <div className="text-gray-500">Brand</div>
                <div className="font-semibold">{product?.brand || "Aruna"}</div>
              </div>
              <div className="rounded-2xl border p-4">
                <div className="text-gray-500">Berat</div>
                <div className="font-semibold">{product?.weight || "-"}</div>
              </div>
              <div className="rounded-2xl border p-4">
                <div className="text-gray-500">Kondisi</div>
                <div className="font-semibold">Baru</div>
              </div>
            </div>
          </div>
        )}

        {tab === "review" && (
          <div className="space-y-4">
            <h3 className="text-lg font-bold">Ulasan Pembeli</h3>
            <div className="rounded-2xl border p-4">
              ⭐⭐⭐⭐⭐ <br />
              Produk bagus, packing rapi, pengiriman cepat.
            </div>
            <div className="rounded-2xl border p-4">
              ⭐⭐⭐⭐⭐ <br />
              Sesuai deskripsi dan kualitas memuaskan.
            </div>
          </div>
        )}

        {tab === "faq" && (
          <div className="space-y-4">
            <h3 className="text-lg font-bold">FAQ</h3>
            <div>
              <p className="font-semibold">Apakah produk ready stock?</p>
              <p>Ya, selama tombol beli aktif maka stok tersedia.</p>
            </div>
            <div>
              <p className="font-semibold">Berapa lama pengiriman?</p>
              <p>Estimasi tergantung lokasi tujuan dan kurir.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
