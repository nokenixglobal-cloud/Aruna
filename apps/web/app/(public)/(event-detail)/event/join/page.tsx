//==================================================================
// D:\aruna\apps\web\app\(public)\(event-detail)\event\join\page.tsx
//==================================================================

"use client";

import { useState } from "react";
import SectionTitle from "@/components/ui/common/SectionTitle";
import GlassCard from "@/components/ui/cards/GlassCard";
import FormSection from "@/components/ui/forms/FormSection";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import QuickAction from "@/components/ui/buttons/QuickAction";

export default function EventJoinPage() {
  const [agreePlatformRules, setAgreePlatformRules] = useState(false);
  const [agreeEventRules, setAgreeEventRules] = useState(false);

  const canSubmit = agreePlatformRules && agreeEventRules;

  return (
    <main className="w-full px-6 py-12 space-y-8">

      <SectionTitle
        title="Pendaftaran Tenant Event"
        subtitle="Ajukan partisipasi usaha Anda pada event ini"
      />

      <GlassCard className="p-6 space-y-6 [&_p]:m-0 [&_ul]:m-0 [&_h3]:m-0">

        {/* INFO */}
        <FormSection title="Informasi Pengajuan">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Anda mendaftar sebagai tenant menggunakan data usaha yang sudah
            tersimpan di akun Anda. Pihak penyelenggara event akan meninjau
            profil usaha Anda melalui sistem Aruna.
          </p>
        </FormSection>

        {/* PLATFORM RULES */}
        <FormSection title="Persyaratan Platform">
          <div className="space-y-4 text-sm text-gray-600 dark:text-gray-400">
            <ul className="list-disc pl-5 space-y-2">
              <li>Mematuhi aturan transaksi dan operasional event.</li>
              <li>Tidak menjual produk terlarang.</li>
              <li>Menjaga etika dan ketertiban selama event berlangsung.</li>
            </ul>

            <CheckboxFilterItem
              label="Saya menyetujui seluruh aturan platform Aruna"
              checked={agreePlatformRules}
              onChange={setAgreePlatformRules}
            />
          </div>
        </FormSection>

        {/* EVENT RULES */}
        <FormSection title="Persyaratan Event">
          <div className="space-y-4 text-sm text-gray-600 dark:text-gray-400">
            <ul className="list-disc pl-5 space-y-2">
              <li>Mengikuti jadwal operasional booth.</li>
              <li>Menggunakan area sesuai penempatan dari panitia.</li>
              <li>Menjaga kebersihan dan keamanan area jualan.</li>
            </ul>

            <CheckboxFilterItem
              label="Saya menyetujui seluruh aturan khusus event ini"
              checked={agreeEventRules}
              onChange={setAgreeEventRules}
            />
          </div>
        </FormSection>

        {/* ACTION */}
        <div className="pt-6 flex justify-end gap-3">
          <QuickAction
            label="Batal"
            variant="ghost"
            onClick={() => window.history.back()}
          />

          <QuickAction
            label="Ajukan Sebagai Tenant"
            disabled={!canSubmit}
          />
        </div>


      </GlassCard>

    </main>
  );
}
