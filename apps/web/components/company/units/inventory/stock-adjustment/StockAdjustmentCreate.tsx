//================================================================================================
// D:\aruna\apps\web\components\company\units\inventory\stock-adjustment\StockAdjustmentCreate.tsx
//================================================================================================

"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import FormSection from "@/components/ui/forms/FormSection";
import SelectInput from "@/components/ui/forms/SelectInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import TextInput from "@/components/ui/forms/TextInput";
import AutoCompleteInput from "@/components/ui/forms/AutoCompleteInput";
import CartTable from "@/components/ui/tables/CartTable";
import ActionBar from "@/components/ui/common/ActionBar";
import ActionButton from "@/components/ui/buttons/ActionButton";

export default function StockAdjustmentCreate() {
  const params = useParams();
  const router = useRouter();
  const unitId = params?.unitId as string;

  const [reason, setReason] = useState("adjustment");
  const [note, setNote] = useState("");

  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [qty, setQty] = useState(0);
  const [items, setItems] = useState<any[]>([]);

  const addItem = () => {
    if (!selectedProduct) return;

    setItems((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        name: selectedProduct.name,
        qty,
      },
    ]);

    setSelectedProduct(null);
    setQty(0);
  };

  return (
    <div className="space-y-6 pb-32">
      <PageHeader title="Stock Adjustment" subtitle="Penyesuaian stok" />

      <GlassCard>
        <FormSection title="Informasi">
          <SelectInput
            label="Alasan"
            value={reason}
            onChange={setReason}
            options={[
              { label: "Penyesuaian", value: "adjustment" },
              { label: "Rusak", value: "damage" },
            ]}
          />

          <TextAreaInput label="Catatan" value={note} onChange={setNote} />
        </FormSection>
      </GlassCard>

      <GlassCard>
        <FormSection title="Tambah Item">
          <div className="grid md:grid-cols-3 gap-4">
            <AutoCompleteInput
              label="Produk"
              fetchUrl="/api/products"
              value={selectedProduct?.id}
              valueKey="id"
              labelKey="name"
              onChange={(v, d) => setSelectedProduct(d)}
            />

            <TextInput
              label="Qty"
              type="number"
              value={qty}
              onChange={(v) => setQty(Number(v))}
            />

            <ActionButton onClick={addItem}>+ Tambah</ActionButton>
          </div>
        </FormSection>
      </GlassCard>

      <GlassCard>
        <CartTable
          columns={[
            { key: "name", label: "Produk" },
            { key: "qty", label: "Qty" },
          ]}
          data={items}
        />
      </GlassCard>

      <ActionBar align="right">
        <ActionButton
          onClick={() =>
            router.push(`/dashboard/${unitId}/jasa-produksi/inventory/stock-adjustment`)
          }
        >
          Simpan
        </ActionButton>
      </ActionBar>
    </div>
  );
}