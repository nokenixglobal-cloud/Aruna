//========================================================
// D:\aruna\apps\web\components\public\product\LiveSalesWidget.tsx
//========================================================

"use client";

import { useEffect, useState } from "react";

type Props = {
  sold?: number;
  viewers?: number;
};

export default function LiveSalesWidget({
  sold = 1287,
  viewers = 23,
}: Props) {
  const [liveViewers, setLiveViewers] = useState(viewers);

  useEffect(() => {
    const timer = setInterval(() => {
      setLiveViewers((prev) => {
        const change =
          Math.floor(Math.random() * 5) - 2; // -2 to +2
        const next = prev + change;

        if (next < 5) return 5;
        if (next > 99) return 99;

        return next;
      });
    }, 4000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="rounded-3xl border bg-white shadow-sm p-6 space-y-4">
      <div>
        <h3 className="text-lg font-bold">
          Aktivitas Produk
        </h3>
        <p className="text-sm text-gray-500 mt-1">
          Data pembelian & minat realtime
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-gray-50 border p-4">
          <p className="text-xs text-gray-500">
            Total Terjual
          </p>
          <p className="mt-1 text-2xl font-bold">
            {sold.toLocaleString("id-ID")}
          </p>
        </div>

        <div className="rounded-2xl bg-gray-50 border p-4">
          <p className="text-xs text-gray-500">
            Sedang Melihat
          </p>
          <p className="mt-1 text-2xl font-bold text-emerald-600">
            {liveViewers}
          </p>
        </div>
      </div>

      <div className="rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-700">
        🔥 Produk sedang ramai dilihat.
        Kesempatan terbaik beli sekarang.
      </div>
    </div>
  );
}