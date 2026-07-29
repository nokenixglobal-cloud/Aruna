//====================================================================
// D:\aruna\apps\web\components\public\rfq-center\RFQLocationCard.tsx
//====================================================================

"use client";

import GlassCard from "@/components/ui/cards/GlassCard";
import FormSection from "@/components/ui/forms/FormSection";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import TextInput from "@/components/ui/forms/TextInput";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";

export default function RFQLocationCard() {
  return (
    <GlassCard className="p-8">
      <FormSection title="Lokasi Pekerjaan / Pengiriman">

        <div className="grid lg:grid-cols-2 gap-6">

          <SelectDropdown
            label="Jenis Lokasi"
            options={[
              { label: "Lokasi Proyek", value: "project_site" },
              { label: "Gudang", value: "warehouse" },
              { label: "Kantor", value: "office" },
              { label: "Lapangan / Outdoor", value: "field" },
            ]}
          />

          <SelectDropdown
            label="Akses Lokasi"
            options={[
              { label: "Mudah (Truk Besar Masuk)", value: "easy" },
              { label: "Terbatas", value: "limited" },
              { label: "Sulit / Area Khusus", value: "hard" },
            ]}
          />

          <SelectDropdown label="Provinsi" options={[]} />

          <SelectDropdown label="Kabupaten / Kota" options={[]} />

          <TextInput label="Kode Pos" />

          <TextInput
            label="Titik Koordinat (Opsional)"
            placeholder="-0.876543, 131.234567"
          />
        </div>

        <div className="mt-6">
          <TextAreaInput label="Alamat Lengkap Lokasi" rows={3} />
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mt-6">

          <SelectDropdown
            label="Sistem Pengiriman"
            options={[
              { label: "Supplier Kirim ke Lokasi", value: "supplier_delivery" },
              { label: "Ambil di Supplier", value: "pickup" },
              { label: "Diserahkan di Gudang Kami", value: "our_warehouse" },
            ]}
          />

          <SelectDropdown
            label="Jam Operasional Lokasi"
            options={[
              { label: "Jam Kerja Normal", value: "normal_hours" },
              { label: "24 Jam", value: "24h" },
              { label: "Terbatas (Perlu Izin)", value: "restricted" },
            ]}
          />

        </div>

      </FormSection>
    </GlassCard>
  );
}
