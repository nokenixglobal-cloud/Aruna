//==================================================================
// D:\aruna\apps\web\app\(public)\(onboarding)\tenant-terms\page.tsx
//==================================================================

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import BrandBackground from "@/components/public/layout/BrandBackground";
import GlassCard from "@/components/ui/cards/GlassCard";
import PageHeader from "@/components/ui/common/PageHeader";
import IconAction from "@/components/ui/buttons/IconAction";

const steps = [
  {
    title: "Pendahuluan",
    content: (
      <>
        <p className="text-justify">
          Halaman ini mengatur ketentuan khusus bagi <strong>Tenant / Pelaku Usaha</strong>
          dalam memilih dan menggunakan Dashboard Aruna sebagai sistem pengelolaan bisnis.
        </p>

        <p className="mt-3 text-justify">
          Dashboard Aruna dirancang sebagai fondasi operasional usaha digital modern,
          mencakup pengelolaan aktivitas bisnis, data usaha, sumber daya, serta kontrol
          sistem secara terstruktur dan terukur.
        </p>

        <p className="mt-3 text-justify">
          Dengan melanjutkan proses ini, Anda menyatakan memahami bahwa setiap pilihan
          dashboard memiliki karakteristik, hak akses, serta konsekuensi layanan yang
          berbeda.
        </p>
      </>
    ),
  },

  {
    title: "Dashboard Standar (Gratis)",
    content: (
      <>
        <p className="text-justify">
          <strong>Dashboard Standar</strong> merupakan versi dasar yang disediakan
          <strong> secara gratis</strong> untuk membantu pelaku usaha memulai aktivitas
          bisnis digital di platform Aruna.
        </p>

        <ul className="list-disc pl-5 mt-3 space-y-2">
          <li>Menu dan fitur terbatas sesuai kebutuhan dasar usaha.</li>
          <li>Pengelolaan produk, transaksi, dan pelanggan inti.</li>
          <li>Cocok untuk UMKM, usaha rintisan, dan toko skala kecil.</li>
        </ul>

        <p className="mt-3 text-justify">
          Dashboard Standar dapat digunakan tanpa biaya langganan, namun memiliki batasan
          fitur dan tidak mencakup sistem manajemen bisnis lanjutan.
        </p>
      </>
    ),
  },

  {
    title: "Dashboard Premium (Berbayar)",
    content: (
      <>
        <p className="text-justify">
          <strong>Dashboard Premium</strong> adalah sistem bisnis terintegrasi untuk
          usaha yang berkembang dan membutuhkan kontrol penuh terhadap operasional.
        </p>

        <ul className="list-disc pl-5 mt-3 space-y-2">
          <li>Manajemen aset, SDM, keuangan, dokumen, dan approval.</li>
          <li>Struktur organisasi dan kontrol akses berbasis peran.</li>
          <li>Sistem laporan dan pengelolaan data bisnis yang lebih komprehensif.</li>
        </ul>

        <p className="mt-3 text-justify">
          Penggunaan Dashboard Premium <strong>bersifat berbayar</strong> dengan skema
          <strong> deposit minimum 1 (satu) tahun</strong> sebagai bentuk komitmen layanan
          dan keberlanjutan sistem.
        </p>

        <p className="mt-3 text-justify">
          Dengan memilih Dashboard Premium, Tenant menyatakan kesediaan untuk mematuhi
          ketentuan pembayaran, masa aktif layanan, serta kebijakan sistem Aruna.
        </p>
      </>
    ),
  },

  {
    title: "Tanggung Jawab & Komitmen Tenant",
    content: (
      <>
        <p className="text-justify">
          Tenant bertanggung jawab penuh atas seluruh data, aktivitas, dan keputusan
          bisnis yang dijalankan melalui Dashboard Aruna.
        </p>

        <ul className="list-disc pl-5 mt-3 space-y-2">
          <li>Menjaga keakuratan data usaha dan informasi yang dimasukkan.</li>
          <li>Menggunakan sistem sesuai fungsi dan ketentuan yang berlaku.</li>
          <li>Tidak menyalahgunakan fitur yang dapat merugikan pihak lain.</li>
        </ul>

        <p className="mt-3 text-justify">
          Aruna berhak melakukan penyesuaian, pembatasan, atau penghentian layanan apabila
          ditemukan pelanggaran terhadap ketentuan sistem.
        </p>
      </>
    ),
  },

  {
    title: "Persetujuan",
    content: (
      <>
        <p className="text-justify">
          Dengan memberikan persetujuan, Anda menyatakan telah membaca, memahami,
          dan menyetujui seluruh ketentuan pemilihan Dashboard Standar maupun Dashboard
          Premium di platform Aruna.
        </p>

        <p className="mt-3 text-justify">
          Persetujuan ini bersifat sah dan mengikat secara hukum, serta menjadi dasar
          penggunaan sistem Aruna sebagai platform pengelolaan usaha Anda.
        </p>

        <p className="mt-3 text-justify">
          Apabila Anda tidak menyetujui sebagian atau seluruh ketentuan ini,
          silakan menghentikan proses dan tidak melanjutkan pemilihan dashboard.
        </p>
      </>
    ),
  },
];

export default function TenantTermsPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [checked, setChecked] = useState(false);

  const isLast = step === steps.length - 1;

  const handleAccept = () => {
    sessionStorage.setItem(
      "tenantTerms",
      JSON.stringify({
        accepted: true,
        confirmed: true,
        confirmedAt: new Date().toISOString(),
      })
    );
    router.back();
  };

  return (
    <BrandBackground>
      <div className="grid grid-cols-1 lg:grid-cols-2 px-16">

        {/* LEFT : BRAND */}
        <div className="hidden lg:flex flex-col justify-center max-w-xl">
          <h1 className="text-4xl font-extrabold leading-tight">
            Syarat & Ketentuan<br />
            <span className="text-emerald-200">
              Dashboard Tenant Aruna
            </span>
          </h1>

          <p className="mt-4 text-lg text-white/80">
            Transparansi, komitmen, dan kejelasan sistem sebelum Anda mengelola usaha
            secara profesional.
          </p>
        </div>

        {/* RIGHT : CONTENT */}
        <div className="grid place-items-center">
          <div className="w-full max-w-xl">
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
								<IconAction onClick={() => router.back()} />
							</div>

              <PageHeader
                title={steps[step].title}
                subtitle={`Bagian ${step + 1} dari ${steps.length}`}
                centered
                className="mb-6"
              />

              <div className="flex-1 overflow-y-auto text-sm text-muted-foreground space-y-3">
                {steps[step].content}
              </div>

              {isLast && (
                <label className="flex items-center gap-3 mt-6 text-sm">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => setChecked(e.target.checked)}
                  />
                  Saya memahami dan menyetujui seluruh ketentuan Dashboard Tenant Aruna
                </label>
              )}

              <div className="pt-6 flex justify-between text-sm font-semibold">
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.max(s - 1, 0))}
                  disabled={step === 0}
                  className="text-muted-foreground hover:text-foreground disabled:opacity-40"
                >
                  ← Kembali
                </button>

                {!isLast ? (
                  <button
                    type="button"
                    onClick={() => setStep((s) => s + 1)}
                    className="text-[var(--brand-primary)] hover:underline"
                  >
                    Lanjut →
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleAccept}
                    disabled={!checked}
                    className="text-[var(--brand-primary)] disabled:opacity-40"
                  >
                    Setujui & Lanjutkan →
                  </button>
                )}
              </div>

            </GlassCard>
          </div>
        </div>

      </div>
    </BrandBackground>
  );
}
