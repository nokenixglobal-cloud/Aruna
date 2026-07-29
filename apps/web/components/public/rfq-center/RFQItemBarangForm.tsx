//=====================================================================
// D:\aruna\apps\web\components\public\rfq-center\RFQItemBarangForm.tsx
//=====================================================================

"use client";

import { PlusCircle, XCircle } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import FormSection from "@/components/ui/forms/FormSection";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";

type Item = { id: number };

type Props = {
  items: Item[];
  setItems: React.Dispatch<React.SetStateAction<Item[]>>;
};

export default function RFQItemBarangForm({ items, setItems }: Props) {
  const addItem = () =>
    setItems((prev) => [...prev, { id: Date.now() }]);

  const removeItem = (id: number) =>
    setItems((prev) => prev.filter((i) => i.id !== id));

  return (
    <GlassCard className="p-8">
      <FormSection title="Daftar Item Barang">

        {items.map((item, idx) => (
          <div
            key={item.id}
            className="
              relative rounded-xl p-6 mb-6 space-y-4
              border border-slate-200/70 dark:border-white/10
              bg-white/70 dark:bg-white/5
              backdrop-blur-sm
            "
          >
            {items.length > 1 && (
              <XCircle
                size={20}
                className="absolute top-4 right-4 cursor-pointer text-red-500"
                onClick={() => removeItem(item.id)}
              />
            )}

            <div className="grid lg:grid-cols-2 gap-6">
              <TextInput label={`Nama Barang #${idx + 1}`} />
              <TextInput label="Merek / Tipe (Opsional)" />
              <TextInput label="Qty" />
              <SelectDropdown
                label="Satuan"
                options={[
                  { label: "Pcs", value: "pcs" },
                  { label: "Unit", value: "unit" },
                  { label: "Set", value: "set" },
                  { label: "Roll", value: "roll" },
                ]}
              />
              <SelectDropdown
                label="Kualitas / Grade"
                options={[
                  { label: "Standard", value: "std" },
                  { label: "Premium", value: "premium" },
                  { label: "Custom", value: "custom" },
                ]}
              />
              <TextInput label="Estimasi Budget per Item (Opsional)" />
            </div>

            <TextAreaInput label="Spesifikasi Teknis Barang" rows={3} />
          </div>
        ))}

        <div
          onClick={addItem}
          className="flex items-center gap-2 text-sm text-primary cursor-pointer hover:opacity-80 w-fit"
        >
          <PlusCircle size={18} />
          Tambah Item Barang
        </div>

      </FormSection>
    </GlassCard>
  );
}
