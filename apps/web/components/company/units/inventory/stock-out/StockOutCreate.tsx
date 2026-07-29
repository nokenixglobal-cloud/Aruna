//==================================================================================
// D:\aruna\apps\web\components\company\units\inventory\stock-out\StockOutCreate.tsx
//==================================================================================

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

import { useStockOut } from "@/hooks/useStockOut";

interface Props {
  backUrl?: string;
}

export default function StockOutCreate({ backUrl }: Props) {
  const { submit, loading } = useStockOut();
  const params = useParams();
  const router = useRouter();
  const unitId = params?.unitId as string;

  /* ================= MASTER ================= */
  const [warehouseId, setWarehouseId] = useState<string | null>(null);
  const [movementReason, setMovementReason] = useState<string>("usage");
  const [date, setDate] = useState<string>("");
  const [note, setNote] = useState("");

  /* ================= ITEM ================= */
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [qty, setQty] = useState<number>(1);
  const [availableStock, setAvailableStock] = useState<number>(0);
  const [items, setItems] = useState<any[]>([]);

  const addItem = () => {
    if (!selectedProduct || qty <= 0) return;

    setItems((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        product_id: selectedProduct.id,
        name: selectedProduct.name,
        qty,
        stock: availableStock,
      },
    ]);

    setSelectedProduct(null);
    setQty(1);
    setAvailableStock(0);
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const totalQty = useMemo(() => items.reduce((s, i) => s + i.qty, 0), [items]);

  const handleSave = async () => {
    if (!warehouseId || items.length === 0) return;

    await submit({
      warehouse_id: warehouseId,
      movement_reason: movementReason,
      date,
      note,
      items: items.map((i) => ({
        product_id: i.product_id,
        qty: i.qty,
      })),
    });

    router.push(backUrl || `/dashboard/${unitId}/inventory/stock-out`);
  };

  return (
    <div className="space-y-6 pb-32">

      <PageHeader
        title="Stock Out"
        subtitle="Pengeluaran barang dari gudang"
      />

      {/* ================= INFO ================= */}
      <GlassCard>
        <FormSection title="Informasi Umum">
          <div className="grid md:grid-cols-3 gap-4">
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

            <SelectInput
              label="Tujuan"
              value={movementReason}
              onChange={setMovementReason}
              options={[
                { label: "Produksi", value: "production" },
                { label: "Penjualan", value: "sales" },
                { label: "Rusak / Hilang", value: "damage" },
              ]}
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
                setAvailableStock(data?.stock ?? 0);
              }}
            />

            <TextInput
              label="Stock Tersedia"
              value={availableStock}
              disabled
            />

            <TextInput
              label="Qty Keluar"
              type="number"
              value={qty}
              onChange={(v) => setQty(Number(v))}
            />

            <ActionButton onClick={addItem}>
              + Tambah
            </ActionButton>
          </div>
        </FormSection>
      </GlassCard>

      {/* ================= TABLE ================= */}
      <GlassCard>
        <FormSection title="Daftar Item Keluar">
          <CartTable
            columns={[
              { key: "name", label: "Produk" },
              { key: "stock", label: "Stock" },
              { key: "qty", label: "Qty Keluar" },
              { key: "action", label: "" },
            ]}
            data={items.map((i) => ({
              name: i.name,
              stock: i.stock,
              qty: i.qty,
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
      <SummaryCard label="Total Barang Keluar" value={totalQty} />

      {/* ================= ACTION ================= */}
      <ActionBar align="right">
        <ActionButton
          variant="secondary"
          onClick={() =>
            router.push(backUrl || `/dashboard/${unitId}/inventory/stock-out`)
          }
        >
          Batal
        </ActionButton>

        <ActionButton
          variant="primary"
          loading={loading}
          onClick={handleSave}
        >
          Simpan Stock Out
        </ActionButton>
      </ActionBar>
    </div>
  );
}