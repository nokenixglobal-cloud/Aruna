//============================================
// apps/web/components/auth/SetupAwalAside.tsx
//============================================

"use client";

import {
  Building2,
  CheckCircle2,
  CreditCard,
  LayoutDashboard,
  Store,
} from "lucide-react";

const steps = [
  {
    icon: Store,
    title: "Pilih ruang usaha",
    description: "Tentukan jenis dashboard yang sesuai.",
  },
  {
    icon: Building2,
    title: "Bangun fondasi",
    description: "Lengkapi identitas dan struktur bisnis.",
  },
  {
    icon: Store,
    title: "Susun unit usaha",
    description: "Atur bidang dan unit bisnis Anda.",
  },
  {
    icon: CreditCard,
    title: "Aktivasi layanan",
    description: "Pilih paket dan metode pembayaran.",
  },
  {
    icon: LayoutDashboard,
    title: "Dashboard siap",
    description: "Bisnis siap dikelola dalam satu ekosistem.",
  },
];

export default function SetupAwalAside() {
  return (
    <aside
      className="
        hidden
        w-full
        max-w-[500px]
        flex-col
        justify-center
        text-[var(--fg)]
        lg:flex
      "
    >
      {/* =================================================
          BRAND LABEL
      ================================================= */}

      <div className="mb-8 flex items-center gap-3">

        <div
          className="
            flex
            h-10
            w-10
            items-center
            justify-center
            rounded-xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface)]
            shadow-sm
          "
        >
          <span
            className="
              text-sm
              font-extrabold
            "
            style={{
              color: "var(--brand-primary)",
            }}
          >
            A
          </span>
        </div>

        <div>
          <p
            className="
              text-sm
              font-bold
              tracking-[0.18em]
              text-[var(--fg)]
            "
          >
            ARUNA
          </p>

          <p
            className="
              text-[11px]
              text-[var(--text-soft)]
            "
          >
            Business Onboarding
          </p>
        </div>

      </div>


      {/* =================================================
          TITLE
      ================================================= */}

      <h1
        className="
          text-4xl
          font-extrabold
          leading-[1.05]
          tracking-tight
          text-[var(--fg)]
          xl:text-5xl
        "
      >
        Bangun ruang kerja
        <br />

        <span
          style={{
            color: "var(--brand-primary)",
          }}
        >
          bisnis Anda.
        </span>
      </h1>


      <p
        className="
          mt-6
          max-w-md
          text-sm
          leading-6
          text-[var(--text-soft)]
        "
      >
        Kami akan membantu menyiapkan fondasi bisnis Anda
        sebelum dashboard Aruna siap digunakan.
      </p>


      {/* =================================================
          JOURNEY
      ================================================= */}

      <div className="relative mt-10">

        {/* =================================================
            JOURNEY LINE
        ================================================= */}

        <div
          className="
            absolute
            bottom-5
            left-[19px]
            top-5
            w-px
            opacity-70
          "
          style={{
            background: `
              linear-gradient(
                to bottom,
                var(--brand-primary),
                var(--brand-primary-soft),
                transparent
              )
            `,
          }}
        />


        <div className="space-y-5">

          {steps.map((item, index) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="
                  relative
                  flex
                  gap-4
                "
              >

                {/* =================================================
                    ICON
                ================================================= */}

                <div
                  className="
                    relative
                    z-10
                    flex
                    h-10
                    w-10
                    shrink-0
                    items-center
                    justify-center
                    rounded-xl
                    border
                    border-[var(--border-soft)]
                    bg-[var(--surface)]
                    shadow-sm
                    backdrop-blur-md
                    transition-all
                    duration-300
                  "
                >
                  <Icon
                    size={17}
                    style={{
                      color:
                        "var(--brand-primary)",
                    }}
                  />
                </div>


                {/* =================================================
                    CONTENT
                ================================================= */}

                <div className="pt-0.5">

                  <div
                    className="
                      flex
                      items-center
                      gap-2
                    "
                  >

                    <span
                      className="
                        text-[10px]
                        font-bold
                        tracking-widest
                      "
                      style={{
                        color:
                          "var(--brand-primary)",
                        opacity: 0.7,
                      }}
                    >
                      {String(index + 1).padStart(
                        2,
                        "0",
                      )}
                    </span>

                    <p
                      className="
                        text-sm
                        font-semibold
                        text-[var(--fg)]
                      "
                    >
                      {item.title}
                    </p>

                  </div>


                  <p
                    className="
                      mt-1
                      text-xs
                      leading-5
                      text-[var(--text-soft)]
                    "
                  >
                    {item.description}
                  </p>

                </div>

              </div>
            );
          })}

        </div>
      </div>


      {/* =================================================
          TRUST
      ================================================= */}

      <div
        className="
          relative
          mt-10
          overflow-hidden
          rounded-2xl
          border
          border-[var(--border-soft)]
          bg-[var(--surface)]
          p-4
          shadow-sm
          backdrop-blur-md
        "
      >

        {/* Accent */}

        <div
          className="
            absolute
            bottom-0
            left-0
            top-0
            w-1
          "
          style={{
            background:
              "var(--brand-primary)",
          }}
        />


        <div className="flex gap-3">

          <CheckCircle2
            size={18}
            className="
              mt-0.5
              shrink-0
            "
            style={{
              color:
                "var(--success)",
            }}
          />

          <div>

            <p
              className="
                text-xs
                font-semibold
                text-[var(--fg)]
              "
            >
              Satu proses untuk fondasi bisnis
            </p>

            <p
              className="
                mt-1
                text-[11px]
                leading-5
                text-[var(--text-soft)]
              "
            >
              Data yang Anda masukkan akan menjadi
              dasar ruang kerja bisnis di Aruna.
            </p>

          </div>

        </div>

      </div>

    </aside>
  );
}