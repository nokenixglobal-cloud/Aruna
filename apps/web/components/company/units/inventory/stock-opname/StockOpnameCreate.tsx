//========================================================================================
// D:\aruna\apps\web\components\company\units\inventory\stock-opname\StockOpnameCreate.tsx
//========================================================================================

"use client";

import { useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import FormSection from "@/components/ui/forms/FormSection";
import SelectInput from "@/components/ui/forms/SelectInput";
import DatePicker from "@/components/ui/forms/DatePicker";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import TextInput from "@/components/ui/forms/TextInput";
import AutoCompleteInput from "@/components/ui/forms/AutoCompleteInput";
import CartTable from "@/components/ui/tables/CartTable";
import ActionBar from "@/components/ui/common/ActionBar";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SummaryCard from "@/components/ui/cards/SummaryCard";

interface Props {
  backUrl?: string;
}

export default function StockOpnameCreate({ backUrl }: Props) {
  const params = useParams();
  const router = useRouter();
  const unitId = params?.unitId as string;

  /* ================= MASTER ================= */
  const [warehouseId, setWarehouseId] = useState<string | null>(null);
  const [date, setDate] = useState<string>("");
  const [note, setNote] = useState("");

  /* ================= ITEM ================= */
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [systemStock, setSystemStock] = useState<number>(0);
  const [physicalStock, setPhysicalStock] = useState<number>(0);

  const [items, setItems] = useState<any[]>([]);

  const addItem = () => {
    if (!selectedProduct) return;

    setItems((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        name: selectedProduct.name,
        system: systemStock,
        physical: physicalStock,
        diff: physicalStock - systemStock,
      },
    ]);

    setSelectedProduct(null);
    setSystemStock(0);
    setPhysicalStock(0);
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const totalDiff = useMemo(
    () => items.reduce((s, i) => s + i.diff, 0),
    [items]
  );

  const handleSave = async () => {
    if (!warehouseId || items.length === 0) return;

    // submit ke backend nanti
    router.push(backUrl || `/dashboard/${unitId}/jasa-produksi/inventory/stock-opname`);
  };

  return (
    <div className="space-y-6 pb-32">

      <PageHeader
        title="Stock Opname"
        subtitle="Pencatatan stok fisik"
      />

      {/* ================= INFO ================= */}
      <GlassCard>
        <FormSection title="Informasi Umum">
          <div className="grid md:grid-cols-2 gap-4">
            <SelectInput
              label="Gudang"
              value={warehouseId ?? ""}
              onChange={(v) => setWarehouseId(v || null)}
              options={[]}
            />

            <DatePicker
              label="Tanggal"
              value={date}
              onChange={(v) => setDate(v ?? "")}
            />
          </div>

          <TextAreaInput
            label="Catatan"
            value={note}
            onChange={setNote}
          />
        </FormSection>
      </GlassCard>

      {/* ================= ADD ITEM ================= */}
      <GlassCard>
        <FormSection title="Tambah Item">
          <div className="grid md:grid-cols-4 gap-4 items-end">
            <AutoCompleteInput
              label="Produk"
              fetchUrl="/api/products"
              value={selectedProduct?.id}
              valueKey="id"
              labelKey="name"
              onChange={(val, data: any) => {
                setSelectedProduct(data);
                setSystemStock(data?.stock ?? 0);
              }}
            />

            <TextInput
              label="Stock Sistem"
              value={systemStock}
              disabled
            />

            <TextInput
              label="Stock Fisik"
              type="number"
              value={physicalStock}
              onChange={(v) => setPhysicalStock(Number(v))}
            />

            <ActionButton onClick={addItem}>
              + Tambah
            </ActionButton>
          </div>
        </FormSection>
      </GlassCard>

      {/* ================= TABLE ================= */}
      <GlassCard>
        <FormSection title="Daftar Opname">
          <CartTable
            columns={[
              { key: "name", label: "Produk" },
              { key: "system", label: "System" },
              { key: "physical", label: "Fisik" },
              { key: "diff", label: "Selisih" },
              { key: "action", label: "" },
            ]}
            data={items.map((i) => ({
              name: i.name,
              system: i.system,
              physical: i.physical,
              diff: i.diff,
              action: (
                <button
                  onClick={() => removeItem(i.id)}
                  className="text-red-500"
                >
                  Hapus
                </button>
              ),
            }))}
          />
        </FormSection>
      </GlassCard>

      {/* ================= SUMMARY ================= */}
      <SummaryCard label="Total Selisih" value={totalDiff} />

      {/* ================= ACTION ================= */}
      <ActionBar align="right">
        <ActionButton
          variant="secondary"
          onClick={() =>
            router.push(
              backUrl ||
                `/dashboard/${unitId}/jasa-produksi/inventory/stock-opname`
            )
          }
        >
          Batal
        </ActionButton>

        <ActionButton variant="primary" onClick={handleSave}>
          Simpan Opname
        </ActionButton>
      </ActionBar>
    </div>
  );
}