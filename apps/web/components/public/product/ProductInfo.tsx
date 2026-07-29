//============================================================
// D:\aruna\apps\web\components\public\product\ProductInfo.tsx
//============================================================

import Link from "next/link";
import StatusPill from "@/components/ui/common/StatusPill";

type Props = {
  product?: any;
  tenant?: any;
  price?: number;
};

export default function ProductInfo({ product, tenant, price }: Props) {
  const sold = Number(product?.sold_count || 128);
  const rating = Number(product?.rating || 4.9);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <StatusPill label="Official Store" />
        <StatusPill label="Produk Lokal" />
        <StatusPill label="Bergaransi" />
      </div>

      <div>
        <h1 className="text-3xl md:text-5xl font-bold tracking-tight leading-tight">
          {product?.name || "Nama Produk"}
        </h1>

        <div className="mt-3 flex flex-wrap gap-4 text-sm text-gray-500">
          <span>⭐ {rating}</span>
          <span>{sold.toLocaleString("id-ID")} terjual</span>
          <span>Stok siap kirim</span>
        </div>

        <p className="mt-2 text-sm text-gray-500">
          Dijual oleh{" "}
          <Link
            href={`/tenant/${tenant?.slug || "#"}`}
            className="text-emerald-600 font-semibold"
          >
            {tenant?.name || "UMKM Indonesia"}
          </Link>
        </p>
      </div>

      <div className="rounded-3xl border bg-white p-6 shadow-sm">
        <div className="text-sm text-gray-500">Harga Spesial Hari Ini</div>
        <div className="mt-1 text-4xl font-bold text-emerald-600">
          Rp {Number(price || 0).toLocaleString("id-ID")}
        </div>
        <div className="mt-2 text-sm text-gray-500">
          Harga terbaik dengan kualitas premium
        </div>
      </div>

      <div className="rounded-3xl border bg-white p-6 shadow-sm space-y-3">
        <h3 className="font-semibold text-lg">Keunggulan Produk</h3>
        <ul className="text-sm text-gray-600 space-y-2 leading-6">
          <li>✔ Material berkualitas tinggi</li>
          <li>✔ Packing aman & profesional</li>
          <li>✔ Dukungan seller responsif</li>
          <li>✔ Cocok untuk kebutuhan harian / bisnis</li>
        </ul>
      </div>
    </div>
  );
}
