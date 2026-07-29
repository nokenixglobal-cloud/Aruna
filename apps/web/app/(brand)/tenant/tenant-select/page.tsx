//============================================================
// D:\aruna\apps\web\app\(brand)\tenant\tenant-select\page.tsx
//============================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import GlassCard from "@/components/ui/cards/GlassCard";
import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import IconAction from "@/components/ui/buttons/IconAction";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";

export default function TenantSelectPage() {
  const router = useRouter();
  const [agreed, setAgreed] = useState(false);

  // Sinkron otomatis jika user sudah setuju di halaman tenant-terms
  useEffect(() => {
    const stored = sessionStorage.getItem("tenantTerms");
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed?.accepted) setAgreed(true);
    }
  }, []);

  return (
    <GlassCard
      className="
        relative w-full max-w-xl mx-auto
        p-8 rounded-3xl shadow-2xl
        min-h-[560px]
        flex flex-col
      "
    >

      {/* CLOSE */}
      <div className="absolute top-6 right-6">
        <IconAction onClick={() => router.push("/products")} />
      </div>

      <PageHeader
        title="Pilih Jenis Dashboard"
        subtitle="Tentukan fondasi sistem untuk mengelola usaha Anda di Aruna"
        centered
        className="mb-8"
      />

      {/* OPTIONS */}
      <div className="flex-1 space-y-6">

        {/* STANDARD */}
        <div
          className="
          p-6 rounded-2xl border transition hover:shadow-lg
          bg-white
          dark:bg-slate-900/80
          border-gray-200
          dark:border-[rgba(57,255,20,0.18)]
          "
        >
          <h3 className="text-lg font-semibold mb-2 text-gray-800 dark:text-slate-100">
            Dashboard Standar
          </h3>

          <p className="text-sm text-gray-600 dark:text-slate-300 mb-4">
            Versi <strong>gratis</strong> dengan menu terbatas.  
            Cocok untuk UMKM dan usaha awal yang ingin mulai rapi dan terstruktur.
          </p>

          <ActionButton
            variant="secondary"
            className="w-full"
            disabled={!agreed}
            onClick={() => router.push("/setup-awal/tenant-create")}
          >
            Gunakan Dashboard Standar
          </ActionButton>
        </div>

        {/* PREMIUM */}
        <div
          className="
          p-6 rounded-2xl border transition hover:shadow-lg
          bg-[var(--brand-primary-soft)]
          border-[var(--brand-primary)]
          dark:bg-[rgba(57,255,20,0.07)]
          dark:border-[rgba(57,255,20,0.25)]
          dark:shadow-[0_0_20px_rgba(57,255,20,0.08)]
          "
        >

          <h3 className="text-lg font-semibold mb-2 text-gray-800 dark:text-slate-100">
            Dashboard Premium
          </h3>

          <p className="text-sm text-gray-700 dark:text-slate-300 mb-4">
            Sistem bisnis <strong>berbayar</strong> dengan menu lengkap.  
            Berlaku <strong>deposit minimum 1 tahun</strong> untuk usaha yang serius bertumbuh.
          </p>

          <ActionButton
            variant="outline"
            className="w-full"
            disabled={!agreed}
            onClick={() => router.push("/setup-awal/step1-company")}
          >
            Gunakan Dashboard Premium
          </ActionButton>
        </div>

      </div>

      {/* TERMS CARD */}
      <div
        className="
        mt-6 p-4 rounded-2xl border transition
        bg-gray-50
        dark:bg-slate-900/70
        border-gray-200
        dark:border-[rgba(57,255,20,0.18)]
        "
      >
        <CheckboxFilterItem
          checked={agreed}
          onChange={(v: boolean) => setAgreed(v)}
          label={
            <span className="text-sm text-gray-700 dark:text-slate-300">
              Saya telah membaca dan menyetujui{' '}
              <button
                type="button"
                onClick={() => router.push("/tenant-terms")}
                className="text-[var(--brand-primary)] underline font-medium"
              >
                Syarat & Ketentuan Dashboard Tenant
              </button>
            </span>
          }
        />
      </div>

      {/* FOOTNOTE */}
      <div className="pt-4 text-xs text-center text-gray-500 dark:text-slate-400">
        Persetujuan diperlukan sebelum melanjutkan penggunaan sistem Aruna.
      </div>

    </GlassCard>
  );
}
