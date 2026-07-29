//================================================================
// D:\aruna\apps\web\app\(public)\(onboarding)\user-terms\page.tsx
//================================================================

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import BrandBackground from "@/components/public/layout/BrandBackground";
import GlassCard from "@/components/ui/cards/GlassCard";
import IconAction from "@/components/ui/buttons/IconAction";
import PageHeader from "@/components/ui/common/PageHeader";

const steps = [
  {
    title: "Pendahuluan",
    content: (
      <>
        <p className="text-justify">
          Aruna adalah platform digital yang menghubungkan pelaku usaha, pembeli,
          dan mitra dalam satu ekosistem terintegrasi untuk mendukung pertumbuhan
          bisnis yang berkelanjutan.
        </p>

        <p className="mt-3 text-justify">
          Melalui Aruna, pengguna dapat mengelola usaha, melakukan transaksi,
          membangun jaringan, serta mengakses berbagai layanan pendukung secara
          lebih mudah, efisien, dan transparan.
        </p>

        <p className="mt-3 text-justify">
          Platform ini dirancang untuk memberikan pengalaman yang aman dan
          profesional dengan mengutamakan kejelasan data, perlindungan informasi,
          serta kepercayaan antar seluruh pihak yang terlibat.
        </p>

        <p className="mt-3 text-justify">
          Dengan menggunakan Aruna, Anda menyatakan telah membaca, memahami, dan
          menyetujui seluruh ketentuan serta kebijakan yang berlaku di dalam sistem
          ini.
        </p>

        <p className="mt-3 text-justify">
          Kepatuhan terhadap ketentuan tersebut diperlukan demi menjaga keamanan,
          kenyamanan, dan keberlangsungan ekosistem Aruna bagi seluruh pengguna.
        </p>

      </>
    ),
  },
  {
    title: "Hak & Kewajiban Pengguna",
    content: (
      <ul className="list-disc pl-5 space-y-2">
        <li className="text-justify">
          Memberikan data dan informasi yang benar, akurat, serta dapat
          dipertanggungjawabkan sesuai dengan kondisi sebenarnya.
        </li>

        <li className="text-justify">
          Menjaga kerahasiaan akun, kata sandi, serta seluruh kredensial akses agar
          tidak digunakan oleh pihak yang tidak berwenang.
        </li>

        <li className="text-justify">
          Menggunakan platform Aruna sesuai dengan tujuan dan fungsi yang telah
          ditetapkan tanpa melakukan penyalahgunaan sistem.
        </li>

        <li className="text-justify">
          Tidak melakukan aktivitas yang melanggar hukum, menipu, merugikan,
          atau berpotensi membahayakan pihak lain.
        </li>

        <li className="text-justify">
          Menghormati hak, privasi, dan kepentingan pengguna lain dalam setiap
          interaksi dan transaksi yang dilakukan melalui platform.
        </li>

        <li className="text-justify">
          Tidak mengunggah, menyebarkan, atau memperjualbelikan konten yang
          mengandung unsur terlarang, menyesatkan, atau tidak pantas.
        </li>

        <li className="text-justify">
          Bersedia mematuhi seluruh kebijakan, ketentuan layanan, serta
          peraturan yang berlaku dalam ekosistem Aruna.
        </li>
      </ul>
    ),
  },
  {
    title: "Privasi & Perlindungan Data",
    content: (
      <>
        <p className="text-justify">
          Aruna berkomitmen untuk melindungi dan menjaga kerahasiaan data pribadi
          setiap pengguna sebagai bagian dari tanggung jawab dalam menyediakan
          layanan digital yang aman dan terpercaya.
        </p>

        <p className="mt-3 text-justify">
          Seluruh pengelolaan data pribadi dilakukan sesuai dengan peraturan
          perundang-undangan yang berlaku serta kebijakan internal yang mengatur
          standar perlindungan dan keamanan informasi.
        </p>

        <p className="mt-3 text-justify">
          Data yang dikumpulkan oleh Aruna digunakan secara terbatas dan
          proporsional hanya untuk kepentingan operasional layanan, peningkatan
          kualitas sistem, serta pengembangan fitur yang relevan bagi pengguna.
        </p>

        <p className="mt-3 text-justify">
          Aruna tidak akan membagikan, menjual, atau menyebarluaskan data pribadi
          pengguna kepada pihak ketiga tanpa persetujuan yang sah, kecuali
          diwajibkan oleh ketentuan hukum atau perintah otoritas berwenang.
        </p>

        <p className="mt-3 text-justify">
          Pengguna memiliki hak untuk mengetahui, memperbarui, dan menjaga
          keakuratan data pribadinya agar tetap sesuai dengan kondisi sebenarnya
          selama menggunakan layanan Aruna.
        </p>
      </>
    ),
  },

  {
    title: "Transaksi & Tanggung Jawab",
    content: (
      <>
        <p className="text-justify">
          Aruna berperan sebagai platform digital yang berfungsi sebagai
          fasilitator dalam mempertemukan pelaku usaha, pembeli, dan mitra
          dalam satu ekosistem terintegrasi.
        </p>

        <p className="mt-3 text-justify">
          Setiap transaksi yang terjadi melalui platform Aruna merupakan
          kesepakatan langsung antara pihak-pihak yang terlibat tanpa
          mengurangi ketentuan dan tanggung jawab masing-masing.
        </p>

        <p className="mt-3 text-justify">
          Aruna tidak bertindak sebagai penjual, pembeli, atau pihak yang
          mewakili salah satu pihak dalam transaksi, kecuali secara tegas
          dinyatakan sebaliknya.
        </p>

        <p className="mt-3 text-justify">
          Segala risiko, kewajiban, dan konsekuensi yang timbul dari transaksi
          sepenuhnya menjadi tanggung jawab masing-masing pihak sesuai dengan
          ketentuan yang telah disepakati bersama.
        </p>

        <p className="mt-3 text-justify">
          Pengguna diharapkan untuk memahami, meninjau, dan menyetujui seluruh
          detail transaksi sebelum melakukan kesepakatan melalui platform
          Aruna.
        </p>
      </>
    ),
  },

  {
    title: "Persetujuan",
    content: (
      <>
        <p className="text-justify">
          Dengan mencentang kotak persetujuan di bawah ini, Anda menyatakan
          telah membaca dan memahami seluruh syarat, ketentuan, serta
          kebijakan yang berlaku dalam penggunaan platform Aruna.
        </p>

        <p className="mt-3 text-justify">
          Persetujuan ini diberikan secara sadar, tanpa paksaan dari pihak
          mana pun, dan merupakan bentuk kesediaan untuk terikat secara
          hukum dengan ketentuan yang ditetapkan.
        </p>

        <p className="mt-3 text-justify">
          Dengan memberikan persetujuan, Anda bertanggung jawab penuh atas
          segala aktivitas yang dilakukan melalui akun yang terdaftar atas
          nama Anda.
        </p>

        <p className="mt-3 text-justify">
          Apabila di kemudian hari terjadi pelanggaran terhadap ketentuan
          yang berlaku, Aruna berhak mengambil tindakan yang dianggap perlu
          sesuai dengan kebijakan dan peraturan perundang-undangan.
        </p>

        <p className="mt-3 text-justify">
          Jika Anda tidak menyetujui sebagian atau seluruh ketentuan yang
          berlaku, maka Anda disarankan untuk tidak melanjutkan penggunaan
          layanan Aruna.
        </p>
      </>
    ),
  },

];

export default function UserTermsPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [checked, setChecked] = useState(false);

  const isLast = step === steps.length - 1;

  const handleAccept = () => {
    sessionStorage.setItem(
      "termsMeta",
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
              Platform Aruna
            </span>
          </h1>

          <p className="mt-4 text-lg text-white/80">
            Bacalah dengan saksama sebelum melanjutkan pendaftaran akun.
          </p>
        </div>

        {/* RIGHT : CONTENT */}
        <div className="grid place-items-center">
          <div className="w-full max-w-xl">

          <GlassCard
            className="
              relative w-full
              p-8 rounded-3xl shadow-2xl
              min-h-[600px]
              flex flex-col
            "
          >

              {/* CLOSE */}
              <div className="absolute top-6 right-6">
                <IconAction onClick={() => router.back()} />
              </div>

              {/* HEADER (NON-SCROLL) */}
              <PageHeader
                title={steps[step].title}
                subtitle={`Langkah ${step + 1} dari ${steps.length}`}
                centered
                className="mb-6"
              />

              {/* SCROLLABLE CONTENT */}
              <div className="flex-1 overflow-y-auto text-sm text-muted-foreground space-y-3">
                {steps[step].content}

                {isLast && (
                  <label className="flex items-center gap-3 mt-6 text-sm">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => setChecked(e.target.checked)}
                    />
                    Saya menyetujui seluruh syarat & ketentuan Aruna
                  </label>
                )}
              </div>

              {/* FOOTER ACTIONS (NON-SCROLL) */}
              <div className="pt-6 flex justify-between text-sm font-semibold">
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.max(s - 1, 0))}
                  disabled={step === 0}
                  className="flex items-center gap-2 text-muted-foreground hover:text-foreground disabled:opacity-40"
                >
                  ← Kembali
                </button>

                {!isLast ? (
                  <button
                    type="button"
                    onClick={() => setStep((s) => s + 1)}
                    className="flex items-center gap-2 text-[var(--brand-primary)] hover:underline"
                  >
                    Lanjut →
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleAccept}
                    disabled={!checked}
                    className="flex items-center gap-2 text-[var(--brand-primary)] disabled:opacity-40"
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
