//========================================================
// D:\aruna\apps\web\components\public\product\SmartUpsell.tsx
//========================================================

"use client";

import ActionButton from "@/components/ui/buttons/ActionButton";

type Item = {
  id?: string | number;
  name?: string;
  price?: number;
};

type Props = {
  items?: Item[];
};

export default function SmartUpsell({
  items = [
    {
      id: 1,
      name: "Aksesoris Premium",
      price: 49000,
    },
    {
      id: 2,
      name: "Paket Bundling Hemat",
      price: 99000,
    },
    {
      id: 3,
      name: "Garansi Tambahan",
      price: 25000,
    },
  ],
}: Props) {
  return (
    <div className="rounded-3xl border bg-white shadow-sm p-6 space-y-5">
      <div>
        <h3 className="text-lg font-bold">
          Rekomendasi Tambahan
        </h3>
        <p className="text-sm text-gray-500 mt-1">
          Sering dibeli bersama produk ini
        </p>
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl border p-4 flex items-center justify-between gap-4"
          >
            <div>
              <p className="font-semibold text-sm">
                {item.name}
              </p>
              <p className="text-sm text-emerald-600 font-bold mt-1">
                Rp{" "}
                {Number(item.price || 0).toLocaleString(
                  "id-ID"
                )}
              </p>
            </div>

            <div className="w-28">
              <ActionButton
                variant="outline"
                size="sm"
              >
                Tambah
              </ActionButton>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-700">
        💡 Tambahkan produk pendamping untuk
        pengalaman terbaik dan hemat ongkir.
      </div>
    </div>
  );
}