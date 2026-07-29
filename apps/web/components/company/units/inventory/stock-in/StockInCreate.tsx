//================================================================================
// D:\aruna\apps\web\components\company\units\inventory\stock-in\StockInCreate.tsx
//================================================================================

"use client";

import { useState, useMemo, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import FormSection from "@/components/ui/forms/FormSection";
import SelectPremium from "@/components/ui/forms/SelectPremium";
import DatePicker from "@/components/ui/forms/DatePicker";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import TextInput from "@/components/ui/forms/TextInput";
import AutoCompleteInput from "@/components/ui/forms/AutoCompleteInput";
import CartTable from "@/components/ui/tables/CartTable";
import ActionBar from "@/components/ui/common/ActionBar";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SummaryCard from "@/components/ui/cards/SummaryCard";

import { useStockIn } from "@/hooks/useStockIn";

interface Props {
  backUrl?: string;
}

export default function StockInCreate({ backUrl }: Props) {
  const { submit, loading } = useStockIn();
  const params = useParams();
  const router = useRouter();
  const unitId = params?.unitId as string;

  const API = process.env.NEXT_PUBLIC_API_URL!;

  /* ================= MASTER ================= */
  const [warehouseId, setWarehouseId] = useState<string>("");
  const [movementReason, setMovementReason] = useState<string>("purchase");
  const [date, setDate] = useState<string>("");
  const [note, setNote] = useState("");

  const [gudangOptions, setGudangOptions] = useState<
    { label: string; value: string }[]
  >([]);

  /* ================= LOAD GUDANG ================= */
  const loadGudang = async () => {
    try {
      const res = await fetch(
        `${API}/units/${unitId}/warehouses`,
        { credentials: "include" }
      );

      if (!res.ok) return;

      const json = await res.json();
      const list = Array.isArray(json) ? json : json.data || [];

      setGudangOptions(
        list.map((g: any) => ({
          label: g.name,
          value: g.id,
        }))
      );
    } catch (err) {
      console.error("Failed load gudang:", err);
    }
  };

  useEffect(() => {
    if (unitId) loadGudang();
  }, [unitId]);

  /* ================= ITEM ================= */
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [qty, setQty] = useState<number>(1);
  const [price, setPrice] = useState<number>(0);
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
        cost_per_unit: price,
      },
    ]);

    setSelectedProduct(null);
    setQty(1);
    setPrice(0);
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const totalQty = useMemo(() => items.reduce((s, i) => s + i.qty, 0), [items]);
  const totalValue = useMemo(
    () => items.reduce((s, i) => s + i.qty * i.cost_per_unit, 0),
    [items]
  );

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
        cost_per_unit: i.cost_per_unit,
      })),
    });

    router.push(backUrl || `/dashboard/${unitId}/inventory/stock-in`);
  };

  return (
    <div className="space-y-6 pb-32">

      <PageHeader
        title="Stock In"
        subtitle="Penerimaan barang masuk ke gudang"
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

      {/* ================= INFO ================= */}
      <GlassCard>
        <FormSection title="Informasi Umum">
          <div className="grid md:grid-cols-3 gap-4">

            {/* GUDANG */}
            <SelectPremium
              label="Gudang"
              value={warehouseId}
              onChange={(v) => setWarehouseId(v)}
              options={gudangOptions}
              placeholder="Pilih Gudang"
            />

            {/* TANGGAL */}
            <DatePicker
              label="Tanggal"
              value={date}
              onChange={(v) => setDate(v ?? "")}
            />

            {/* SUMBER */}
            <SelectPremium
              label="Sumber"
              value={movementReason}
              onChange={(v) => setMovementReason(v)}
              options={[
                { label: "Pembelian", value: "purchase" },
                { label: "Retur", value: "return" },
                { label: "Penyesuaian", value: "adjustment" },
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
              onChange={(val, data) => setSelectedProduct(data)}
            />

            <TextInput
              label="Qty"
              type="number"
              value={qty}
              onChange={(v) => setQty(Number(v))}
            />

            <TextInput
              label="Harga"
              type="number"
              value={price}
              onChange={(v) => setPrice(Number(v))}
            />

            <ActionButton onClick={addItem}>
              + Tambah
            </ActionButton>

          </div>
        </FormSection>
      </GlassCard>

      {/* ================= TABLE ================= */}
      <GlassCard>
        <FormSection title="Daftar Item">
          <CartTable
            columns={[
              { key: "name", label: "Produk" },
              { key: "qty", label: "Qty" },
              { key: "price", label: "Harga" },
              { key: "total", label: "Total" },
              { key: "action", label: "" },
            ]}
            data={items.map((i) => ({
              name: i.name,
              qty: i.qty,
              price: i.cost_per_unit,
              total: i.qty * i.cost_per_unit,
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
      <div className="grid md:grid-cols-2 gap-4">
        <SummaryCard label="Total Qty" value={totalQty} />
        <SummaryCard
          label="Total Nilai"
          value={`Rp ${totalValue.toLocaleString("id-ID")}`}
        />
      </div>

      {/* ================= ACTION ================= */}
      <ActionBar align="right">
        <ActionButton
          variant="secondary"
          onClick={() =>
            router.push(backUrl || `/dashboard/${unitId}/inventory/stock-in`)
          }
        >
          Batal
        </ActionButton>

        <ActionButton
          variant="primary"
          loading={loading}
          onClick={handleSave}
        >
          Simpan Stock In
        </ActionButton>
      </ActionBar>
    </div>
  );
}