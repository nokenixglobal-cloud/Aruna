//========================================================
// D:\aruna\apps\web\components\public\product\FlashSaleTimer.tsx
//========================================================

"use client";

import { useEffect, useState } from "react";

type Props = {
  hours?: number;
  minutes?: number;
  seconds?: number;
  discount?: number;
};

export default function FlashSaleTimer({
  hours = 2,
  minutes = 45,
  seconds = 30,
  discount = 18,
}: Props) {
  const [timeLeft, setTimeLeft] = useState(
    hours * 3600 + minutes * 60 + seconds
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) return 0;
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const h = Math.floor(timeLeft / 3600);
  const m = Math.floor((timeLeft % 3600) / 60);
  const s = timeLeft % 60;

  const pad = (n: number) =>
    n.toString().padStart(2, "0");

  return (
    <div className="rounded-3xl border bg-white shadow-sm p-6 space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold">
            Flash Sale
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            Promo terbatas, jangan sampai habis
          </p>
        </div>

        <div className="rounded-2xl bg-red-50 px-4 py-2 text-sm font-bold text-red-600">
          -{discount}%
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 text-center">
        <TimeBox label="Jam" value={pad(h)} />
        <TimeBox label="Menit" value={pad(m)} />
        <TimeBox label="Detik" value={pad(s)} />
      </div>

      <div className="rounded-2xl bg-red-50 p-4 text-sm text-red-700">
        🔥 Banyak pembeli checkout saat promo
        berlangsung.
      </div>

      {timeLeft === 0 && (
        <div className="rounded-2xl bg-gray-100 p-4 text-sm text-gray-600">
          Promo telah berakhir. Tunggu promo berikutnya.
        </div>
      )}
    </div>
  );
}

function TimeBox({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border bg-gray-50 p-4">
      <p className="text-2xl font-bold">
        {value}
      </p>
      <p className="text-xs text-gray-500 mt-1">
        {label}
      </p>
    </div>
  );
}