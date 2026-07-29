//==================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\assembled-products\[Id]\preview\page.tsx
//==================================================================================

"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

export default function AssembledPreviewPage() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch(`/api/assembled-products/${id}`, { credentials: "include" })
      .then((r) => r.json())
      .then((res) => setData(res.data));
  }, [id]);

  if (!data) return null;

  return (
    <div className="px-4 pb-32 max-w-3xl mx-auto space-y-4">
      <h1 className="text-2xl font-bold">{data.name}</h1>
      <p className="text-muted-foreground">{data.description}</p>

      <div className="rounded-xl border p-4">
        <p className="font-semibold">Produk dibuat sesuai pesanan</p>
        <p className="text-sm opacity-70">
          Harga dihitung berdasarkan pilihan Anda
        </p>
      </div>
    </div>
  );
}
