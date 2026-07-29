//======================================================================================
// D:\aruna\apps\web\components\company\units\inventory\stock-opname\StockOpnameList.tsx
//======================================================================================

"use client";

import { useParams, useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionBar from "@/components/ui/common/ActionBar";
import QuickAction from "@/components/ui/buttons/QuickAction";
import SearchInput from "@/components/ui/forms/SearchInput";
import GlassCard from "@/components/ui/cards/GlassCard";
import SectionTitle from "@/components/ui/common/SectionTitle";
import CartTable from "@/components/ui/tables/CartTable";
import StatusPill from "@/components/ui/common/StatusPill";

export default function StockOpnameList() {
  const params = useParams();
  const unitId = params?.unitId as string;

  return (
    <div className="space-y-6">

      <PageHeader
        title="Stock Opname"
        subtitle="Pemeriksaan & penyesuaian stok fisik"
      />

      <ActionBar>
        <SearchInput placeholder="Cari produk / gudang / referensi" />

        <QuickAction
          label="Buat Opname"
          href={`/dashboard/${unitId}/jasa-produksi/inventory/stock-opname/create`}
        />
      </ActionBar>

      <GlassCard>
        <SectionTitle
          title="Daftar Stock Opname"
          subtitle="Riwayat pemeriksaan stok"
        />

        <CartTable
          columns={[
            { key: "date", label: "Tanggal" },
            { key: "warehouse", label: "Gudang" },
            { key: "items", label: "Item" },
            { key: "difference", label: "Selisih" },
            { key: "status", label: "Status" },
          ]}
          renderCell={{
            status: (v: string) => (
              <StatusPill label={v} status="warning" />
            ),
          }}
          data={[]}
        />
      </GlassCard>
    </div>
  );
}