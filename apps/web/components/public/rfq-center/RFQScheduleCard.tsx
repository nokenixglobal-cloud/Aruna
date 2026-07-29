//===================================================================
// D:\aruna\apps\web\components\public\rfq-center\RFQScheduleCard.tsx
//===================================================================

"use client";

import GlassCard from "@/components/ui/cards/GlassCard";
import FormSection from "@/components/ui/forms/FormSection";
import DatePicker from "@/components/ui/forms/DatePicker";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import TextInput from "@/components/ui/forms/TextInput";

export default function RFQScheduleCard() {
  return (
    <GlassCard className="p-8">
      <FormSection title="Jadwal & Timeline Proyek">

        <div className="grid lg:grid-cols-3 gap-6">
          <DatePicker label="Deadline Pengiriman Penawaran" />
          <DatePicker label="Estimasi Mulai Pekerjaan" />
          <DatePicker label="Estimasi Selesai Pekerjaan" />
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mt-6">
          <TextInput label="Durasi Proyek (hari/minggu/bulan)" />

          <SelectDropdown
            label="Tingkat Urgensi RFQ"
            options={[
              { label: "Normal", value: "normal" },
              { label: "Prioritas Tinggi", value: "high" },
              { label: "Sangat Mendesak", value: "urgent" },
            ]}
          />
        </div>

      </FormSection>
    </GlassCard>
  );
}
