//======================================================
// apps/web/app/(auth)/setup-awal/tenant-select/page.tsx
//======================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getIdentityRedirect } from "@/lib/auth/identity-readiness";
import {
  ArrowRight,
  Check,
  Crown,
  ShieldCheck,
  Store,
  X,
  Zap,
} from "lucide-react";

import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";

export default function TenantSelectPage() {
  const router = useRouter();

  const [agreed, setAgreed] = useState(false);
  const [identityChecked, setIdentityChecked] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const checkIdentity = async () => {
      try {
        const redirect = await getIdentityRedirect("/tenant/tenant-select");
        if (cancelled) return;
        if (redirect) {
          router.replace(redirect);
          return;
        }
        setIdentityChecked(true);
      } catch {
        if (!cancelled) router.replace("/entry");
      }
    };
    void checkIdentity();
    return () => { cancelled = true; };
  }, [router]);

  // =====================================================
  // LOAD AGREEMENT
  // =====================================================

  useEffect(() => {
    try {
      const stored =
        sessionStorage.getItem("tenantTerms");

      if (!stored) return;

      const parsed = JSON.parse(stored);

      if (parsed?.accepted === true) {
        setAgreed(true);
      }
    } catch {
      sessionStorage.removeItem("tenantTerms");
    }
  }, []);

  // =====================================================
  // RENDER
  // =====================================================

  if (!identityChecked) return <div className="flex min-h-[45vh] items-center justify-center text-sm text-[var(--text-soft)]">Memeriksa biodata dan identitas...</div>;

  return (
    <div className="w-full">

      {/* ==================================================
          TOP BAR
      ================================================== */}

      <div
        className="
          -mt-9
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
            Langkah 01 dari perjalanan bisnis Anda
          </p>
        </div>

        <button
          type="button"
          onClick={() => router.push("/products")}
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
            transition-all
            duration-200
            hover:border-[var(--primary)]
            hover:bg-[var(--brand-primary-soft)]
            hover:text-[var(--primary)]
          "
          aria-label="Tutup"
        >
          <X size={17} />
        </button>
      </div>


{/* ==================================================
    HEADER
================================================== */}

<div className="mb-7 text-center">
  <h1
    className="
      -mt-6
      text-2xl
      font-semibold
      tracking-tight
      text-[var(--fg)]
      sm:text-3xl
    "
  >
    Tentukan ruang kerja bisnis Anda
  </h1>

  <p
    className="
      mx-auto
      mt-2
      max-w-2xl
      text-sm
      font-normal
      leading-6
      text-[var(--text-soft)]
    "
  >
    Pilih fondasi dashboard yang paling sesuai
    dengan tahap dan kebutuhan usaha Anda.
  </p>
</div>


      {/* ==================================================
          OPTIONS
      ================================================== */}

      <div
        className="
          grid
          grid-cols-1
          gap-5
          md:grid-cols-2
        "
      >

        {/* ==================================================
            STANDARD
        ================================================== */}

        <button
          type="button"
          disabled={!agreed}
          onClick={() =>
            router.push(
              "/setup-awal/tenant-bidang-usaha",
            )
          }
          className="
            group
            relative
            overflow-hidden
            rounded-3xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface)]
            p-6
            text-left
            shadow-[0_20px_60px_rgba(0,0,0,0.08)]
            transition-all
            duration-300

            hover:-translate-y-1
            hover:border-[var(--primary)]
            hover:bg-[var(--surface-soft)]
            hover:shadow-[0_25px_70px_rgba(0,0,0,0.14)]

            disabled:pointer-events-none
          "
        >

          {/* BRAND GLOW */}
          <div
            className="
              relative
              flex
              items-center
              gap-4
            "
          >
            {/* ICON */}
            <div
              className="
                flex
                h-12
                w-12
                shrink-0
                items-center
                justify-center
                rounded-2xl
                border
                border-[var(--brand-primary-soft)]
                bg-[var(--brand-primary-soft)]
                text-[var(--primary)]
              "
            >
              <Store size={22} />
            </div>

            {/* TITLE */}
            <div>
              <p
                className="
                  text-lg
                  font-bold
                  text-[var(--fg)]
                "
              >
                Dashboard Standar
              </p>

              <p
                className="
                  mt-1
                  text-xs
                  font-bold
                  uppercase
                  tracking-wider
                  text-[var(--primary)]
                "
              >
                GRATIS
              </p>
            </div>
          </div>

          {/* DESCRIPTION */}

          <p
            className="
              relative
              mt-4
              text-sm
              leading-6
              text-[var(--text-soft)]
            "
          >
            Ruang kerja sederhana untuk memulai dan
            mengelola usaha secara lebih terstruktur.
          </p>


          {/* FEATURES */}

          <div
            className="
              relative
              mt-6
              space-y-2.5
            "
          >
            {[
              "Cocok untuk usaha awal & UMKM",
              "Setup toko lebih sederhana",
              "Fitur operasional dasar",
            ].map((item) => (
              <div
                key={item}
                className="
                  flex
                  items-center
                  gap-2
                  text-xs
                  text-[var(--text-soft)]
                "
              >
                <Check
                  size={14}
                  className="
                    shrink-0
                    text-[var(--primary)]
                  "
                />

                {item}
              </div>
            ))}
          </div>


          {/* CTA */}

          <div
            className="
              relative
              mt-7
              flex
              items-center
              justify-between
              border-t
              border-[var(--border-soft)]
              pt-5
            "
          >
            <span
              className={`
                text-xs
                font-semibold
                transition-colors
                duration-300
                ${
                  agreed
                    ? "text-[var(--primary)]"
                    : "text-[var(--text-soft)] opacity-40"
                }
              `}
            >
              Mulai sederhana
            </span>

            <ArrowRight
              size={17}
              className={`
                transition-all
                duration-300
                ${
                  agreed
                    ? "text-[var(--primary)] opacity-100 group-hover:translate-x-1"
                    : "text-[var(--text-soft)] opacity-30"
                }
              `}
            />
          </div>

        </button>


        {/* ==================================================
            PREMIUM
        ================================================== */}

        <button
          type="button"
          disabled={!agreed}
          onClick={() => {
            localStorage.removeItem("onboarding_setup");
            router.push(
              "/setup-awal/step1-company",
            );
          }}
          className="
            group
            relative
            overflow-hidden
            rounded-3xl
            border
            border-[var(--primary)]
            bg-[var(--surface)]
            p-6
            text-left
            shadow-[0_20px_70px_rgba(0,0,0,0.10)]
            transition-all
            duration-300

            hover:-translate-y-1
            hover:shadow-[0_25px_80px_rgba(0,0,0,0.16)]

            disabled:pointer-events-none
          "
        >

          {/* =================================================
              PREMIUM BACKGROUND
          ================================================= */}

          <div
            className="
              pointer-events-none
              absolute
              inset-0
              bg-gradient-to-br
              from-black/[0.02]
              via-transparent
              to-transparent
              dark:from-white/[0.02]
            "
          />
          {/* PREMIUM BADGE */}

          <div
            className="
              absolute
              right-5
              top-5
              flex
              items-center
              gap-1.5
              rounded-full
              border
              border-[var(--primary)]
              bg-[var(--brand-primary-soft)]
              px-3
              py-1
              text-[10px]
              font-bold
              uppercase
              tracking-wider
              text-[var(--primary)]
            "
          >
            <Crown size={11} />
            Premium
          </div>


          {/* ICON */}

          <div
            className="
              relative
              flex
              items-center
              gap-4
            "
          >
            {/* ICON */}
            <div
              className="
                flex
                h-12
                w-12
                shrink-0
                items-center
                justify-center
                rounded-2xl
                border
                border-[var(--primary)]
                bg-[var(--brand-primary-soft)]
                text-[var(--primary)]
                transition-all
                duration-300
                group-hover:scale-105
              "
            >
              <Zap size={22} />
            </div>

            {/* TITLE */}
            <div>
              <p
                className="
                  text-lg
                  font-bold
                  text-[var(--fg)]
                "
              >
                Dashboard Premium
              </p>

              <p
                className="
                  mt-1
                  text-xs
                  font-semibold
                  text-[var(--primary)]
                "
              >
                Untuk bisnis yang ingin bertumbuh
              </p>
            </div>
          </div>


          {/* DESCRIPTION */}

          <p
            className="
              relative
              mt-4
              text-sm
              leading-6
              text-[var(--text-soft)]
            "
          >
            Sistem bisnis terintegrasi dengan struktur
            perusahaan, unit usaha, keuangan, aset,
            SDM, approval dan kontrol akses.
          </p>


          {/* FEATURES */}

          <div
            className="
              relative
              mt-6
              space-y-2.5
            "
          >
            {[
              "Struktur perusahaan & unit usaha",
              "Kontrol akses & approval",
              "Sistem bisnis terintegrasi",
              "Siap berkembang hingga enterprise",
            ].map((item) => (
              <div
                key={item}
                className="
                  flex
                  items-center
                  gap-2
                  text-xs
                  text-[var(--text-soft)]
                "
              >
                <Check
                  size={14}
                  className="
                    shrink-0
                    text-[var(--primary)]
                  "
                />

                {item}
              </div>
            ))}
          </div>


          {/* CTA */}

          <div
            className="
              relative
              mt-7
              flex
              items-center
              justify-between
              border-t
              border-[var(--border-soft)]
              pt-5
            "
          >
            <span
              className={`
                text-xs
                font-semibold
                transition-colors
                duration-300
                ${
                  agreed
                    ? "text-[var(--primary)]"
                    : "text-[var(--text-soft)] opacity-40"
                }
              `}
            >
              Bangun untuk jangka panjang
            </span>

            <ArrowRight
              size={17}
              className={`
                transition-all
                duration-300
                ${
                  agreed
                    ? "text-[var(--primary)] opacity-100 group-hover:translate-x-1"
                    : "text-[var(--text-soft)] opacity-30"
                }
              `}
            />
          </div>

        </button>

      </div>


      {/* ==================================================
          TERMS
      ================================================== */}

      <div
        className="
          mt-6
          rounded-2xl
          border
          border-[var(--border-soft)]
          bg-[var(--surface)]
          px-5
          py-4
          shadow-[0_15px_40px_rgba(0,0,0,0.06)]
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
            <ShieldCheck size={17} />
          </div>

          <div className="flex-1">

            <CheckboxFilterItem
              checked={agreed}
              onChange={setAgreed}
              label={
                <span
                  className="
                    text-xs
                    leading-5
                    text-[var(--text-soft)]
                  "
                >
                  Saya telah membaca dan menyetujui{" "}

                  <button
                    type="button"
                    onClick={() =>
                      router.push(
                        "/setup-awal/tenant-terms",
                      )
                    }
                    className="
                      font-semibold
                      text-[var(--primary)]
                      underline
                      underline-offset-2
                      transition-colors
                      hover:opacity-80
                    "
                  >
                    Syarat & Ketentuan Dashboard Tenant
                  </button>
                </span>
              }
            />

          </div>

        </div>
      </div>


      {/* ==================================================
          FOOTNOTE
      ================================================== */}

      <div
        className="
          mt-5
          flex
          items-center
          justify-center
          gap-2
          text-[11px]
          text-[var(--text-soft)]
        "
      >
        <ShieldCheck
          size={13}
          className="text-[var(--primary)]"
        />

        Persetujuan diperlukan sebelum membuat
        ruang kerja bisnis.
      </div>

    </div>
  );
}
