//==============================================================================
// D:\aruna\apps\web\components\company\units\inventory\stock-in\StockInList.tsx
//==============================================================================

"use client";

import { useParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionBar from "@/components/ui/common/ActionBar";
import ActionButton from "@/components/ui/buttons/ActionButton";
import QuickAction from "@/components/ui/buttons/QuickAction";
import SearchInput from "@/components/ui/forms/SearchInput";
import GlassCard from "@/components/ui/cards/GlassCard";
import SectionTitle from "@/components/ui/common/SectionTitle";
import CartTable from "@/components/ui/tables/CartTable";
import StatusPill from "@/components/ui/common/StatusPill";
import SelectPremium from "@/components/ui/forms/SelectPremium";

type StockInRow = {
  date: string;
  reference: string;
  warehouse: string;
  items: string;
  qty: number;
  status: string;
};

type Gudang = {
  id: string;
  nama: string;
};

export default function StockInList() {
  const router = useRouter();
  const params = useParams();
  const unitId = params?.unitId as string;

  const [gudangOptions, setGudangOptions] = useState<
    { label: string; value: string }[]
  >([]);

  const loadGudang = async () => {
    try {
      const API = process.env.NEXT_PUBLIC_API_URL!;

      const res = await fetch(
        `${API}/units/${unitId}/warehouses`,
        {
          credentials: "include",
        }
      );

      if (!res.ok) {
        console.error("Gagal fetch gudang:", res.status);
        return;
      }

      const json = await res.json();
      const list = Array.isArray(json) ? json : json.data || [];

      const mapped = list.map((g: any) => ({
        label: g.name,
        value: g.id,
      }));

      setGudangOptions(mapped);
    } catch (err) {
      console.error("Failed load gudang:", err);
    }
  };

  useEffect(() => {
    if (unitId) loadGudang();
  }, [unitId]);


  return (
    <div className="space-y-6">

      {/* HEADER */}
      <PageHeader
        title="Stock In"
        subtitle="Penerimaan barang masuk ke inventory"
        className="mt-3"
        actions={
          <ActionButton
            variant="outline"
            icon={<ArrowLeft size={18} />}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }
      />

      {/* ACTION BAR */}
      <ActionBar layout="custom">
        <div className="flex w-full items-center justify-between gap-3">
          
          {/* LEFT (dibatasi max width) */}
          <div className="flex gap-3 flex-1 max-w-[70%]">

            {/* SEARCH */}
            <div className="flex-[0.9] min-w-[180px]">
              <SearchInput placeholder="Cari produk / supplier / referensi" />
            </div>

            {/* RANGE */}
            <div className="flex-[0.6] min-w-[140px]">
              <SelectPremium
                value=""
                onChange={() => {}}
                options={[
                  { label: "7 Hari", value: "7d" },
                  { label: "30 Hari", value: "30d" },
                  { label: "90 Hari", value: "90d" },
                ]}
              />
            </div>

            {/* GUDANG */}
            <div className="flex-[0.6] min-w-[140px]">
              <SelectPremium
                value=""
                onChange={() => {}}
                options={gudangOptions}
                placeholder="Semua Gudang"
              />
            </div>

          </div>

          {/* RIGHT (fixed, tidak keganggu) */}
          <div className="flex-shrink-0">
            <QuickAction
              label="Tambah Stock In"
              href={`/dashboard/${unitId}/jasa-produksi/inventory/stock-in/create`}
            />
          </div>

        </div>
      </ActionBar>

      {/* SUMMARY */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <GlassCard>
          <p className="text-sm text-gray-500">Total Transaksi</p>
          <p className="text-xl font-semibold">0</p>
        </GlassCard>

        <GlassCard>
          <p className="text-sm text-gray-500">Total Qty</p>
          <p className="text-xl font-semibold">0</p>
        </GlassCard>

        <GlassCard>
          <p className="text-sm text-gray-500">Hari Ini</p>
          <p className="text-xl font-semibold">0</p>
        </GlassCard>
      </div>

      {/* TABLE */}
      <GlassCard>
        <SectionTitle
          title="Daftar Stock In"
          subtitle="Riwayat barang masuk"
        />

        <CartTable<StockInRow>
          columns={[
            { key: "date", label: "Tanggal" },
            { key: "reference", label: "Referensi" },
            { key: "warehouse", label: "Gudang" },
            { key: "items", label: "Item" },
            { key: "qty", label: "Total Qty" },
            {
              key: "status",
              label: "Status",
              render: (row) => (
                <StatusPill label={row.status} status="success" />
              ),
            },
          ]}
          data={[]}
        />
      </GlassCard>
    </div>
  );
}