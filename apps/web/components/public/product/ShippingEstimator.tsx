//========================================================
// D:\aruna\apps\web\components\public\product\ShippingEstimator.tsx
//========================================================

"use client";

import { useMemo, useState } from "react";

type Props = {
  baseCost?: number;
};

export default function ShippingEstimator({
  baseCost = 18000,
}: Props) {
  const [city, setCity] = useState("Jakarta");
  const [courier, setCourier] = useState("Regular");

  const estimate = useMemo(() => {
    const cityFactor =
      city === "Papua"
        ? 2.4
        : city === "Makassar"
        ? 1.5
        : city === "Surabaya"
        ? 1.2
        : 1;

    const courierFactor =
      courier === "Express"
        ? 1.8
        : courier === "Same Day"
        ? 2.5
        : 1;

    return Math.round(
      baseCost * cityFactor * courierFactor
    );
  }, [city, courier, baseCost]);

  const eta = useMemo(() => {
    if (courier === "Same Day") return "Hari ini";
    if (courier === "Express") return "1 - 2 hari";
    if (city === "Papua") return "4 - 7 hari";
    return "2 - 4 hari";
  }, [city, courier]);

  return (
    <div className="rounded-3xl border bg-white shadow-sm p-6 space-y-5">
      <div>
        <h3 className="text-lg font-bold">
          Estimasi Pengiriman
        </h3>
        <p className="text-sm text-gray-500 mt-1">
          Cek ongkir & waktu tiba
        </p>
      </div>

      <div className="grid gap-4">
        <div>
          <label className="text-sm font-medium">
            Tujuan
          </label>
          <select
            value={city}
            onChange={(e) =>
              setCity(e.target.value)
            }
            className="mt-2 w-full rounded-2xl border px-4 py-3 bg-white"
          >
            <option>Jakarta</option>
            <option>Surabaya</option>
            <option>Makassar</option>
            <option>Papua</option>
          </select>
        </div>

        <div>
          <label className="text-sm font-medium">
            Kurir
          </label>
          <select
            value={courier}
            onChange={(e) =>
              setCourier(e.target.value)
            }
            className="mt-2 w-full rounded-2xl border px-4 py-3 bg-white"
          >
            <option>Regular</option>
            <option>Express</option>
            <option>Same Day</option>
          </select>
        </div>
      </div>

      <div className="rounded-2xl bg-gray-50 border p-4 space-y-3">
        <div className="flex justify-between text-sm">
          <span>Ongkir</span>
          <span className="font-semibold">
            Rp {estimate.toLocaleString("id-ID")}
          </span>
        </div>

        <div className="flex justify-between text-sm">
          <span>Estimasi Tiba</span>
          <span className="font-semibold text-emerald-600">
            {eta}
          </span>
        </div>
      </div>

      <div className="rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-700">
        🚚 Pilih layanan tercepat sesuai kebutuhan Anda.
      </div>
    </div>
  );
}