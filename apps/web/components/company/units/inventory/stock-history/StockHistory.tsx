//====================================================================================
// D:\aruna\apps\web\components\company\units\inventory\stock-history\StockHistory.tsx
//====================================================================================

"use client";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SectionTitle from "@/components/ui/common/SectionTitle";
import CartTable from "@/components/ui/tables/CartTable";

export default function StockHistory() {
  return (
    <div className="space-y-6">
      <PageHeader title="Stock History" subtitle="Riwayat pergerakan stok" />

      <GlassCard>
        <SectionTitle title="History" />

        <CartTable
          columns={[
            { key: "date", label: "Tanggal" },
            { key: "type", label: "Tipe" },
            { key: "product", label: "Produk" },
            { key: "qty", label: "Qty" },
          ]}
          data={[]}
        />
      </GlassCard>
    </div>
  );
}