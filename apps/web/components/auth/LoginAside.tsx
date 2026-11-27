//============================================
// apps/web/components/auth/LoginAside.tsx
//============================================

"use client";

import {
  Building2,
  CheckCircle2,
  LayoutDashboard,
  ShieldCheck,
  Store,
} from "lucide-react";

const features = [
  {
    icon: Store,
    title: "Marketplace & Toko",
    description:
      "Buka toko, kelola produk, dan kembangkan penjualan dalam satu ekosistem.",
  },
  {
    icon: Building2,
    title: "Manajemen Bisnis",
    description:
      "Kelola struktur usaha dan operasional bisnis secara lebih teratur.",
  },
  {
    icon: LayoutDashboard,
    title: "Dashboard Terintegrasi",
    description:
      "Pantau aktivitas bisnis melalui ruang kerja yang terpusat.",
  },
];

export default function LoginAside() {
  return (
    <aside className="w-full max-w-xl">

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
        Bangun usaha.
        <br />

        <span
          style={{
            color: "var(--brand-primary)",
          }}
        >
          Tumbuh bersama Aruna.
        </span>
      </h1>


      {/* =================================================
          DESCRIPTION
      ================================================= */}

      <p
        className="
          mt-6
          max-w-lg
          text-base
          leading-7
          text-[var(--text-soft)]
        "
      >
        Satu ekosistem untuk membantu Anda mengelola
        marketplace, toko, dan operasional bisnis secara
        lebih rapi dan terintegrasi.
      </p>


      {/* =================================================
          FEATURES
      ================================================= */}

      <div className="relative mt-10">

        {/* CONNECTING LINE */}

        <div
          className="
            absolute
            bottom-6
            left-[20px]
            top-6
            w-px
            opacity-60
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

          {features.map((item) => {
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

                {/* ICON */}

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
                  "
                >
                  <Icon
                    size={17}
                    style={{
                      color: "var(--brand-primary)",
                    }}
                  />
                </div>


                {/* CONTENT */}

                <div className="pt-0.5">

                  <p
                    className="
                      text-sm
                      font-semibold
                      text-[var(--fg)]
                    "
                  >
                    {item.title}
                  </p>

                  <p
                    className="
                      mt-1
                      max-w-md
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
          TRUST CARD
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
        "
      >

        {/* ACCENT */}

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
            className="mt-0.5 shrink-0"
            style={{
              color: "var(--success)",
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
              Satu akun untuk ekosistem Aruna
            </p>

            <p
              className="
                mt-1
                text-[11px]
                leading-5
                text-[var(--text-soft)]
              "
            >
              Masuk untuk mengakses ruang kerja,
              marketplace, dan layanan bisnis Anda.
            </p>

          </div>

        </div>

      </div>


      {/* =================================================
          SECURITY NOTE
      ================================================= */}

      <div
        className="
          mt-5
          flex
          items-center
          gap-2
          text-[11px]
          text-[var(--text-soft)]
        "
      >
        <ShieldCheck
          size={14}
          style={{
            color: "var(--brand-primary)",
          }}
        />

        Akses bisnis Anda tetap berada dalam kontrol akun.
      </div>

    </aside>
  );
}