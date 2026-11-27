// ========================================================
// apps/web/app/(auth)/setup-awal/payment/va/page.tsx
// ========================================================

"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useState,
} from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Clipboard,
  Clock3,
  Landmark,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import {
  useRouter,
  useSearchParams,
} from "next/navigation";

import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";

import OnboardingLayout from "@/components/setup-awal/OnboardingLayout";
import OnboardingCard from "@/components/setup-awal/OnboardingCard";
import OnboardingHeader from "@/components/setup-awal/OnboardingHeader";
import { getSetupPaymentSuccessPath, setupPaymentApiUrl as API_URL } from "../services/payment.service";
import TenantSetupStepper from "@/components/setup-awal/TenantSetupStepper";

/* =========================================================
   INNER PAGE
========================================================= */

function PaymentVAInner() {
  const router = useRouter();
  const searchParams = useSearchParams();

  /* =======================================================
     PARAMETER
  ======================================================= */

  const bank = (
    searchParams.get("bank") || "bni"
  ).toLowerCase();
  const accountId = searchParams.get("accountId") || "";

  const totalFromQuery = Number(
    searchParams.get("total") || 0
  );

  /* =======================================================
     STATE
  ======================================================= */

  const [va, setVA] = useState("");
  const [selectedAccountName, setSelectedAccountName] = useState("");
  const [selectedBankLogo, setSelectedBankLogo] = useState("");
  const [invoiceId, setInvoiceId] = useState("");
  const [amount, setAmount] = useState(totalFromQuery);
  const [loading, setLoading] = useState(false);
  const [loadingVA, setLoadingVA] = useState(true);
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  /* =======================================================
     GET VA
  ======================================================= */

  const getVA = useCallback(async () => {
    try {
      setLoadingVA(true);
      setErrorMessage(null);

      const res = await fetch(
        `${API_URL}/system/billing/va?bank=${encodeURIComponent(bank)}&accountId=${encodeURIComponent(accountId)}`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      if (res.status === 401) {
        router.replace("/login");
        return;
      }

      const data =
        await res.json().catch(
          () => null
        );

      if (!res.ok) {
        throw new Error(
          data?.message ||
            "Gagal mengambil Virtual Account."
        );
      }

      if (!data?.account_id || (accountId && String(data.account_id) !== accountId)) {
        throw new Error("Rekening tujuan VA tidak cocok dengan rekening yang dipilih. Kembali dan pilih rekening lagi.");
      }

      setVA(
        data?.vaNumber || "-"
      );
      setSelectedAccountName(
        [data?.bank_name, data?.account_name].filter(Boolean).join(" · ") || bank.toUpperCase(),
      );
      const logoPath = String(data?.bank_logo ?? data?.bankLogo ?? "").trim();
      setSelectedBankLogo(
        logoPath
          ? /^https?:\/\//i.test(logoPath)
            ? logoPath
            : `${API_URL.replace(/\/api\/?$/, "")}${logoPath.startsWith("/") ? "" : "/"}${logoPath}`
          : "",
      );
      setInvoiceId(String(data?.invoice_id || ""));

      if (totalFromQuery <= 0) {
        setAmount(
          Number(data?.total || 0)
        );
      }
    } catch (error: any) {
      console.error(
        "Error Fetch VA:",
        error
      );

      setErrorMessage(
        error?.message ||
          "Gagal mengambil nomor Virtual Account."
      );
    } finally {
      setLoadingVA(false);
    }
  }, [
    router,
    totalFromQuery,
    bank,
    accountId,
  ]);

  /* =======================================================
     INITIAL LOAD
  ======================================================= */

  useEffect(() => {
    getVA();
  }, [getVA]);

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
          `${API_URL}/system/billing/va/status${invoiceId ? `?invoiceId=${encodeURIComponent(invoiceId)}` : ""}`,
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          }
        );

        if (res.status === 401) {
          return;
        }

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
          "Error checking VA status:",
          error
        );
      } finally {
        setCheckingStatus(false);
      }
    },
    [
      checkingStatus,
      invoiceId,
      router,
    ]
  );

  /* =======================================================
     AUTO POLLING
  ======================================================= */

  useEffect(() => {
    const interval =
      setInterval(() => {
        checkStatus();
      }, 5000);

    return () =>
      clearInterval(interval);
  }, [checkStatus]);

  /* =======================================================
     COPY VA
  ======================================================= */

  const copyVA = async () => {
    if (!va || va === "-") {
      return;
    }

    try {
      await navigator.clipboard.writeText(
        va
      );

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 1500);
    } catch (error) {
      console.error(
        "Failed copy VA:",
        error
      );
    }
  };

  /* =======================================================
     MANUAL CONFIRMATION
  ======================================================= */

  const handlePaid = async () => {
    try {
      setLoading(true);
      setErrorMessage(null);

      const res = await fetch(
        `${API_URL}/system/billing/va/confirm`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ bankCode: bank, accountId, invoiceId }),
        }
      );

      const data =
        await res.json().catch(
          () => null
        );

      if (!res.ok) {
        throw new Error(
          data?.message ||
            "Gagal konfirmasi pembayaran."
        );
      }

      router.replace(getSetupPaymentSuccessPath());
    } catch (error: any) {
      console.error(
        "Error confirm payment:",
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
          eyebrow="LANGKAH 06 · VIRTUAL ACCOUNT"
          title="Pembayaran Virtual Account"
          subtitle={`Transfer ke ${selectedAccountName || bank.toUpperCase()} untuk menyelesaikan aktivasi dashboard.`}
          align="center"
        />

        <div className="flex-1 space-y-6">

          {/* =================================================
              BANK INFO
          ================================================= */}

          <div
            className="
              flex
              items-center
              gap-4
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
                h-14
                w-14
                shrink-0
                items-center
                justify-center
                rounded-xl
                border
                border-[var(--border-soft)]
                bg-white
              "
            >
              {selectedBankLogo ? (
                <img
                  src={selectedBankLogo}
                  alt={selectedAccountName || "Logo bank"}
                  onError={() => setSelectedBankLogo("")}
                  className="h-10 w-10 object-contain"
                />
              ) : (
                <Landmark size={24} className="text-[var(--primary)]" />
              )}
            </div>

            <div>
              <p
                className="
                  text-[10px]
                  font-bold
                  uppercase
                  tracking-[0.16em]
                  text-[var(--primary)]
                "
              >
                Virtual Account
              </p>

              <p
                className="
                  mt-1
                  text-lg
                  font-semibold
                  text-[var(--fg)]
                "
              >
                {selectedAccountName || bank.toUpperCase()}
              </p>
            </div>
          </div>

          {/* =================================================
              ERROR
          ================================================= */}

          {errorMessage && (
            <div
              className="
                rounded-2xl
                border
                border-red-500/20
                bg-red-500/5
                px-4
                py-3
                text-xs
                leading-5
                text-red-500
              "
            >
              {errorMessage}
            </div>
          )}

          {/* =================================================
              VA BOX
          ================================================= */}

          <div
            className="
              rounded-3xl
              border
              border-[var(--brand-primary)]
              bg-[var(--brand-primary-soft)]
              p-5
            "
          >
            <div
              className="
                flex
                items-center
                justify-between
                gap-4
              "
            >
              <div>
                <p
                  className="
                    text-xs
                    font-medium
                    text-[var(--text-soft)]
                  "
                >
                  Nomor Virtual Account
                </p>

                <div
                  className="
                    mt-2
                    font-mono
                    text-xl
                    font-bold
                    tracking-[0.12em]
                    text-[var(--fg)]
                    sm:text-2xl
                  "
                >
                  {loadingVA
                    ? "Memuat..."
                    : va || "-"}
                </div>
              </div>

              <button
                type="button"
                disabled={
                  loadingVA ||
                  !va ||
                  va === "-"
                }
                onClick={copyVA}
                className="
                  inline-flex
                  shrink-0
                  items-center
                  gap-2
                  rounded-xl
                  bg-[var(--primary)]
                  px-4
                  py-2.5
                  text-xs
                  font-semibold
                  text-white
                  transition
                  hover:opacity-90
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                "
              >
                {copied ? (
                  <>
                    <CheckCircle2
                      size={14}
                    />
                    Disalin
                  </>
                ) : (
                  <>
                    <Clipboard
                      size={14}
                    />
                    Salin
                  </>
                )}
              </button>
            </div>

            {/* AMOUNT */}

            <div
              className="
                mt-5
                border-t
                border-[var(--border-soft)]
                pt-5
              "
            >
              <p
                className="
                  text-xs
                  text-[var(--text-soft)]
                "
              >
                Jumlah Pembayaran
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
                Rp {amount.toLocaleString("id-ID")}
              </p>

              <p
                className="
                  mt-1
                  text-[10px]
                  text-[var(--text-muted)]
                "
              >
                Aktivasi layanan tahunan
              </p>
            </div>
          </div>

          {/* =================================================
              INSTRUCTIONS
          ================================================= */}

          <div
            className="
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface)]
              p-5
            "
          >
            <p
              className="
                font-semibold
                text-[var(--fg)]
              "
            >
              Petunjuk Pembayaran
            </p>

            <ol
              className="
                mt-4
                space-y-3
                text-xs
                leading-5
                text-[var(--text-soft)]
              "
            >
              <li className="flex gap-3">
                <span
                  className="
                    flex
                    h-5
                    w-5
                    shrink-0
                    items-center
                    justify-center
                    rounded-full
                    bg-[var(--brand-primary-soft)]
                    text-[10px]
                    font-bold
                    text-[var(--primary)]
                  "
                >
                  1
                </span>

                <span>
                  Masuk ke m-banking atau ATM
                  bank terkait.
                </span>
              </li>

              <li className="flex gap-3">
                <span
                  className="
                    flex
                    h-5
                    w-5
                    shrink-0
                    items-center
                    justify-center
                    rounded-full
                    bg-[var(--brand-primary-soft)]
                    text-[10px]
                    font-bold
                    text-[var(--primary)]
                  "
                >
                  2
                </span>

                <span>
                  Pilih menu Virtual Account.
                </span>
              </li>

              <li className="flex gap-3">
                <span
                  className="
                    flex
                    h-5
                    w-5
                    shrink-0
                    items-center
                    justify-center
                    rounded-full
                    bg-[var(--brand-primary-soft)]
                    text-[10px]
                    font-bold
                    text-[var(--primary)]
                  "
                >
                  3
                </span>

                <span>
                  Masukkan nomor VA di atas.
                </span>
              </li>

              <li className="flex gap-3">
                <span
                  className="
                    flex
                    h-5
                    w-5
                    shrink-0
                    items-center
                    justify-center
                    rounded-full
                    bg-[var(--brand-primary-soft)]
                    text-[10px]
                    font-bold
                    text-[var(--primary)]
                  "
                >
                  4
                </span>

                <span>
                  Pastikan nominal pembayaran
                  sesuai.
                </span>
              </li>

              <li className="flex gap-3">
                <span
                  className="
                    flex
                    h-5
                    w-5
                    shrink-0
                    items-center
                    justify-center
                    rounded-full
                    bg-[var(--brand-primary-soft)]
                    text-[10px]
                    font-bold
                    text-[var(--primary)]
                  "
                >
                  5
                </span>

                <span>
                  Selesaikan pembayaran dan
                  tunggu verifikasi.
                </span>
              </li>
            </ol>
          </div>

          {/* =================================================
              STATUS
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
            {checkingStatus ? (
              <RefreshCw
                size={16}
                className="
                  mt-0.5
                  shrink-0
                  animate-spin
                  text-[var(--primary)]
                "
              />
            ) : (
              <Clock3
                size={16}
                className="
                  mt-0.5
                  shrink-0
                  text-[var(--primary)]
                "
              />
            )}

            <div>
              <p
                className="
                  text-xs
                  font-semibold
                  text-[var(--fg)]
                "
              >
                Menunggu pembayaran
              </p>

              <p
                className="
                  mt-0.5
                  text-[10px]
                  leading-5
                  text-[var(--text-muted)]
                "
              >
                Sistem memeriksa status pembayaran
                secara otomatis setiap beberapa detik.
              </p>
            </div>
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
                text-[10px]
                leading-5
                text-[var(--text-muted)]
              "
            >
              Setelah pembayaran berhasil
              diverifikasi, akun akan dilanjutkan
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
            <ActionButton variant="outline" icon={ArrowLeft} fullWidth onClick={() => router.back()}>Kembali</ActionButton>
            <ActionButton variant="secondary" icon={RefreshCw} fullWidth loading={loadingVA} onClick={getVA}>Refresh Virtual Account</ActionButton>
            <ActionButton className="col-span-2" icon={CheckCircle2} fullWidth loading={loading} onClick={handlePaid}>Saya Sudah Bayar</ActionButton>
          </div>
        )}
      />
      </>
    </OnboardingLayout>
  );
}

/* =========================================================
   SUSPENSE WRAPPER
========================================================= */

function LoadingPaymentVA() {
  return (
    <OnboardingLayout step={7} totalSteps={7} setupTypeAwareProgress>
      <TenantSetupStepper currentStep={4} tenantOnly />
      <OnboardingCard>

        <OnboardingHeader
          eyebrow="LANGKAH 06 · VIRTUAL ACCOUNT"
          title="Memuat Pembayaran"
          subtitle="Menyiapkan informasi Virtual Account Anda."
          align="center"
        />

        <div
          className="
            flex
            flex-1
            items-center
            justify-center
          "
        >
          <RefreshCw
            size={28}
            className="
              animate-spin
              text-[var(--primary)]
            "
          />
        </div>

      </OnboardingCard>
    </OnboardingLayout>
  );
}

/* =========================================================
   PAGE
========================================================= */

export default function PaymentVA() {
  return (
    <Suspense
      fallback={<LoadingPaymentVA />}
    >
      <PaymentVAInner />
    </Suspense>
  );
}
