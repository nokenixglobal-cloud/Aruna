//===================================================================
// D:\aruna\apps\web\components\public\rfq-center\RFQItemJasaForm.tsx
//===================================================================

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

export default function RFQItemJasaForm({ items, setItems }: Props) {
  const addItem = () =>
    setItems((prev) => [...prev, { id: Date.now() }]);

  const removeItem = (id: number) =>
    setItems((prev) => prev.filter((i) => i.id !== id));

  return (
    <GlassCard className="p-8">
      <FormSection title="Daftar Item Jasa / Pekerjaan">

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
              <TextInput label={`Nama Pekerjaan #${idx + 1}`} />
              <SelectDropdown
                label="Jenis Pekerjaan"
                options={[
                  { label: "Instalasi", value: "instalasi" },
                  { label: "Produksi", value: "produksi" },
                  { label: "Maintenance", value: "maintenance" },
                  { label: "Desain", value: "design" },
                  { label: "Konstruksi", value: "construction" },
                ]}
              />
              <TextInput label="Durasi Pekerjaan (hari/minggu)" />
              <SelectDropdown
                label="Tingkat Kesulitan"
                options={[
                  { label: "Standar", value: "std" },
                  { label: "Menengah", value: "mid" },
                  { label: "Kompleks", value: "high" },
                ]}
              />
              <TextInput label="Jumlah Tenaga Kerja (Estimasi)" />
              <TextInput label="Estimasi Budget per Item (Opsional)" />
            </div>

            <TextAreaInput label="Ruang Lingkup Pekerjaan" rows={3} />
          </div>
        ))}

        <div
          onClick={addItem}
          className="flex items-center gap-2 text-sm text-primary cursor-pointer hover:opacity-80 w-fit"
        >
          <PlusCircle size={18} />
          Tambah Item Jasa
        </div>

      </FormSection>
    </GlassCard>
  );
}
