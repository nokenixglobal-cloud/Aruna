//========================================
// apps/web/app/(auth)/user-terms/page.tsx
//========================================

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import {
  ArrowLeft,
  ArrowRight,
  Check,
  FileText,
  ShieldCheck,
} from "lucide-react";

const steps = [
  {
    title: "Pendahuluan",
    content: (
      <>
        <p>
          Aruna adalah platform digital yang menghubungkan pelaku usaha,
          pembeli, dan mitra dalam satu ekosistem terintegrasi untuk mendukung
          pertumbuhan bisnis yang berkelanjutan.
        </p>

        <p>
          Melalui Aruna, pengguna dapat mengelola usaha, melakukan transaksi,
          membangun jaringan, serta mengakses berbagai layanan pendukung secara
          lebih mudah, efisien, dan transparan.
        </p>

        <p>
          Platform ini dirancang untuk memberikan pengalaman yang aman dan
          profesional dengan mengutamakan kejelasan data, perlindungan
          informasi, serta kepercayaan antar seluruh pihak yang terlibat.
        </p>

        <p>
          Dengan menggunakan Aruna, Anda menyatakan telah membaca, memahami,
          dan menyetujui seluruh ketentuan serta kebijakan yang berlaku di
          dalam sistem ini.
        </p>

        <p>
          Kepatuhan terhadap ketentuan tersebut diperlukan demi menjaga
          keamanan, kenyamanan, dan keberlangsungan ekosistem Aruna bagi
          seluruh pengguna.
        </p>
      </>
    ),
  },

  {
    title: "Hak & Kewajiban Pengguna",
    content: (
      <ul>
        <li>
          Memberikan data dan informasi yang benar, akurat, serta dapat
          dipertanggungjawabkan sesuai dengan kondisi sebenarnya.
        </li>

        <li>
          Menjaga kerahasiaan akun, kata sandi, serta seluruh kredensial akses
          agar tidak digunakan oleh pihak yang tidak berwenang.
        </li>

        <li>
          Menggunakan platform Aruna sesuai dengan tujuan dan fungsi yang telah
          ditetapkan tanpa melakukan penyalahgunaan sistem.
        </li>

        <li>
          Tidak melakukan aktivitas yang melanggar hukum, menipu, merugikan,
          atau berpotensi membahayakan pihak lain.
        </li>

        <li>
          Menghormati hak, privasi, dan kepentingan pengguna lain dalam setiap
          interaksi dan transaksi yang dilakukan melalui platform.
        </li>

        <li>
          Tidak mengunggah, menyebarkan, atau memperjualbelikan konten yang
          mengandung unsur terlarang, menyesatkan, atau tidak pantas.
        </li>

        <li>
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
        <p>
          Aruna berkomitmen untuk melindungi dan menjaga kerahasiaan data
          pribadi setiap pengguna sebagai bagian dari tanggung jawab dalam
          menyediakan layanan digital yang aman dan terpercaya.
        </p>

        <p>
          Seluruh pengelolaan data pribadi dilakukan sesuai dengan peraturan
          perundang-undangan yang berlaku serta kebijakan internal yang
          mengatur standar perlindungan dan keamanan informasi.
        </p>

        <p>
          Data yang dikumpulkan oleh Aruna digunakan secara terbatas dan
          proporsional hanya untuk kepentingan operasional layanan, peningkatan
          kualitas sistem, serta pengembangan fitur yang relevan bagi pengguna.
        </p>

        <p>
          Aruna tidak akan membagikan, menjual, atau menyebarluaskan data
          pribadi pengguna kepada pihak ketiga tanpa persetujuan yang sah,
          kecuali diwajibkan oleh ketentuan hukum atau perintah otoritas
          berwenang.
        </p>

        <p>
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
        <p>
          Aruna berperan sebagai platform digital yang berfungsi sebagai
          fasilitator dalam mempertemukan pelaku usaha, pembeli, dan mitra
          dalam satu ekosistem terintegrasi.
        </p>

        <p>
          Setiap transaksi yang terjadi melalui platform Aruna merupakan
          kesepakatan langsung antara pihak-pihak yang terlibat tanpa
          mengurangi ketentuan dan tanggung jawab masing-masing.
        </p>

        <p>
          Aruna tidak bertindak sebagai penjual, pembeli, atau pihak yang
          mewakili salah satu pihak dalam transaksi, kecuali secara tegas
          dinyatakan sebaliknya.
        </p>

        <p>
          Segala risiko, kewajiban, dan konsekuensi yang timbul dari transaksi
          sepenuhnya menjadi tanggung jawab masing-masing pihak sesuai dengan
          ketentuan yang telah disepakati bersama.
        </p>

        <p>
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
        <p>
          Dengan mencentang kotak persetujuan di bawah ini, Anda menyatakan
          telah membaca dan memahami seluruh syarat, ketentuan, serta kebijakan
          yang berlaku dalam penggunaan platform Aruna.
        </p>

        <p>
          Persetujuan ini diberikan secara sadar, tanpa paksaan dari pihak mana
          pun, dan merupakan bentuk kesediaan untuk terikat secara hukum dengan
          ketentuan yang ditetapkan.
        </p>

        <p>
          Dengan memberikan persetujuan, Anda bertanggung jawab penuh atas
          segala aktivitas yang dilakukan melalui akun yang terdaftar atas nama
          Anda.
        </p>

        <p>
          Apabila di kemudian hari terjadi pelanggaran terhadap ketentuan yang
          berlaku, Aruna berhak mengambil tindakan yang dianggap perlu sesuai
          dengan kebijakan dan peraturan perundang-undangan.
        </p>

        <p>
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

  const currentStep = steps[step];
  const isFirst = step === 0;
  const isLast = step === steps.length - 1;

  const handleAccept = () => {
    if (!checked) return;

    sessionStorage.setItem(
      "termsMeta",
      JSON.stringify({
        accepted: true,
        confirmed: true,
        confirmedAt: new Date().toISOString(),
      }),
    );

    router.back();
  };

  return (
    <div
      className="
        min-h-screen
        bg-[var(--bg)]
        text-[var(--fg)]
        transition-colors
        duration-300
      "
    >
      {/* ==================================================
          HEADER
      ================================================== */}

      <header
        className="
          sticky
          top-0
          z-30
          border-b
          border-[var(--border-soft)]
          bg-[var(--surface)]/90
          backdrop-blur-xl
        "
      >
        <div
          className="
            mx-auto
            flex
            max-w-7xl
            items-center
            justify-between
            px-5
            py-4
            sm:px-8
            lg:px-10
          "
        >
          <div className="flex items-center gap-3">
            <div
              className="
                flex
                h-10
                w-10
                items-center
                justify-center
                rounded-xl
                bg-[var(--brand-primary-soft)]
                text-[var(--brand-primary)]
              "
            >
              <FileText size={19} />
            </div>

            <div>
              <p
                className="
                  text-sm
                  font-bold
                  text-[var(--fg)]
                "
              >
                Syarat & Ketentuan
              </p>

              <p
                className="
                  text-[11px]
                  text-[var(--text-soft)]
                "
              >
                Platform Aruna
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => router.back()}
            className="
              inline-flex
              items-center
              gap-2
              rounded-xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface)]
              px-3.5
              py-2
              text-xs
              font-semibold
              text-[var(--text-soft)]
              transition
              hover:border-[var(--brand-primary)]
              hover:text-[var(--brand-primary)]
            "
          >
            <ArrowLeft size={14} />
            Kembali
          </button>
        </div>
      </header>

      {/* ==================================================
          MAIN
      ================================================== */}

      <main
        className="
          relative
          overflow-hidden
        "
      >
        {/* THEME GLOW */}

        <div
          className="
            pointer-events-none
            absolute
            -left-40
            top-20
            h-96
            w-96
            rounded-full
            bg-[var(--primary)]
            opacity-[0.06]
            blur-3xl
          "
        />

        <div
          className="
            pointer-events-none
            absolute
            -right-40
            top-80
            h-96
            w-96
            rounded-full
            bg-[var(--accent)]
            opacity-[0.05]
            blur-3xl
          "
        />

        <div
          className="
            relative
            z-10
            mx-auto
            max-w-7xl
            px-5
            py-10
            sm:px-8
            sm:py-14
            lg:px-10
          "
        >
          {/* ==================================================
              HERO
          ================================================== */}

          <section className="mb-10">
            <div className="max-w-3xl">
              <div
                className="
                  mb-4
                  inline-flex
                  items-center
                  gap-2
                  rounded-full
                  border
                  border-[var(--brand-primary-soft)]
                  bg-[var(--brand-primary-soft)]
                  px-3
                  py-1.5
                  text-[10px]
                  font-bold
                  uppercase
                  tracking-[0.16em]
                  text-[var(--brand-primary)]
                "
              >
                <ShieldCheck size={13} />
                Dokumen Pengguna
              </div>

              <h1
                className="
                  text-3xl
                  font-bold
                  tracking-tight
                  text-[var(--fg)]
                  sm:text-4xl
                  lg:text-5xl
                "
              >
                Syarat & Ketentuan
              </h1>

              <p
                className="
                  mt-4
                  max-w-2xl
                  text-sm
                  leading-7
                  text-[var(--text-soft)]
                  sm:text-base
                "
              >
                Ketentuan yang mengatur penggunaan platform Aruna,
                perlindungan pengguna, transaksi, serta tanggung jawab
                seluruh pihak dalam ekosistem Aruna.
              </p>
            </div>
          </section>

          {/* ==================================================
              DOCUMENT LAYOUT
          ================================================== */}

          <div
            className="
              grid
              grid-cols-1
              gap-6
              lg:grid-cols-[260px_minmax(0,1fr)]
            "
          >
            {/* =================================================
                STEP NAVIGATION
            ================================================= */}

            <aside
              className="
                h-fit
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface)]
                p-3
                shadow-sm
                lg:sticky
                lg:top-24
              "
            >
              <div
                className="
                  px-3
                  pb-3
                  pt-2
                  text-[10px]
                  font-bold
                  uppercase
                  tracking-[0.16em]
                  text-[var(--text-soft)]
                "
              >
                Daftar Ketentuan
              </div>

              <div className="space-y-1">
                {steps.map((item, index) => {
                  const active =
                    index === step;

                  const completed =
                    index < step;

                  return (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => setStep(index)}
                      className={[
                        `
                          flex
                          w-full
                          items-center
                          gap-3
                          rounded-xl
                          px-3
                          py-3
                          text-left
                          transition-all
                        `,
                        active
                          ? `
                            bg-[var(--brand-primary-soft)]
                            text-[var(--brand-primary)]
                          `
                          : `
                            text-[var(--text-soft)]
                            hover:bg-[var(--surface-soft)]
                            hover:text-[var(--fg)]
                          `,
                      ].join(" ")}
                    >
                      <span
                        className={[
                          `
                            flex
                            h-7
                            w-7
                            shrink-0
                            items-center
                            justify-center
                            rounded-lg
                            text-[10px]
                            font-bold
                          `,
                          active
                            ? `
                              bg-[var(--primary)]
                              text-[var(--primary-foreground)]
                            `
                            : completed
                              ? `
                                bg-[var(--brand-primary-soft)]
                                text-[var(--brand-primary)]
                              `
                              : `
                                bg-[var(--surface-soft)]
                                text-[var(--text-soft)]
                              `,
                        ].join(" ")}
                      >
                        {completed ? (
                          <Check size={13} />
                        ) : (
                          index + 1
                        )}
                      </span>

                      <span className="text-xs font-semibold">
                        {item.title}
                      </span>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* =================================================
                DOCUMENT
            ================================================= */}

            <section
              className="
                overflow-hidden
                rounded-3xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface)]
                shadow-[0_20px_70px_rgba(0,0,0,0.08)]
              "
            >
              {/* DOCUMENT HEADER */}

              <div
                className="
                  border-b
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  px-6
                  py-6
                  sm:px-8
                "
              >
                <div className="flex items-start justify-between gap-5">
                  <div>
                    <p
                      className="
                        text-[10px]
                        font-bold
                        uppercase
                        tracking-[0.16em]
                        text-[var(--brand-primary)]
                      "
                    >
                      Bagian {step + 1}
                    </p>

                    <h2
                      className="
                        mt-1.5
                        text-xl
                        font-bold
                        tracking-tight
                        text-[var(--fg)]
                        sm:text-2xl
                      "
                    >
                      {currentStep.title}
                    </h2>
                  </div>

                  <div
                    className="
                      shrink-0
                      rounded-full
                      border
                      border-[var(--border-soft)]
                      bg-[var(--surface)]
                      px-3
                      py-1.5
                      text-[10px]
                      font-semibold
                      text-[var(--text-soft)]
                    "
                  >
                    {step + 1} / {steps.length}
                  </div>
                </div>
              </div>

              {/* DOCUMENT CONTENT */}

              <div
                className="
                  min-h-[430px]
                  px-6
                  py-7
                  sm:px-8
                  sm:py-9
                "
              >
                <div
                  className="
                    max-w-3xl
                    space-y-4
                    text-sm
                    leading-7
                    text-[var(--text-soft)]
                  "
                >
                  {currentStep.content}
                </div>

                {/* =================================================
                    FINAL CONSENT
                ================================================= */}

                {isLast && (
                  <label
                    className="
                      mt-8
                      flex
                      cursor-pointer
                      items-start
                      gap-3
                      rounded-2xl
                      border
                      border-[var(--brand-primary-soft)]
                      bg-[var(--brand-primary-soft)]
                      p-4
                    "
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(event) =>
                        setChecked(
                          event.target.checked,
                        )
                      }
                      className="
                        mt-1
                        h-4
                        w-4
                        shrink-0
                        accent-[var(--primary)]
                      "
                    />

                    <span
                      className="
                        text-xs
                        font-medium
                        leading-5
                        text-[var(--fg)]
                      "
                    >
                      Saya telah membaca, memahami,
                      dan menyetujui seluruh Syarat &
                      Ketentuan Aruna.
                    </span>
                  </label>
                )}
              </div>

              {/* =================================================
                  DOCUMENT FOOTER
              ================================================= */}

              <div
                className="
                  flex
                  flex-col
                  gap-3
                  border-t
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  px-6
                  py-5
                  sm:flex-row
                  sm:items-center
                  sm:justify-between
                  sm:px-8
                "
              >
                <button
                  type="button"
                  onClick={() =>
                    setStep(
                      (current) =>
                        Math.max(
                          current - 1,
                          0,
                        ),
                    )
                  }
                  disabled={isFirst}
                  className="
                    inline-flex
                    items-center
                    justify-center
                    gap-2
                    rounded-xl
                    border
                    border-[var(--border-soft)]
                    bg-[var(--surface)]
                    px-4
                    py-2.5
                    text-xs
                    font-semibold
                    text-[var(--text-soft)]
                    transition
                    hover:border-[var(--brand-primary)]
                    hover:text-[var(--brand-primary)]
                    disabled:pointer-events-none
                    disabled:opacity-40
                  "
                >
                  <ArrowLeft size={14} />
                  Sebelumnya
                </button>

                {!isLast ? (
                  <button
                    type="button"
                    onClick={() =>
                      setStep(
                        (current) =>
                          Math.min(
                            current + 1,
                            steps.length - 1,
                          ),
                      )
                    }
                    className="
                      inline-flex
                      items-center
                      justify-center
                      gap-2
                      rounded-xl
                      bg-[var(--primary)]
                      px-5
                      py-2.5
                      text-xs
                      font-bold
                      text-[var(--primary-foreground)]
                      shadow-lg
                      transition
                      hover:opacity-90
                    "
                  >
                    Lanjut
                    <ArrowRight size={14} />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleAccept}
                    disabled={!checked}
                    className="
                      inline-flex
                      items-center
                      justify-center
                      gap-2
                      rounded-xl
                      bg-[var(--primary)]
                      px-5
                      py-2.5
                      text-xs
                      font-bold
                      text-[var(--primary-foreground)]
                      shadow-lg
                      transition
                      hover:opacity-90
                      disabled:pointer-events-none
                      disabled:opacity-40
                    "
                  >
                    <Check size={14} />
                    Setujui & Lanjutkan
                  </button>
                )}
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}

