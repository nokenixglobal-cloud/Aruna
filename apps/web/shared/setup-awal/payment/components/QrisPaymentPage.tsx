//===========================================================
// apps/web/app/(auth)/setup-awal/payment/qris/page.tsx
//===========================================================

"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  QrCode,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";

import OnboardingLayout from "@/components/setup-awal/OnboardingLayout";
import OnboardingCard from "@/components/setup-awal/OnboardingCard";
import OnboardingHeader from "@/components/setup-awal/OnboardingHeader";
import { getSetupPaymentSuccessPath, setupPaymentApiUrl as API_URL } from "../services/payment.service";
import TenantSetupStepper from "@/components/setup-awal/TenantSetupStepper";


/* =========================================================
   PAGE
========================================================= */

export default function PaymentQRISPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  /* =======================================================
     PAYMENT TOTAL
  ======================================================= */

  const total = Number(
    searchParams.get("total") || 0
  );

  /* =======================================================
     STATE
  ======================================================= */

  const [qrisImage, setQrisImage] =
    useState<string | null>(null);
  const [invoiceId, setInvoiceId] = useState("");

  const [loadingQR, setLoadingQR] =
    useState(false);

  const [checkingStatus, setCheckingStatus] =
    useState(false);

  const [errorMessage, setErrorMessage] =
    useState<string | null>(null);

  /* =======================================================
     CREATE QRIS
  ======================================================= */

  const loadQRIS = useCallback(async () => {
    try {
      setLoadingQR(true);
      setErrorMessage(null);

      const res = await fetch(
        `${API_URL}/system/billing/qris/create`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            total,
          }),
        }
      );

      const data = await res.json().catch(
        () => null
      );

      if (!res.ok) {
        throw new Error(
          data?.message ||
            "Gagal membuat QRIS pembayaran."
        );
      }

      if (!data?.qris_url) {
        throw new Error(
          "QRIS tidak tersedia."
        );
      }

      setQrisImage(data.qris_url);
      setInvoiceId(String(data.invoice_id || ""));
    } catch (error: any) {
      console.error(
        "Error create QRIS:",
        error
      );

      setQrisImage(null);

      setErrorMessage(
        error?.message ||
          "Gagal membuat QRIS."
      );
    } finally {
      setLoadingQR(false);
    }
  }, [total]);

  /* =======================================================
     INITIAL QRIS
  ======================================================= */

  useEffect(() => {
    if (total <= 0) {
      setErrorMessage(
        "Nominal pembayaran tidak ditemukan."
      );

      return;
    }

    loadQRIS();
  }, [loadQRIS, total]);

  /* =======================================================
     CHECK PAYMENT STATUS
  ======================================================= */

  const checkStatus = useCallback(
    async () => {
      if (checkingStatus) {
        return;
      }

      try {
        setCheckingStatus(true);

        const res = await fetch(
          `${API_URL}/system/billing/qris/status${invoiceId ? `?invoiceId=${encodeURIComponent(invoiceId)}` : ""}`,
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          }
        );

        if (!res.ok) {
          return;
        }

        const data =
          await res.json();

        if (data?.paid) {
          router.replace(getSetupPaymentSuccessPath());
        }
      } catch (error) {
        console.error(
          "Error check QRIS status:",
          error
        );
      } finally {
        setCheckingStatus(false);
      }
    },
    [checkingStatus, invoiceId, router]
  );

  /* =======================================================
     AUTO CHECK
  ======================================================= */

  useEffect(() => {
    const interval = setInterval(() => {
      checkStatus();
    }, 10000);

    return () =>
      clearInterval(interval);
  }, [checkStatus]);


  const [loading, setLoading] = useState(false);

  const handlePaid = async () => {
    try {
      setLoading(true);
      setErrorMessage(null);

      const res = await fetch(
        `${API_URL}/system/billing/qris/confirm`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ method: "QRIS", invoiceId }),
        }
      );

      const data = await res.json().catch(
        () => null
      );

      if (!res.ok) {
        throw new Error(
          data?.message ||
            "Gagal konfirmasi pembayaran QRIS."
        );
      }

      router.replace(getSetupPaymentSuccessPath());
    } catch (error: any) {
      console.error(
        "Error confirm QRIS:",
        error
      );

      setErrorMessage(
        error?.message ||
          "Terjadi kesalahan saat konfirmasi pembayaran."
      );
    } finally {
      setLoading(false);
    }
  };

  /* =======================================================
     UI
  ======================================================= */

  return (
    <OnboardingLayout step={7} totalSteps={7} setupTypeAwareProgress>
      <TenantSetupStepper currentStep={4} tenantOnly />
      <>
      <OnboardingCard>

        {/* =================================================
            HEADER
        ================================================= */}

        <OnboardingHeader
          eyebrow="LANGKAH 06 · QRIS"
          title="Pembayaran QRIS"
          subtitle="Scan QR berikut menggunakan e-wallet atau mobile banking yang mendukung QRIS."
          align="center"
        />

        <div className="flex-1 space-y-6">

          {/* =================================================
              TOTAL
          ================================================= */}

          <div
            className="
              mx-auto
              max-w-sm
              rounded-3xl
              border
              border-[var(--brand-primary)]
              bg-[var(--brand-primary-soft)]
              px-5
              py-5
              text-center
            "
          >
            <p
              className="
                text-xs
                font-medium
                text-[var(--text-soft)]
              "
            >
              Total Pembayaran
            </p>

            <p
              className="
                mt-1
                text-2xl
                font-extrabold
                tracking-tight
                text-[var(--fg)]
              "
            >
              Rp {total.toLocaleString("id-ID")}
            </p>

            <p
              className="
                mt-1
                text-[11px]
                text-[var(--text-muted)]
              "
            >
              Aktivasi layanan tahunan
            </p>
          </div>

          {/* =================================================
              QRIS CARD
          ================================================= */}

          <div className="flex justify-center">

            <div
              className="
                rounded-[28px]
                border
                border-[var(--border-soft)]
                bg-[var(--surface)]
                p-5
                shadow-[0_20px_60px_rgba(0,0,0,0.08)]
              "
            >
              <div
                className="
                  flex
                  h-64
                  w-64
                  items-center
                  justify-center
                  rounded-2xl
                  bg-white
                  p-4
                "
              >
                {qrisImage ? (
                  <img
                    src={qrisImage}
                    alt="QRIS Code"
                    className="
                      h-full
                      w-full
                      object-contain
                    "
                  />
                ) : (
                  <div
                    className="
                      flex
                      flex-col
                      items-center
                      justify-center
                      gap-3
                      text-center
                    "
                  >
                    {loadingQR ? (
                      <>
                        <RefreshCw
                          size={26}
                          className="
                            animate-spin
                            text-[var(--primary)]
                          "
                        />

                        <p
                          className="
                            text-xs
                            text-[var(--text-muted)]
                          "
                        >
                          Membuat QRIS...
                        </p>
                      </>
                    ) : (
                      <>
                        <QrCode
                          size={32}
                          className="
                            text-[var(--text-muted)]
                          "
                        />

                        <p
                          className="
                            text-xs
                            text-[var(--text-muted)]
                          "
                        >
                          QRIS tidak tersedia
                        </p>
                      </>
                    )}
                  </div>
                )}
              </div>

              <div
                className="
                  mt-4
                  flex
                  items-center
                  justify-center
                  gap-2
                  text-[10px]
                  text-slate-500
                "
              >
                <QrCode size={13} />
                QRIS
              </div>
            </div>

          </div>

          {/* =================================================
              ERROR
          ================================================= */}

          {errorMessage && (
            <div
              className="
                mx-auto
                max-w-sm
                rounded-2xl
                border
                border-red-500/20
                bg-red-500/5
                px-4
                py-3
                text-center
                text-xs
                leading-5
                text-red-500
              "
            >
              {errorMessage}
            </div>
          )}

          {/* =================================================
              PAYMENT STATUS
          ================================================= */}

          <div
            className="
              mx-auto
              max-w-sm
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              px-4
              py-3
            "
          >
            <div
              className="
                flex
                items-center
                justify-center
                gap-2
              "
            >
              {checkingStatus ? (
                <RefreshCw
                  size={14}
                  className="
                    animate-spin
                    text-[var(--primary)]
                  "
                />
              ) : (
                <Clock3
                  size={14}
                  className="
                    text-[var(--primary)]
                  "
                />
              )}

              <p
                className="
                  text-xs
                  font-medium
                  text-[var(--text-soft)]
                "
              >
                Menunggu pembayaran
              </p>
            </div>

            <p
              className="
                mt-1
                text-center
                text-[10px]
                leading-5
                text-[var(--text-muted)]
              "
            >
              Sistem akan memeriksa status
              pembayaran secara otomatis.
            </p>
          </div>

          {/* =================================================
              SECURITY
          ================================================= */}

          <div
            className="
              flex
              items-start
              gap-3
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              px-4
              py-3
            "
          >
            <ShieldCheck
              size={16}
              className="
                mt-0.5
                shrink-0
                text-[var(--primary)]
              "
            />

            <p
              className="
                text-[11px]
                leading-5
                text-[var(--text-muted)]
              "
            >
              Setelah pembayaran berhasil
              diverifikasi, Anda akan diarahkan
              ke proses persetujuan aktivasi.
            </p>
          </div>

        </div>

      </OnboardingCard>
      <StickyActionCard
        className="mt-4"
        showInfo={false}
        actionsClassName="w-full"
        actions={(
          <div className="grid w-full grid-cols-2 gap-2">
            <ActionButton variant="outline" icon={ArrowLeft} fullWidth onClick={() => router.push("/setup-awal/payment/method")}>Kembali</ActionButton>
            <ActionButton variant="secondary" icon={RefreshCw} fullWidth loading={loadingQR} onClick={loadQRIS}>Refresh QRIS</ActionButton>
            <ActionButton className="col-span-2" icon={CheckCircle2} fullWidth loading={loading} onClick={handlePaid}>Saya Sudah Bayar</ActionButton>
          </div>
        )}
      />
      </>
    </OnboardingLayout>
  );
}
