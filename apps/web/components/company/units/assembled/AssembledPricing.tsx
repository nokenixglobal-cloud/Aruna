//==========================================================================
// D:\aruna\apps\web\components\company\units\assembled\AssembledPricing.tsx
//==========================================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import TextInput from "@/components/ui/forms/TextInput";

type Props = {
  unitId: string;
  assembledId: string;
};

export default function AssembledPricing({ unitId, assembledId }: Props) {
  const [components, setComponents] = useState<any[]>([]);
  const [margin, setMargin] = useState(30);

  useEffect(() => {
    fetch(`/api/${unitId}/assembled-products/${assembledId}/components`, {
      credentials: "include",
    })
      .then((r) => r.json())
      .then((res) => setComponents(res.data ?? []));
  }, [assembledId, unitId]);

  const totalCost = useMemo(
    () =>
      components.reduce(
        (sum, c) => sum + c.qty * c.cost,
        0
      ),
    [components]
  );

  const sellPrice = useMemo(
    () => Math.round(totalCost * (1 + margin / 100)),
    [totalCost, margin]
  );

  return (
    <div className="px-4 pb-32 space-y-6">
      <h2 className="text-xl font-semibold">Simulasi Harga</h2>

      <div className="rounded-xl border p-6 space-y-4">
        <div>Total Biaya Produksi: <b>Rp {totalCost.toLocaleString("id-ID")}</b></div>

        <TextInput
          label="Margin (%)"
          type="number"
          value={margin}
          onChange={(v) => setMargin(Number(v))}
        />

        <div className="text-lg font-semibold">
          Estimasi Harga Jual: Rp {sellPrice.toLocaleString("id-ID")}
        </div>
      </div>
    </div>
  );
}
