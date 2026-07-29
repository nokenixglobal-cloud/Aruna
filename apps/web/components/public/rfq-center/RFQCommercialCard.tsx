//=====================================================================
// D:\aruna\apps\web\components\public\rfq-center\RFQCommercialCard.tsx
//=====================================================================

"use client";

import GlassCard from "@/components/ui/cards/GlassCard";
import FormSection from "@/components/ui/forms/FormSection";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";

export default function RFQCommercialCard() {
  return (
    <GlassCard className="p-8">
      <FormSection title="Skema Harga & Pembayaran">

        <div className="grid lg:grid-cols-2 gap-6">

          <SelectDropdown
            label="Tipe Penawaran Harga"
            options={[
              { label: "Lump Sum (Total Proyek)", value: "lump_sum" },
              { label: "Harga per Item", value: "per_item" },
              { label: "Harga per Unit Pekerjaan", value: "per_unit" },
            ]}
          />

          <SelectDropdown
            label="Mata Uang"
            options={[
              { label: "IDR - Rupiah", value: "idr" },
              { label: "USD - Dollar", value: "usd" },
            ]}
          />

          <SelectDropdown
            label="Pajak Termasuk dalam Harga?"
            options={[
              { label: "Sudah Termasuk Pajak", value: "include_tax" },
              { label: "Belum Termasuk Pajak", value: "exclude_tax" },
            ]}
          />

          <SelectDropdown
            label="Perlu RAB / Breakdown Harga Detail?"
            options={[
              { label: "Ya, wajib detail", value: "required" },
              { label: "Tidak wajib", value: "optional" },
            ]}
          />

          <SelectDropdown
            label="Metode Pembayaran"
            options={[
              { label: "Termin (Bertahap)", value: "termin" },
              { label: "DP + Pelunasan", value: "dp_final" },
              { label: "Setelah Selesai", value: "after_finish" },
            ]}
          />

          <TextInput label="Termin Pembayaran (jika termin)" placeholder="Contoh: 30% - 40% - 30%" />

        </div>

        <div className="mt-6">
          <TextAreaInput
            label="Catatan Komersial Tambahan"
            rows={3}
          />
        </div>

      </FormSection>
    </GlassCard>
  );
}
