//========================================================
// D:\aruna\apps\web\components\public\product\StickyBuyBar.tsx
//========================================================

"use client";

import ActionButton from "@/components/ui/buttons/ActionButton";

type Props = {
  price?: number;
};

export default function StickyBuyBar({ price = 0 }: Props) {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t shadow-2xl p-3 md:hidden">
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <p className="text-xs text-gray-500">Harga</p>
          <p className="font-bold text-emerald-600">
            Rp {price.toLocaleString("id-ID")}
          </p>
        </div>

        <div className="flex-[2]">
          <ActionButton variant="primary" size="lg">
            Beli Sekarang
          </ActionButton>
        </div>
      </div>
    </div>
  );
}