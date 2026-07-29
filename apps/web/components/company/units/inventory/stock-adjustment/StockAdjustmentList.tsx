//==============================================================================================
//D:\aruna\apps\web\components\company\units\inventory\stock-adjustment\StockAdjustmentList.tsx
//==============================================================================================

"use client";

import { useParams } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionBar from "@/components/ui/common/ActionBar";
import QuickAction from "@/components/ui/buttons/QuickAction";
import SearchInput from "@/components/ui/forms/SearchInput";
import GlassCard from "@/components/ui/cards/GlassCard";
import SectionTitle from "@/components/ui/common/SectionTitle";
import CartTable from "@/components/ui/tables/CartTable";
import StatusPill from "@/components/ui/common/StatusPill";

export default function StockAdjustmentList() {
  const params = useParams();
  const unitId = params?.unitId as string;

  return (
    <div className="space-y-6">
      <PageHeader title="Stock Adjustment" subtitle="Penyesuaian stok manual" />

      <ActionBar>
        <SearchInput placeholder="Cari produk / alasan / referensi" />
        <QuickAction
          label="Tambah Adjustment"
          href={`/dashboard/${unitId}/jasa-produksi/inventory/stock-adjustment/create`}
        />
      </ActionBar>

      <GlassCard>
        <SectionTitle title="Daftar Adjustment" subtitle="Riwayat penyesuaian" />

        <CartTable
          columns={[
            { key: "date", label: "Tanggal" },
            { key: "reason", label: "Alasan" },
            { key: "items", label: "Item" },
            { key: "qty", label: "Qty" },
            { key: "status", label: "Status" },
          ]}
          renderCell={{
            status: (v: string) => <StatusPill label={v} status="warning" />,
          }}
          data={[]}
        />
      </GlassCard>
    </div>
  );
}