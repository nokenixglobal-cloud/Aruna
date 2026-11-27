//======================================================
// apps/web/app/(auth)/setup-awal/(tenant)/tenant-terms/page.tsx
//======================================================

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  FileText,
  ShieldCheck,
  X,
} from "lucide-react";

type Step = {
  title: string;
  eyebrow: string;
  description: string;
  content: React.ReactNode;
};

const steps: Step[] = [
  {
    eyebrow: "01 · DASAR LAYANAN",
    title: "Pendahuluan",
    description:
      "Pahami dasar penggunaan Dashboard Tenant Aruna sebelum memilih ruang bisnis Anda.",
    content: (
      <div className="space-y-5">
        <p>
          Halaman ini mengatur ketentuan khusus bagi Tenant atau pelaku usaha
          dalam memilih dan menggunakan Dashboard Aruna sebagai sistem
          pengelolaan bisnis.
        </p>

        <p>
          Dashboard Aruna dirancang sebagai fondasi operasional usaha digital
          modern yang mencakup pengelolaan aktivitas bisnis, data usaha,
          sumber daya, serta kontrol sistem secara terstruktur dan terukur.
        </p>

        <div
          className="
            rounded-2xl
            border
            border-[var(--brand-primary-soft)]
            bg-[var(--brand-primary-soft)]
            p-5
          "
        >
          <div className="flex gap-3">
            <ShieldCheck
              className="mt-0.5 shrink-0 text-[var(--primary)]"
              size={19}
            />

            <div>
              <p className="text-sm font-semibold text-[var(--fg)]">
                Pilihan dashboard menentukan ruang kerja Anda
              </p>

              <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
                Setiap jenis dashboard memiliki karakteristik, fitur, hak
                akses, dan ketentuan layanan yang berbeda.
              </p>
            </div>
          </div>
        </div>

        <p>
          Dengan melanjutkan proses ini, Anda menyatakan memahami bahwa setiap
          pilihan dashboard memiliki karakteristik, hak akses, serta
          konsekuensi layanan yang berbeda.
        </p>
      </div>
    ),
  },

  {
    eyebrow: "02 · DASHBOARD STANDARD",
    title: "Dashboard Standar",
    description:
      "Ruang kerja dengan fitur inti untuk memulai pengelolaan usaha secara sederhana dan terstruktur.",
    content: (
      <div className="space-y-5">
        <p>
          Dashboard Standar merupakan paket dasar untuk membantu pelaku usaha
          memulai aktivitas bisnis digital di platform Aruna.
        </p>

        <div className="grid gap-3 sm:grid-cols-3">
          {[
            "Paket dasar",
            "Setup sederhana",
            "Operasional dasar",
          ].map((item) => (
            <div
              key={item}
              className="
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                p-4
              "
            >
              <CheckCircle2
                size={17}
                className="mb-3 text-[var(--primary)]"
              />

              <p className="text-xs font-semibold text-[var(--fg)]">
                {item}
              </p>
            </div>
          ))}
        </div>

        <ul className="space-y-3">
          <li>Menu dan fitur terbatas sesuai kebutuhan dasar usaha.</li>
          <li>Pengelolaan produk, transaksi, dan pelanggan inti.</li>
          <li>Cocok untuk UMKM, usaha rintisan, dan toko skala kecil.</li>
        </ul>

        <p>
          Biaya dan ketentuan aktivasi Dashboard Standar akan diinformasikan
          sebelum Anda menyelesaikan proses pembayaran. Paket ini memiliki
          batasan fitur dan tidak mencakup sistem manajemen bisnis lanjutan.
        </p>
      </div>
    ),
  },

  {
    eyebrow: "03 · DASHBOARD PREMIUM",
    title: "Dashboard Premium",
    description:
      "Sistem bisnis terintegrasi untuk usaha yang membutuhkan struktur dan kontrol lebih tinggi.",
    content: (
      <div className="space-y-5">
        <p>
          Dashboard Premium adalah sistem bisnis terintegrasi untuk usaha yang
          berkembang dan membutuhkan kontrol penuh terhadap operasional.
        </p>

        <div className="grid gap-3 sm:grid-cols-2">
          {[
            "Manajemen aset & SDM",
            "Keuangan & dokumen",
            "Approval system",
            "Role & access control",
          ].map((item) => (
            <div
              key={item}
              className="
                flex
                items-center
                gap-3
                rounded-2xl
                border
                border-[var(--brand-primary-soft)]
                bg-[var(--brand-primary-soft)]
                px-4
                py-3
              "
            >
              <Check
                size={15}
                className="shrink-0 text-[var(--primary)]"
              />

              <span className="text-xs font-medium text-[var(--text-soft)]">
                {item}
              </span>
            </div>
          ))}
        </div>

        <p>
          Penggunaan Dashboard Premium <strong>bersifat berbayar</strong>{" "}
          dengan skema{" "}
          <strong>deposit minimum 1 (satu) tahun</strong> sebagai bentuk
          komitmen layanan dan keberlanjutan sistem.
        </p>

        <p>
          Dengan memilih Dashboard Premium, Tenant menyatakan kesediaan untuk
          mematuhi ketentuan pembayaran, masa aktif layanan, serta kebijakan
          sistem Aruna.
        </p>
      </div>
    ),
  },

  {
    eyebrow: "04 · TANGGUNG JAWAB",
    title: "Komitmen Tenant",
    description:
      "Penggunaan sistem membawa tanggung jawab terhadap data dan aktivitas bisnis.",
    content: (
      <div className="space-y-5">
        <p>
          Tenant bertanggung jawab penuh atas seluruh data, aktivitas, dan
          keputusan bisnis yang dijalankan melalui Dashboard Aruna.
        </p>

        <div className="space-y-3">
          {[
            "Menjaga keakuratan data usaha dan informasi yang dimasukkan.",
            "Menggunakan sistem sesuai fungsi dan ketentuan yang berlaku.",
            "Tidak menyalahgunakan fitur yang dapat merugikan pihak lain.",
          ].map((item, index) => (
            <div
              key={item}
              className="
                flex
                gap-4
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                p-4
              "
            >
              <span
                className="
                  flex
                  h-7
                  w-7
                  shrink-0
                  items-center
                  justify-center
                  rounded-full
                  bg-[var(--brand-primary-soft)]
                  text-xs
                  font-bold
                  text-[var(--primary)]
                "
              >
                {index + 1}
              </span>

              <p className="text-sm leading-6 text-[var(--text-soft)]">
                {item}
              </p>
            </div>
          ))}
        </div>

        <div
          className="
            rounded-2xl
            border
            border-[var(--warning)]/20
            bg-[var(--warning)]/10
            p-5
          "
        >
          <p className="text-xs leading-5 text-[var(--text-soft)]">
            Aruna berhak melakukan penyesuaian, pembatasan, atau penghentian
            layanan apabila ditemukan pelanggaran terhadap ketentuan sistem.
          </p>
        </div>
      </div>
    ),
  },

  {
    eyebrow: "05 · PERSETUJUAN",
    title: "Konfirmasi & Persetujuan",
    description:
      "Pastikan Anda telah memahami ketentuan sebelum melanjutkan.",
    content: (
      <div className="space-y-5">
        <div
          className="
            rounded-3xl
            border
            border-[var(--brand-primary-soft)]
            bg-gradient-to-br
            from-[var(--brand-primary-soft)]
            to-transparent
            p-6
          "
        >
          <div
            className="
              flex
              h-12
              w-12
              items-center
              justify-center
              rounded-2xl
              bg-[var(--brand-primary-soft)]
              text-[var(--primary)]
            "
          >
            <ShieldCheck size={23} />
          </div>

          <h3 className="mt-5 text-lg font-bold text-[var(--fg)]">
            Anda hampir siap memulai
          </h3>

          <p className="mt-2 text-sm leading-6 text-[var(--text-soft)]">
            Dengan memberikan persetujuan, Anda menyatakan telah membaca,
            memahami, dan menyetujui seluruh ketentuan pemilihan Dashboard
            Standar maupun Dashboard Premium di platform Aruna.
          </p>
        </div>

        <p>
          Persetujuan ini menjadi dasar penggunaan sistem Aruna sebagai
          platform pengelolaan usaha Anda.
        </p>

        <p>
          Apabila Anda tidak menyetujui sebagian atau seluruh ketentuan ini,
          silakan menghentikan proses dan tidak melanjutkan pemilihan dashboard.
        </p>
      </div>
    ),
  },
];

export default function TenantTermsPage() {
  const router = useRouter();

  const [step, setStep] = useState(0);
  const [checked, setChecked] = useState(false);

  const currentStep = steps[step];
  const isFirst = step === 0;
  const isLast = step === steps.length - 1;

  const handleAccept = () => {
    if (!checked) return;

    sessionStorage.setItem(
      "tenantTerms",
      JSON.stringify({
        accepted: true,
        confirmed: true,
        confirmedAt: new Date().toISOString(),
      }),
    );

    router.back();
  };

  return (
    <div className="w-full">

      {/* =================================================
          TOP CONTEXT
      ================================================= */}

      <div
        className="
          -mt-6
          mb-8
          flex
          items-center
          justify-between
        "
      >
        <div>
          <p
            className="
              text-[11px]
              font-bold
              uppercase
              tracking-[0.18em]
              text-[var(--primary)]
            "
          >
            BUSINESS ONBOARDING
          </p>

          <p
            className="
              mt-1
              text-xs
              text-[var(--text-soft)]
            "
          >
            Persyaratan sebelum mengaktifkan ruang bisnis
          </p>
        </div>

        <button
          type="button"
          onClick={() => router.back()}
          className="
            flex
            h-9
            w-9
            items-center
            justify-center
            rounded-xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            text-[var(--text-soft)]
            transition
            hover:border-[var(--primary)]
            hover:bg-[var(--brand-primary-soft)]
            hover:text-[var(--primary)]
          "
          aria-label="Kembali"
        >
          <X size={17} />
        </button>
      </div>


      {/* =================================================
          MAIN
      ================================================= */}

      <div
        className="
          -mt-3
          grid
          grid-cols-1
          gap-6
          lg:grid-cols-[260px_minmax(0,1fr)]
        "
      >

        {/* =================================================
            LEFT NAVIGATION
        ================================================= */}

        <aside className="hidden lg:block">
          <div className="sticky top-8">

            <div className="mb-6">
              <div
                className="
                  flex
                  h-11
                  w-11
                  items-center
                  justify-center
                  rounded-2xl
                  bg-[var(--brand-primary-soft)]
                  text-[var(--primary)]
                "
              >
                <FileText size={20} />
              </div>

              <h1
                className="
                  mt-5
                  text-2xl
                  font-bold
                  leading-tight
                  text-[var(--fg)]
                "
              >
                Syarat &<br />
                Ketentuan
              </h1>

              <p
                className="
                  mt-3
                  text-xs
                  leading-5
                  text-[var(--text-soft)]
                "
              >
                Dashboard Tenant Aruna
              </p>
            </div>

            <nav className="space-y-1.5">
              {steps.map((item, index) => {
                const active = index === step;
                const completed = index < step;

                return (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => setStep(index)}
                    className={`
                      group
                      flex
                      w-full
                      items-center
                      gap-3
                      rounded-2xl
                      px-3
                      py-3
                      text-left
                      transition

                      ${
                        active
                          ? "border border-[var(--brand-primary-soft)] bg-[var(--brand-primary-soft)]"
                          : "hover:bg-[var(--surface-soft)]"
                      }
                    `}
                  >
                    <span
                      className={`
                        flex
                        h-8
                        w-8
                        shrink-0
                        items-center
                        justify-center
                        rounded-xl
                        text-[10px]
                        font-bold

                        ${
                          active
                            ? "bg-[var(--brand-primary-soft)] text-[var(--primary)]"
                            : completed
                              ? "bg-[var(--brand-primary-soft)] text-[var(--primary)]"
                              : "bg-[var(--surface-soft)] text-[var(--text-soft)]"
                        }
                      `}
                    >
                      {completed ? (
                        <Check size={14} />
                      ) : (
                        String(index + 1).padStart(2, "0")
                      )}
                    </span>

                    <span className="min-w-0">
                      <span
                        className={`
                          block
                          truncate
                          text-xs
                          font-semibold
                          ${
                            active
                              ? "text-[var(--fg)]"
                              : "text-[var(--text-soft)] group-hover:text-[var(--fg)]"
                          }
                        `}
                      >
                        {item.title}
                      </span>

                      <span
                        className="
                          mt-0.5
                          block
                          text-[9px]
                          text-[var(--text-soft)]
                        "
                      >
                        {item.eyebrow}
                      </span>
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>


        {/* =================================================
            DOCUMENT
        ================================================= */}

        <section
          className="
            overflow-hidden
            rounded-[28px]
            border
            border-[var(--border-soft)]
            bg-[var(--surface)]
            shadow-2xl
          "
        >

          {/* DOCUMENT HEADER */}

          <div
            className="
              border-b
              border-[var(--border-soft)]
              px-6
              py-6
              sm:px-8
            "
          >
            <div
              className="
                flex
                items-start
                justify-between
                gap-4
              "
            >
              <div>
                <p
                  className="
                    text-[10px]
                    font-bold
                    uppercase
                    tracking-[0.18em]
                    text-[var(--primary)]
                  "
                >
                  {currentStep.eyebrow}
                </p>

                <h2
                  className="
                    mt-2
                    text-2xl
                    font-bold
                    tracking-tight
                    text-[var(--fg)]
                    sm:text-3xl
                  "
                >
                  {currentStep.title}
                </h2>

                <p
                  className="
                    mt-2
                    max-w-2xl
                    text-xs
                    leading-5
                    text-[var(--text-soft)]
                    sm:text-sm
                  "
                >
                  {currentStep.description}
                </p>
              </div>

              <div
                className="
                  shrink-0
                  rounded-full
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  px-3
                  py-1.5
                  text-[10px]
                  font-bold
                  text-[var(--text-soft)]
                "
              >
                {String(step + 1).padStart(2, "0")} /{" "}
                {String(steps.length).padStart(2, "0")}
              </div>
            </div>

            {/* PROGRESS */}

            <div
              className="
                mt-6
                h-1
                overflow-hidden
                rounded-full
                bg-[var(--border-soft)]
              "
            >
              <div
                className="
                  h-full
                  rounded-full
                  bg-[var(--primary)]
                  transition-all
                  duration-500
                "
                style={{
                  width: `${((step + 1) / steps.length) * 100}%`,
                }}
              />
            </div>
          </div>


          {/* MOBILE SECTION SELECTOR */}

          <div
            className="
              border-b
              border-[var(--border-soft)]
              px-6
              py-4
              lg:hidden
            "
          >
            <div
              className="
                flex
                gap-2
                overflow-x-auto
                no-scrollbar
              "
            >
              {steps.map((item, index) => (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => setStep(index)}
                  className={`
                    shrink-0
                    rounded-xl
                    px-3
                    py-2
                    text-[10px]
                    font-semibold
                    transition

                    ${
                      index === step
                        ? "bg-[var(--brand-primary-soft)] text-[var(--primary)]"
                        : "bg-[var(--surface-soft)] text-[var(--text-soft)]"
                    }
                  `}
                >
                  {String(index + 1).padStart(2, "0")} {item.title}
                </button>
              ))}
            </div>
          </div>


          {/* DOCUMENT CONTENT */}

          <article
            className="
              min-h-[390px]
              px-6
              py-7
              text-sm
              leading-7
              text-[var(--text-soft)]
              sm:px-8
              sm:py-8
            "
          >
            {currentStep.content}
          </article>


          {/* AGREEMENT */}

          {isLast && (
            <div
              className="
                mx-6
                mb-6
                rounded-2xl
                border
                border-[var(--brand-primary-soft)]
                bg-[var(--brand-primary-soft)]
                p-4
                sm:mx-8
              "
            >
              <div className="flex gap-3">

                <div
                  className="
                    mt-0.5
                    flex
                    h-8
                    w-8
                    shrink-0
                    items-center
                    justify-center
                    rounded-xl
                    bg-[var(--brand-primary-soft)]
                    text-[var(--primary)]
                  "
                >
                  <ShieldCheck size={16} />
                </div>

                <div className="flex-1">
                  <p
                    className="
                      mb-2
                      text-xs
                      font-semibold
                      text-[var(--fg)]
                    "
                  >
                    Konfirmasi persetujuan
                  </p>

                  <label
                    className="
                      flex
                      cursor-pointer
                      items-start
                      gap-3
                      text-xs
                      leading-5
                      text-[var(--text-soft)]
                    "
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(event) =>
                        setChecked(event.target.checked)
                      }
                      className="
                        mt-1
                        h-4
                        w-4
                        shrink-0
                        accent-[var(--primary)]
                      "
                    />

                    <span>
                      Saya telah membaca, memahami, dan menyetujui
                      seluruh ketentuan Dashboard Tenant Aruna.
                    </span>
                  </label>
                </div>
              </div>
            </div>
          )}


          {/* NAVIGATION */}

          <div
            className="
              flex
              items-center
              justify-between
              gap-4
              border-t
              border-[var(--border-soft)]
              px-6
              py-5
              sm:px-8
            "
          >
            <button
              type="button"
              onClick={() =>
                isFirst
                  ? router.back()
                  : setStep((current) =>
                      Math.max(current - 1, 0),
                    )
              }
              className="
                inline-flex
                items-center
                gap-2
                rounded-xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                px-4
                py-2.5
                text-xs
                font-semibold
                text-[var(--text-soft)]
                transition
                hover:border-[var(--primary)]
                hover:bg-[var(--brand-primary-soft)]
                hover:text-[var(--primary)]
              "
            >
              <ArrowLeft size={14} />

              {isFirst ? "Kembali" : "Sebelumnya"}
            </button>

            {!isLast ? (
              <button
                type="button"
                onClick={() =>
                  setStep((current) =>
                    Math.min(
                      current + 1,
                      steps.length - 1,
                    ),
                  )
                }
                className="
                  inline-flex
                  items-center
                  gap-2
                  rounded-xl
                  bg-[var(--primary)]
                  px-5
                  py-2.5
                  text-xs
                  font-bold
                  text-[var(--primary-foreground)]
                  transition
                  hover:bg-[var(--brand-primary-hover)]
                "
              >
                Berikutnya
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
                  gap-2
                  rounded-xl
                  bg-[var(--primary)]
                  px-5
                  py-2.5
                  text-xs
                  font-bold
                  text-[var(--primary-foreground)]
                  transition
                  hover:bg-[var(--brand-primary-hover)]
                  disabled:cursor-not-allowed
                  disabled:opacity-30
                "
              >
                <ShieldCheck size={14} />
                Setujui & Lanjutkan
                <ArrowRight size={14} />
              </button>
            )}
          </div>
        </section>
      </div>


      {/* =================================================
          FOOTNOTE
      ================================================= */}

      <div
        className="
          mt-5
          flex
          items-center
          justify-center
          gap-2
          text-[10px]
          text-[var(--text-soft)]
        "
      >
        <ShieldCheck size={12} />
        Ketentuan ini menjadi bagian dari proses aktivasi Tenant Aruna.
      </div>
    </div>
  );
}
