//======================================================
// apps/web/app/(auth)/setup-awal/payment/page.tsx
//======================================================

"use client";

import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  WalletCards,
} from "lucide-react";

import IconAction from "@/components/ui/buttons/IconAction";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";

import OnboardingLayout from "@/components/setup-awal/OnboardingLayout";
import OnboardingCard from "@/components/setup-awal/OnboardingCard";
import OnboardingHeader from "@/components/setup-awal/OnboardingHeader";
import { usePaymentSetup } from "../hooks/usePaymentSetup";
import TenantSetupStepper from "@/components/setup-awal/TenantSetupStepper";

export default function PaymentInfoPage() {
  const router = useRouter();
  const { isTenant } = usePaymentSetup();

  return (
    <OnboardingLayout step={7} totalSteps={7} setupTypeAwareProgress>
      <TenantSetupStepper currentStep={4} tenantOnly />
      <OnboardingCard>

        {/* =================================================
            BACK
        ================================================= */}

        {!isTenant && <div
          className="
            absolute
            left-6
            top-6
            sm:left-8
            sm:top-8
          "
        >
          <IconAction
            variant="back"
            onClick={() =>
              router.push(
                isTenant ? "/setup-awal/tenant-create" : "/setup-awal/step4-pricing"
              )
            }
          />
        </div>}

        {/* =================================================
            HEADER
        ================================================= */}

        <OnboardingHeader
          eyebrow="LANGKAH 06 · PEMBAYARAN"
          title={isTenant ? "Aktivasi Toko" : "Aktivasi Dashboard Premium"}
          subtitle={isTenant ? "Selesaikan pembayaran bidang usaha pilihan Anda untuk mengirim pengajuan toko ke tahap peninjauan." : "Selesaikan proses aktivasi untuk mengaktifkan layanan dashboard bisnis Anda."}
          align="center"
        />

        {/* =================================================
            CONTENT
        ================================================= */}

        <div className="flex-1 space-y-5">

          {/* =================================================
              MAIN INFO
          ================================================= */}

          <div
            className="
              relative
              overflow-hidden
              rounded-3xl
              border
              border-[var(--brand-primary)]
              bg-[var(--brand-primary-soft)]
              px-5
              py-6
            "
          >
            <div
              className="
                flex
                items-start
                gap-4
              "
            >
              <div
                className="
                  flex
                  h-11
                  w-11
                  shrink-0
                  items-center
                  justify-center
                  rounded-2xl
                  bg-[var(--primary)]
                  text-white
                "
              >
                <WalletCards size={21} />
              </div>

              <div>
                <p
                  className="
                    text-sm
                    font-bold
                    text-[var(--fg)]
                  "
                >
                  Aktivasi diperlukan
                </p>

                <p
                  className="
                    mt-1.5
                    text-sm
                    leading-6
                    text-[var(--text-soft)]
                  "
                >
                  Untuk mulai menggunakan{" "}
                  <strong className="text-[var(--fg)]">
                    {isTenant ? "Dashboard Toko Aruna" : "Dashboard Premium Aruna"}
                  </strong>
                  , diperlukan proses aktivasi
                  melalui sistem pembayaran yang
                  aman dan terverifikasi.
                </p>
              </div>
            </div>
          </div>

          {/* =================================================
              BENEFITS / DETAILS
          ================================================= */}

          <div
            className="
              rounded-3xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              p-5
            "
          >
            <div
              className="
                flex
                items-center
                gap-3
                border-b
                border-[var(--border-soft)]
                pb-4
              "
            >
              <ShieldCheck
                size={20}
                className="text-[var(--primary)]"
              />

              <div>
                <p
                  className="
                    text-sm
                    font-semibold
                    text-[var(--fg)]
                  "
                >
                  Tentang Aktivasi
                </p>

                <p
                  className="
                    mt-0.5
                    text-xs
                    text-[var(--text-muted)]
                  "
                >
                  Beberapa hal yang perlu Anda ketahui
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-4">

              <div className="flex items-start gap-3">
                <CheckCircle2
                  size={17}
                  className="
                    mt-0.5
                    shrink-0
                    text-[var(--primary)]
                  "
                />

                <div>
                  <p
                    className="
                      text-sm
                      font-medium
                      text-[var(--fg)]
                    "
                  >
                    Deposit awal
                  </p>

                  <p
                    className="
                      mt-0.5
                      text-xs
                      leading-5
                      text-[var(--text-soft)]
                    "
                  >
                    Aktivasi menggunakan sistem
                    deposit awal.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle2
                  size={17}
                  className="
                    mt-0.5
                    shrink-0
                    text-[var(--primary)]
                  "
                />

                <div>
                  <p
                    className="
                      text-sm
                      font-medium
                      text-[var(--fg)]
                    "
                  >
                    Saldo operasional
                  </p>

                  <p
                    className="
                      mt-0.5
                      text-xs
                      leading-5
                      text-[var(--text-soft)]
                    "
                  >
                    Saldo deposit dapat digunakan
                    sebagai saldo operasional.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle2
                  size={17}
                  className="
                    mt-0.5
                    shrink-0
                    text-[var(--primary)]
                  "
                />

                <div>
                  <p
                    className="
                      text-sm
                      font-medium
                      text-[var(--fg)]
                    "
                  >
                    Verifikasi admin
                  </p>

                  <p
                    className="
                      mt-0.5
                      text-xs
                      leading-5
                      text-[var(--text-soft)]
                    "
                  >
                    Setelah pembayaran, akun akan
                    melalui proses verifikasi admin.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle2
                  size={17}
                  className="
                    mt-0.5
                    shrink-0
                    text-[var(--primary)]
                  "
                />

                <div>
                  <p
                    className="
                      text-sm
                      font-medium
                      text-[var(--fg)]
                    "
                  >
                    Langganan sesuai periode
                  </p>

                  <p
                    className="
                      mt-0.5
                      text-xs
                      leading-5
                      text-[var(--text-soft)]
                    "
                  >
                    Tagihan mengikuti periode pembayaran
                    yang dipilih pada saat setup.
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* =================================================
              NOTE
          ================================================= */}

          <div
            className="
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface)]
              px-4
              py-3
              text-xs
              leading-5
              text-[var(--text-muted)]
            "
          >
            <strong className="text-[var(--fg)]">
              Catatan:
            </strong>{" "}
            {isTenant
              ? "Pembayaran mengaktifkan langganan bidang usaha dan mengirim data toko ke tahap peninjauan."
              : "Aktivasi bertujuan memastikan keamanan sistem, validitas usaha, serta kesiapan layanan premium yang akan digunakan."}
          </div>

        </div>

        {/* =================================================
            ACTION
        ================================================= */}

        <StickyActionCard
          className="mt-7"
          icon={<WalletCards size={17} />}
          title={isTenant ? "Aktivasi toko" : "Aktivasi dashboard premium"}
          description={isTenant
            ? "Pilih metode pembayaran untuk meneruskan pengajuan toko ke peninjauan."
            : "Lanjutkan untuk memilih metode pembayaran aktivasi dashboard premium."}
          actionsClassName="!justify-between sm:!justify-end"
          actions={(
            <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:items-center">
              <ActionButton
                variant="outline"
                fullWidth
                onClick={() => router.push(isTenant ? "/setup-awal/tenant-create" : "/setup-awal/step4-pricing")}
              >
                <ArrowRight size={15} className="rotate-180" /> Kembali
              </ActionButton>
              <ActionButton
                fullWidth
                onClick={() => router.push(`/setup-awal/payment/method?mode=${isTenant ? "tenant" : "company"}`)}
              >
                Lanjut <ArrowRight size={15} />
              </ActionButton>
            </div>
          )}
        />

      </OnboardingCard>
    </OnboardingLayout>
  );
}
