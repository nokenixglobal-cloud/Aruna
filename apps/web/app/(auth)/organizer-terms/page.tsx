//=====================================================================
// D:\aruna\apps\web\app\(public)\(onboarding)\organizer-terms\page.tsx
//=====================================================================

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
          Halaman ini mengatur ketentuan bagi <strong>Organizer / Penyelenggara Event</strong>
          yang mengajukan diri sebagai mitra resmi dalam ekosistem event Aruna.
        </p>
        <p className="mt-3 text-justify">
          Sistem Aruna menyediakan infrastruktur digital untuk pengelolaan event,
          tiket, peserta, transaksi, serta kontrol operasional secara terstruktur.
        </p>
        <p className="mt-3 text-justify">
          Dengan melanjutkan proses ini, Anda memahami bahwa status Organizer
          memerlukan proses verifikasi dan tunduk pada kebijakan sistem.
        </p>
      </>
    ),
  },
  {
    title: "Status & Proses Verifikasi",
    content: (
      <>
        <p className="text-justify">
          Setiap pengajuan Organizer akan melalui proses <strong>evaluasi sistem</strong>
          sebelum memperoleh akses penuh sebagai penyelenggara event resmi.
        </p>
        <ul className="list-disc pl-5 mt-3 space-y-2">
          <li>Validasi identitas penyelenggara dan penanggung jawab.</li>
          <li>Penilaian kelayakan dan pengalaman pengelolaan event.</li>
          <li>Persetujuan sistem sebelum event dapat dipublikasikan.</li>
        </ul>
        <p className="mt-3 text-justify">
          Aruna berhak menolak atau menunda pengajuan apabila data tidak lengkap
          atau tidak memenuhi standar kelayakan.
        </p>
      </>
    ),
  },
  {
    title: "Tanggung Jawab Organizer",
    content: (
      <>
        <p className="text-justify">
          Organizer bertanggung jawab penuh terhadap seluruh aktivitas event yang dibuat
          melalui sistem Aruna.
        </p>
        <ul className="list-disc pl-5 mt-3 space-y-2">
          <li>Keabsahan informasi event, jadwal, lokasi, dan deskripsi.</li>
          <li>Pelaksanaan event sesuai peraturan yang berlaku.</li>
          <li>Pengelolaan peserta, tiket, dan operasional di lapangan.</li>
        </ul>
        <p className="mt-3 text-justify">
          Aruna tidak bertanggung jawab atas kelalaian operasional yang terjadi di luar sistem.
        </p>
      </>
    ),
  },
  {
    title: "Kepatuhan Sistem",
    content: (
      <>
        <p className="text-justify">
          Organizer wajib menggunakan sistem Aruna sesuai fungsi yang disediakan
          dan tidak melakukan penyalahgunaan fitur.
        </p>
        <ul className="list-disc pl-5 mt-3 space-y-2">
          <li>Dilarang membuat event fiktif atau menyesatkan.</li>
          <li>Dilarang menyalahgunakan data pengguna atau peserta.</li>
          <li>Wajib menjaga integritas sistem dan reputasi platform.</li>
        </ul>
        <p className="mt-3 text-justify">
          Pelanggaran dapat berakibat pembatasan hingga pencabutan akses Organizer.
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
          dan menyetujui seluruh ketentuan Organizer Aruna.
        </p>
        <p className="mt-3 text-justify">
          Persetujuan ini menjadi dasar hukum penggunaan sistem Aruna sebagai
          penyelenggara event resmi.
        </p>
        <p className="mt-3 text-justify">
          Jika tidak menyetujui ketentuan ini, silakan hentikan proses pendaftaran.
        </p>
      </>
    ),
  },
];

export default function OrganizerTermsPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [checked, setChecked] = useState(false);

  const isLast = step === steps.length - 1;

  const handleAccept = () => {
    sessionStorage.setItem(
      "organizerTermsMeta",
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

        <div className="hidden lg:flex flex-col justify-center max-w-xl">
          <h1 className="text-4xl font-extrabold leading-tight">
            Syarat & Ketentuan<br />
            <span className="text-emerald-200">
              Organizer Event Aruna
            </span>
          </h1>
          <p className="mt-4 text-lg text-white/80">
            Komitmen profesional sebelum Anda menjadi penyelenggara event resmi.
          </p>
        </div>

        <div className="grid place-items-center">
          <div className="w-full max-w-xl">
            <GlassCard className="relative w-full p-8 rounded-3xl shadow-2xl min-h-[560px] flex flex-col">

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
                  Saya memahami dan menyetujui seluruh ketentuan Organizer Aruna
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
