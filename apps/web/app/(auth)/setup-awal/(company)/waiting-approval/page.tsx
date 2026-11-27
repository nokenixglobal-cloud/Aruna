//=========================================================
// apps/web/app/(auth)/setup-awal/(company)/waiting-approval/page.tsx
//=========================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock3,
  FileCheck2,
  LayoutDashboard,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

import OnboardingLayout from "@/components/setup-awal/OnboardingLayout";
import OnboardingCard from "@/components/setup-awal/OnboardingCard";
import OnboardingHeader from "@/components/setup-awal/OnboardingHeader";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api";

export default function WaitingApproval() {
  const router = useRouter();

  const [checking, setChecking] =
    useState(false);

  const [approved, setApproved] =
    useState(false);

  /* =======================================================
     AUTO CHECK APPROVAL
  ======================================================= */

  useEffect(() => {
    let mounted = true;

    const checkApproval = async () => {
      try {
        if (mounted) {
          setChecking(true);
        }

        const res = await fetch(
          `${API_URL}/auth/user/me`,
          {
            credentials: "include",
            cache: "no-store",
          }
        );

        if (!res.ok) {
          return;
        }

        const data =
          await res.json();

        const user = data?.user;

        if (
          mounted &&
          user?.is_approved
        ) {
          setApproved(true);

          router.replace("/welcome");
        }
      } catch (error) {
        console.error(
          "Error checking approval:",
          error
        );
      } finally {
        if (mounted) {
          setChecking(false);
        }
      }
    };

    checkApproval();

    const interval =
      setInterval(
        checkApproval,
        4000
      );

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, [router]);

  /* =======================================================
     UI
  ======================================================= */

  return (
    <OnboardingLayout step={7} totalSteps={7}>
      <OnboardingCard>

        <OnboardingHeader
          eyebrow="AKTIVASI · VERIFIKASI"
          title="Pembayaran Berhasil"
          subtitle="Pembayaran Anda telah diterima dan akun sedang menunggu proses verifikasi."
          align="center"
        />

        <div className="flex-1">

          {/* =================================================
              SUCCESS / WAITING ICON
          ================================================= */}

          <div className="flex justify-center">
            <div
              className="
                relative
                flex
                h-28
                w-28
                items-center
                justify-center
                rounded-full
                border
                border-[var(--brand-primary)]
                bg-[var(--brand-primary-soft)]
              "
            >
              <div
                className="
                  absolute
                  inset-2
                  rounded-full
                  border
                  border-[var(--primary)]
                  opacity-30
                  animate-pulse
                "
              />

              {approved ? (
                <CheckCircle2
                  size={52}
                  strokeWidth={1.8}
                  className="
                    relative
                    text-[var(--primary)]
                  "
                />
              ) : (
                <Clock3
                  size={50}
                  strokeWidth={1.8}
                  className="
                    relative
                    text-[var(--primary)]
                  "
                />
              )}
            </div>
          </div>

          {/* =================================================
              STATUS
          ================================================= */}

          <div
            className="
              mx-auto
              mt-8
              max-w-xl
              text-center
            "
          >
            <p
              className="
                text-lg
                font-semibold
                text-[var(--primary)]
              "
            >
              Deposit Anda telah kami terima.
            </p>

            <p
              className="
                mt-3
                text-sm
                leading-6
                text-[var(--text-soft)]
              "
            >
              Saat ini akun bisnis Anda sedang
              dalam proses{" "}
              <strong className="text-[var(--fg)]">
                verifikasi dan aktivasi sistem
              </strong>{" "}
              oleh tim Aruna.
            </p>

            <div
              className="
                mt-4
                inline-flex
                items-center
                gap-2
                rounded-full
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                px-4
                py-2
                text-xs
                text-[var(--text-soft)]
              "
            >
              <Clock3
                size={14}
                className="text-[var(--primary)]"
              />

              Estimasi verifikasi ± 5–10 menit
            </div>
          </div>

          {/* =================================================
              DIVIDER
          ================================================= */}

          <div
            className="
              my-8
              border-t
              border-[var(--border-soft)]
            "
          />

          {/* =================================================
              PROCESS
          ================================================= */}

          <div className="mx-auto max-w-xl">

            <p
              className="
                text-center
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Yang sedang kami lakukan
            </p>

            <div
              className="
                mt-5
                grid
                gap-3
                sm:grid-cols-2
              "
            >

              {/* ITEM 1 */}

              <div
                className="
                  flex
                  items-start
                  gap-3
                  rounded-2xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  p-4
                "
              >
                <div
                  className="
                    flex
                    h-9
                    w-9
                    shrink-0
                    items-center
                    justify-center
                    rounded-xl
                    bg-[var(--brand-primary-soft)]
                    text-[var(--primary)]
                  "
                >
                  <FileCheck2
                    size={18}
                  />
                </div>

                <div>
                  <p
                    className="
                      text-xs
                      font-semibold
                      text-[var(--fg)]
                    "
                  >
                    Validasi Data
                  </p>

                  <p
                    className="
                      mt-1
                      text-[10px]
                      leading-5
                      text-[var(--text-muted)]
                    "
                  >
                    Memeriksa data perusahaan
                    dan struktur usaha.
                  </p>
                </div>
              </div>

              {/* ITEM 2 */}

              <div
                className="
                  flex
                  items-start
                  gap-3
                  rounded-2xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  p-4
                "
              >
                <div
                  className="
                    flex
                    h-9
                    w-9
                    shrink-0
                    items-center
                    justify-center
                    rounded-xl
                    bg-[var(--brand-primary-soft)]
                    text-[var(--primary)]
                  "
                >
                  <ShieldCheck
                    size={18}
                  />
                </div>

                <div>
                  <p
                    className="
                      text-xs
                      font-semibold
                      text-[var(--fg)]
                    "
                  >
                    Aktivasi Sistem
                  </p>

                  <p
                    className="
                      mt-1
                      text-[10px]
                      leading-5
                      text-[var(--text-muted)]
                    "
                  >
                    Menyiapkan akses dan
                    konfigurasi dashboard.
                  </p>
                </div>
              </div>

              {/* ITEM 3 */}

              <div
                className="
                  flex
                  items-start
                  gap-3
                  rounded-2xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  p-4
                "
              >
                <div
                  className="
                    flex
                    h-9
                    w-9
                    shrink-0
                    items-center
                    justify-center
                    rounded-xl
                    bg-[var(--brand-primary-soft)]
                    text-[var(--primary)]
                  "
                >
                  <LayoutDashboard
                    size={18}
                  />
                </div>

                <div>
                  <p
                    className="
                      text-xs
                      font-semibold
                      text-[var(--fg)]
                    "
                  >
                    Sinkronisasi Fitur
                  </p>

                  <p
                    className="
                      mt-1
                      text-[10px]
                      leading-5
                      text-[var(--text-muted)]
                    "
                  >
                    Menyesuaikan fitur dengan
                    paket layanan Anda.
                  </p>
                </div>
              </div>

              {/* ITEM 4 */}

              <div
                className="
                  flex
                  items-start
                  gap-3
                  rounded-2xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  p-4
                "
              >
                <div
                  className="
                    flex
                    h-9
                    w-9
                    shrink-0
                    items-center
                    justify-center
                    rounded-xl
                    bg-[var(--brand-primary-soft)]
                    text-[var(--primary)]
                  "
                >
                  <CheckCircle2
                    size={18}
                  />
                </div>

                <div>
                  <p
                    className="
                      text-xs
                      font-semibold
                      text-[var(--fg)]
                    "
                  >
                    Persiapan Akses
                  </p>

                  <p
                    className="
                      mt-1
                      text-[10px]
                      leading-5
                      text-[var(--text-muted)]
                    "
                  >
                    Menyiapkan akses penuh
                    setelah akun disetujui.
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* =================================================
              LIVE STATUS
          ================================================= */}

          <div
            className="
              mx-auto
              mt-7
              flex
              max-w-xl
              items-center
              justify-center
              gap-3
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              px-4
              py-3
            "
          >
            {checking ? (
              <>
                <RefreshCw
                  size={15}
                  className="
                    animate-spin
                    text-[var(--primary)]
                  "
                />

                <span
                  className="
                    text-xs
                    text-[var(--text-soft)]
                  "
                >
                  Memeriksa status persetujuan...
                </span>
              </>
            ) : (
              <>
                <span
                  className="
                    relative
                    flex
                    h-2.5
                    w-2.5
                  "
                >
                  <span
                    className="
                      absolute
                      inline-flex
                      h-full
                      w-full
                      animate-ping
                      rounded-full
                      bg-[var(--primary)]
                      opacity-50
                    "
                  />

                  <span
                    className="
                      relative
                      inline-flex
                      h-2.5
                      w-2.5
                      rounded-full
                      bg-[var(--primary)]
                    "
                  />
                </span>

                <span
                  className="
                    text-xs
                    text-[var(--text-soft)]
                  "
                >
                  Menunggu persetujuan admin...
                </span>
              </>
            )}
          </div>

        </div>

        {/* =================================================
            FOOTNOTE
        ================================================= */}

        <div
          className="
            mt-7
            border-t
            border-[var(--border-soft)]
            pt-6
            text-center
          "
        >
          <p
            className="
              text-[10px]
              leading-5
              text-[var(--text-muted)]
            "
          >
            Halaman ini akan otomatis mengarahkan
            Anda ke dashboard setelah akun aktif.
            Anda tidak perlu melakukan refresh
            secara manual.
          </p>
        </div>

      </OnboardingCard>
    </OnboardingLayout>
  );
}
