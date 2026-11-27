//==================================================================================
//apps\web\shared\base-features\rfq-center\rfq-create\components\RFQWorkInfoCard.tsx
//==================================================================================

"use client";

import { Banknote, BriefcaseBusiness, Clock3, FileText } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import FormSection from "@/components/ui/forms/FormSection";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";

export default function RFQWorkInfoCard() {
  return (
    <GlassCard className="p-6 sm:p-8">
      <FormSection
        title="Informasi Utama Pekerjaan"
        subtitle="Informasi ini berlaku untuk seluruh kebutuhan Barang maupun Jasa dalam RFQ."
        icon={BriefcaseBusiness}
        iconVariant="primary"
        variant="bold"
      >
        <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2 lg:col-span-2">
            <TextInput
              label="Nama Pekerjaan"
              icon={<BriefcaseBusiness size={18} />}
              placeholder="Contoh: Pengadaan perlengkapan kantor"
            />
          </div>
          <TextInput
            label="Jangka Waktu Pelaksanaan / Pemenuhan (Hari)"
            icon={<Clock3 size={18} />}
            placeholder="Contoh: 30"
            inputMode="numeric"
            className="text-right"
          />
          <TextInput
            label="Estimasi Budget (Opsional)"
            icon={<Banknote size={18} />}
            placeholder="Contoh: 50.000.000"
            inputMode="numeric"
            format="thousand"
            prefix="Rp"
            className="text-right"
          />
        </div>

        <div className="mt-4">
          <TextAreaInput
            label="Ruang Lingkup Pekerjaan"
            iconLeft={<FileText size={18} />}
            placeholder="Jelaskan kebutuhan, hasil yang diharapkan, batas cakupan, dan standar yang harus dipenuhi."
            rows={2}
          />
        </div>
      </FormSection>
    </GlassCard>
  );
}
