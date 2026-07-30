//===========================================================
// apps\web\components\public\rfq-center\RFQBasicInfoCard.tsx
//===========================================================


"use client";

import GlassCard from "@/components/ui/cards/GlassCard";
import FormSection from "@/components/ui/forms/FormSection";
import TextInput from "@/components/ui/forms/TextInput";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";

type Props = {
  procurementType: "barang" | "jasa" | "both" | null;
  setProcurementType: (val: "barang" | "jasa" | "both" | null | ((prev: "barang" | "jasa" | "both" | null) => "barang" | "jasa" | "both" | null)) => void;
};

export default function RFQBasicInfoCard({
  procurementType,
  setProcurementType,
}: Props) {
  return (
    <GlassCard className="p-8">
      <FormSection title="Informasi Dasar RFQ">
        <div className="grid lg:grid-cols-2 gap-6">
          <TextInput label="Judul RFQ" />
          <TextInput label="Nomor Referensi Internal" />

          <SelectDropdown
            label="Kategori Proyek"
            options={[{ label: "Percetakan", value: "print" }]}
          />

          <SelectDropdown
            label="Metode Pengadaan"
            options={[
              { label: "Tender", value: "tender" },
              { label: "Negosiasi", value: "nego" },
              { label: "Penunjukan Langsung", value: "direct" },
            ]}
          />
        </div>

        {/* ===== JENIS PENGADAAN ===== */}
        <div className="mt-8 pt-6 border-t border-slate-200/70 dark:border-white/10">
          <p className="text-sm font-semibold mb-4 opacity-80">
            Jenis Pengadaan
          </p>

          <div className="flex gap-10 items-center">
            <CheckboxFilterItem
              label="Barang"
              checked={procurementType === "barang" || procurementType === "both"}
              onChange={() => {
                const newVal = procurementType === "jasa" ? "both" : procurementType === "barang" ? null : "barang";
                setProcurementType(newVal);
              }}
            />

            <CheckboxFilterItem
              label="Jasa"
              checked={procurementType === "jasa" || procurementType === "both"}
              onChange={() => {
                const newVal = procurementType === "barang" ? "both" : procurementType === "jasa" ? null : "jasa";
                setProcurementType(newVal);
              }}
            />
          </div>
        </div>
      </FormSection>
    </GlassCard>
  );
}
