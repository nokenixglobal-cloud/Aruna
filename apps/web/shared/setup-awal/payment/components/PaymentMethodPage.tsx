//=============================================================
// apps/web/app/(auth)/setup-awal/payment/method/page.tsx
//=============================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  CreditCard,
  Landmark,
  Loader2,
} from "lucide-react";

import IconAction from "@/components/ui/buttons/IconAction";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import OnboardingLayout from "@/components/setup-awal/OnboardingLayout";
import OnboardingCard from "@/components/setup-awal/OnboardingCard";
import OnboardingHeader from "@/components/setup-awal/OnboardingHeader";
import { setupPaymentApiUrl as API_URL } from "../services/payment.service";
import TenantSetupStepper from "@/components/setup-awal/TenantSetupStepper";
import { resolveSetupType } from "../services/payment.service";

/* =========================================================
   API
========================================================= */

/* =========================================================
   TYPES
========================================================= */

type BankAccount = {
  id: string;
  accountCode: string;
  accountName: string;
  accountHolderName?: string;
  bankName?: string;
  bankLogo?: string | null;
  isActive: boolean;
  accountType: string;
};
type PaymentMethod = string | null;
type PaymentMethodOption = {
  id: string;
  name: string;
  type: string;
  description?: string | null;
  isActive: boolean;
  isPublic: boolean;
};

/* =========================================================
   UTIL
========================================================= */

const rupiah = (
  value: number,
) =>
  `Rp ${value.toLocaleString(
    "id-ID",
  )}`;

/* =========================================================
   PAGE
========================================================= */

export default function PaymentMethodPage() {
  const router =
    useRouter();
  const searchParams = useSearchParams();
  const requestedMode = searchParams.get("mode");
  const explicitSetupType = requestedMode === "company" || requestedMode === "tenant"
    ? requestedMode
    : null;

  /* =======================================================
     STATE
  ======================================================= */

  const [
    setupType,
    setSetupType,
  ] = useState<
    string | null
  >(null);

  const [
    banks,
    setBanks,
  ] = useState<
    BankAccount[]
  >([]);

  const [
    loadingBanks,
    setLoadingBanks,
  ] = useState(true);

  const [
    paymentMethods,
    setPaymentMethods,
  ] = useState<
    PaymentMethodOption[]
  >([]);

  const [
    loadingPaymentMethods,
    setLoadingPaymentMethods,
  ] = useState(true);

  const [
    paymentMethod,
    setPaymentMethod,
  ] = useState<
    PaymentMethod
  >(null);

  const [
    selectedBank,
    setSelectedBank,
  ] = useState<
    string | null
  >(null);

  const [
    total,
    setTotal,
  ] = useState(0);

  const [pricingBreakdown, setPricingBreakdown] = useState({ subtotal: 0, taxAmount: 0 });

  const [
    billingPeriod,
    setBillingPeriod,
  ] = useState<
    "monthly" | "yearly"
  >("monthly");

  const [
    submitting,
    setSubmitting,
  ] = useState(false);

  /* =======================================================
     LOAD SETUP DATA
  ======================================================= */

  useEffect(() => {
    const loadSetupData =
      async () => {
        try {
          const data =
            JSON.parse(
              localStorage.getItem(
                "onboarding_setup",
              ) || "{}",
            );

          if (explicitSetupType) {
            data.setup_type = explicitSetupType;
            if (explicitSetupType === "company") delete data.tenant_application;
            localStorage.setItem("onboarding_setup", JSON.stringify(data));
          }

          setSetupType(resolveSetupType(data) || null);

          const savedBillingPeriod = data?.subscription_billing_period || data?.step4_pricing?.billing_period || data?.step2_billing_period;
          if (savedBillingPeriod === "monthly" || savedBillingPeriod === "yearly") {
            setBillingPeriod(
              savedBillingPeriod,
            );
          }

          /* ================================================
             PRIORITAS 1
             Total dari Step 4
          ================================================= */

          if (
            data?.step4_pricing
              ?.total !==
            undefined
          ) {
            setPricingBreakdown({
              subtotal: Number(data.step4_pricing.subtotal ?? 0),
              taxAmount: Number(data.step4_pricing.tax_amount ?? 0),
            });
            setTotal(
              Number(
                data.step4_pricing
                  .total,
              ),
            );

            return;
          }

          setTotal(0);
        } catch {
          setTotal(0);
        }
      };

    void loadSetupData();
  }, [explicitSetupType]);

  // Company payment is gated by the pre-payment verification review.
  // Tenant onboarding keeps its existing post-payment review flow.
  useEffect(() => {
    let active = true;
    const enforceCompanyReview = async () => {
      try {
        const setup = JSON.parse(localStorage.getItem("onboarding_setup") || "{}");
        let resolvedType = explicitSetupType || resolveSetupType(setup);
        if (resolvedType === "organizer" || explicitSetupType === "tenant") return;

        // If local storage still carries a Tenant mode from a previous flow,
        // the approved Company review is the authoritative checkout context.
        const response = await fetch(`${API_URL}/system/setup-awal/review-status`, { credentials: "include", cache: "no-store" });
        const verification = await response.json().catch(() => null);
        if (!active) return;
        if (verification?.review_status === "onboarding_waiting") {
          router.replace("/setup-awal/waiting-approval");
          return;
        }
        if (resolvedType === "tenant") {
          if (verification?.review_status !== "verification_approved") return;
          resolvedType = "company";
          setup.setup_type = "company";
          delete setup.tenant_application;
          localStorage.setItem("onboarding_setup", JSON.stringify(setup));
          setSetupType("company");
        }
        if (!response.ok || verification?.review_status !== "verification_approved") {
          router.replace(verification?.review_status === "verification_pending"
            ? "/setup-awal/verification-menunggu"
            : "/setup-awal/dokumen-pemilik?mode=company&next=%2Fsetup-awal%2Fverification-menunggu");
        }
      } catch {
        if (active) router.replace("/setup-awal/dokumen-pemilik?mode=company&next=%2Fsetup-awal%2Fverification-menunggu");
      }
    };
    void enforceCompanyReview();
    return () => { active = false; };
  }, [explicitSetupType, router]);


/* =======================================================
   LOAD PUBLIC BANK / CASH ACCOUNT
======================================================= */

/* =======================================================
   LOAD SYSTEM BANK ACCOUNTS
======================================================= */

useEffect(() => {
  const loadBanks = async () => {
    setLoadingBanks(true);

    try {
      const endpoint =
        `${API_URL}/company/accounting/public/cash-accounts`;

      const res = await fetch(
        endpoint,
        {
          method: "GET",
          cache: "no-store",
        },
      );

      if (!res.ok) {
        const errorText =
          await res.text();

        throw new Error(
          errorText ||
          `HTTP ${res.status}`,
        );
      }

      const data =
        await res.json();

      const list =
        Array.isArray(data)
          ? data
          : data?.data ?? [];

      const normalizedBanks: BankAccount[] =
        list.map(
          (item: any) => ({
            id:
              String(
                item.id,
              ),

            accountCode:
              item.account_code ??
              item.accountCode ??
              "",

            accountName:
              item.account_name ??
              item.accountName ??
              "",
            accountHolderName:
              item.account_holder_name ??
              item.accountHolderName ??
              undefined,

            bankName:
              item.bank_name ??
              item.bankName ??
              undefined,

            bankLogo:
              item.bank_logo ??
              item.bankLogo ??
              null,

            isActive:
              Boolean(
                item.is_active ??
                item.isActive ??
                false,
              ),

            accountType:
              item.account_type ??
              item.accountType ??
              "",
          }),
        );

      /*
       * Backend sudah memfilter:
       * - system.system_company aktif
       * - account_type = BANK
       * - is_active = true
       *
       * Jadi frontend TIDAK lagi memfilter
       * berdasarkan is_public.
       */
      setBanks(
        normalizedBanks,
      );

    } catch (error) {
      console.error(
        "[ONBOARDING] Failed loading system bank accounts:",
        error,
      );

      setBanks([]);

    } finally {
      setLoadingBanks(
        false,
      );
    }
  };

  void loadBanks();
}, []);

  /* =======================================================
     LOAD PUBLIC PAYMENT METHODS
  ======================================================= */

  useEffect(() => {
    const loadPaymentMethods =
      async () => {
        try {
          setLoadingPaymentMethods(
            true,
          );

          const res =
            await fetch(
              `${API_URL}/company/accounting/public/payment-methods`,
              {
                cache:
                  "no-store",
              },
            );

          if (!res.ok) {
            throw new Error(
              await res.text(),
            );
          }

          const data =
            await res.json();

          const list =
            Array.isArray(data)
              ? data
              : data?.data ?? [];

          /* ================================================
             NORMALIZE
          ================================================= */

          const publicMethods =
            list
              .map(
                (item: any) => ({
                  id: String(item.id),
                  name: item.name ?? "",
                  type: item.type ?? "",
                  description: item.description ?? null,
                  isActive:
                    item.is_active ??
                    item.isActive ??
                    true,

                  isPublic:
                    item.is_public ??
                    item.isPublic ??
                    false,
                }),
              )
              .filter(
                (
                  item: PaymentMethodOption,
                ) =>
                  item.isActive ===
                    true &&
                  item.isPublic ===
                    true,
              );

          setPaymentMethods(
            publicMethods,
          );
        } catch {
          setPaymentMethods([]);
        } finally {
          setLoadingPaymentMethods(
            false,
          );
        }
      };

    void loadPaymentMethods();
  }, []);

  /* =======================================================
     SELECT PAYMENT METHOD
  ======================================================= */

  const selectPaymentMethod =
    (
      type: string,
    ) => {
      setPaymentMethod(
        type,
      );

      if (
        type !==
        "BANK_TRANSFER"
      ) {
        setSelectedBank(
          null,
        );
      }
    };

  /* =======================================================
     SELECT BANK
  ======================================================= */

  const selectBank =
    (
      accountCode: string,
    ) => {
      setPaymentMethod(
        "BANK_TRANSFER",
      );

      setSelectedBank(
        accountCode,
      );
    };

  /* =======================================================
     SUBMIT SETUP
  ======================================================= */

  const submitSetupAwal =
    async (): Promise<{ total: number; subtotal: number; taxAmount: number } | undefined> => {
      const data =
        JSON.parse(
          localStorage.getItem(
            "onboarding_setup",
          ) || "{}",
        );
      let resolvedType = explicitSetupType || resolveSetupType(data);
      if (resolvedType === "tenant" && explicitSetupType !== "tenant") {
        const reviewResponse = await fetch(`${API_URL}/system/setup-awal/review-status`, {
          credentials: "include",
          cache: "no-store",
        });
        const review = await reviewResponse.json().catch(() => null);
        if (review?.review_status === "verification_approved") {
          resolvedType = "company";
          data.setup_type = "company";
          delete data.tenant_application;
          localStorage.setItem("onboarding_setup", JSON.stringify(data));
          setSetupType("company");
        } else if (review?.review_status === "onboarding_waiting") {
          router.replace("/setup-awal/waiting-approval");
          return;
        }
      }

      /* =====================================================
         COMPANY FLOW
      ===================================================== */

      if (resolvedType === "tenant") {
        if (!data.tenant_application || !data.step4_pricing) {
          throw new Error("Data toko dan harga berlangganan belum lengkap.");
        }
        const res = await fetch(`${API_URL}/tenant/onboarding/prepare-payment`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data.tenant_application),
        });
        const responseBody = await res.json().catch(() => null);
        if (!res.ok) throw new Error(responseBody?.message || "Pengajuan toko belum dapat disiapkan untuk pembayaran.");
        return {
          total: Number(responseBody?.amount ?? data.step4_pricing.total ?? total),
          subtotal: Number(responseBody?.subtotal ?? data.step4_pricing.subtotal ?? 0),
          taxAmount: Number(responseBody?.tax_amount ?? data.step4_pricing.tax_amount ?? 0),
        };
      }

      if (resolvedType !== "organizer") {
        if (
          !data.step1_company ||
          !data.step3_units ||
          !data.step4_pricing
        ) {
          throw new Error(
            "Data setup awal belum lengkap.",
          );
        }

        const formData =
          new FormData();

        formData.append(
          "company",
          JSON.stringify({
            nama_perusahaan:
              data.step1_company
                .companyName ||
              data.step1_company
                .nama_perusahaan ||
              "",

            bentuk_usaha:
              data.step1_company
                .companyType ||
              data.step1_company
                .bentuk_usaha ||
              "",

            alamat:
              data.step1_company
                .address ||
              data.step1_company
                .alamat ||
              "",

            provinsi_id:
              data.step1_company.provinsi_id ||
              data.step1_company.provinceId ||
              "",

            provinsi_name:
              data.step1_company.provinsi_name ||
              data.step1_company.provinceName ||
              "",

            kabupaten_id:
              data.step1_company.kabupaten_id ||
              data.step1_company.regencyId ||
              "",

            kabupaten_name:
              data.step1_company.kabupaten_name ||
              data.step1_company.regencyName ||
              "",

            latitude:
              data.step1_company.latitude ?? null,

            longitude:
              data.step1_company.longitude ?? null,

            npwp:
              data.step1_company
                .npwp ||
              "",

            nib:
              data.step1_company
                .nib ||
              "",
          }),
        );

        formData.append(
          "unit_usaha",
          JSON.stringify(
            data.step3_units,
          ),
        );

        formData.append(
          "pricing",
          JSON.stringify(
            data.step4_pricing,
          ),
        );

        formData.append(
          "payment_meta",
          JSON.stringify({
            method:
              paymentMethod,

            bank:
              selectedBank,
          }),
        );

        const res =
          await fetch(
            `${API_URL}/system/setup-awal/submit`,
            {
              method:
                "POST",

              credentials:
                "include",

              body:
                formData,
            },
          );

        if (!res.ok) {
          const error =
            await res
              .json()
              .catch(
                () => null,
              );

          throw new Error(
            error?.message ||
              "Gagal menyimpan setup perusahaan.",
          );
        }

        return;
      }

      /* =====================================================
         ORGANIZER FLOW
      ===================================================== */

      const res =
        await fetch(
          `${API_URL}/system/setup-awal/submit-organizer`,
          {
            method:
              "POST",

            credentials:
              "include",

            headers: {
              "Content-Type":
                "application/json",
            },

            body:
              JSON.stringify({
                payment_meta: {
                  method:
                    paymentMethod,

                  bank:
                    selectedBank,
                },
              }),
          },
        );

      if (!res.ok) {
        const error =
          await res
            .json()
            .catch(
              () => null,
            );

        throw new Error(
          error?.message ||
            "Gagal menyimpan setup organizer.",
        );
      }
    };

  /* =======================================================
     SUBMIT PAYMENT
  ======================================================= */

  const submitPayment =
    async () => {
      if (
        !paymentMethod
      ) {
        return;
      }

      if (
        paymentMethod ===
          "BANK_TRANSFER" &&
        !selectedBank
      ) {
        return;
      }

      try {
        setSubmitting(
          true,
        );

        const preparedPayment = await submitSetupAwal();
        const paymentTotal = preparedPayment?.total ?? total;
        if (preparedPayment) {
          setTotal(paymentTotal);
          setPricingBreakdown({ subtotal: preparedPayment.subtotal, taxAmount: preparedPayment.taxAmount });
          const current = JSON.parse(localStorage.getItem("onboarding_setup") || "{}");
          localStorage.setItem("onboarding_setup", JSON.stringify({
            ...current,
            step4_pricing: {
              ...current.step4_pricing,
              subtotal: preparedPayment.subtotal,
              tax_amount: preparedPayment.taxAmount,
              total: paymentTotal,
            },
          }));
        }

        /* ================================================
           QRIS
        ================================================= */

        if (
          paymentMethod ===
          "QRIS"
        ) {
          router.push(
            `/setup-awal/payment/qris?total=${paymentTotal}`,
          );

          return;
        }

        /* ================================================
           VIRTUAL ACCOUNT
        ================================================= */

        if (
          paymentMethod ===
            "BANK_TRANSFER" &&
          selectedBank
        ) {
          const selectedBankAccount = banks.find((account) => account.id === selectedBank);
          router.push(
            `/setup-awal/payment/va?bank=${encodeURIComponent(selectedBankAccount?.accountCode ?? "")}&accountId=${encodeURIComponent(selectedBankAccount?.id ?? "")}&total=${paymentTotal}`,
          );
        }
      } catch (
        error: any
      ) {
        alert(
          error?.message ||
            "Terjadi kesalahan saat memproses pembayaran.",
        );
      } finally {
        setSubmitting(
          false,
        );
      }
    };

  /* =======================================================
     VALIDATION
  ======================================================= */

  const canSubmit =
    !submitting &&
    paymentMethod !==
      null &&
    (
      paymentMethod !==
        "BANK_TRANSFER" ||
      Boolean(
        selectedBank,
      )
    );

  /* =======================================================
     UI
  ======================================================= */

  return (
    <OnboardingLayout
      step={7}
      totalSteps={7}
      setupTypeAwareProgress
    >
      <TenantSetupStepper currentStep={4} tenantOnly />
      <OnboardingCard>

        {/* =================================================
            BACK
        ================================================= */}

        {setupType !== "tenant" && (
          <div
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
                  "/setup-awal/payment",
                )
              }
            />
          </div>
        )}

        {/* =================================================
            HEADER
        ================================================= */}

        <OnboardingHeader
          eyebrow="LANGKAH 06 · PEMBAYARAN"
          title="Pilih Metode Pembayaran"
          subtitle={setupType === "tenant" ? "Pilih metode pembayaran untuk mengaktifkan langganan toko Anda." : "Pilih metode pembayaran yang paling nyaman untuk menyelesaikan aktivasi dashboard premium Anda."}
          align="center"
        />

        <div className="flex-1 space-y-6">

          {/* =================================================
              TOTAL
          ================================================= */}

          <div
            className="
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
                text-3xl
                font-extrabold
                tracking-tight
                text-[var(--fg)]
              "
            >
              {rupiah(
                total,
              )}
            </p>

            <div
              className="
                mt-2
                flex
                items-center
                justify-center
                gap-2
              "
            >
              <span
                className="
                  rounded-full
                  bg-[var(--brand-primary-soft)]
                  px-2.5
                  py-1
                  text-[10px]
                  font-bold
                  uppercase
                  tracking-wide
                  text-[var(--primary)]
                "
              >
                {billingPeriod ===
                "yearly"
                  ? "Tahunan"
                  : "Bulanan"}
              </span>

              <span
                className="
                  text-[11px]
                  text-[var(--text-muted)]
                "
              >
                Aktivasi layanan
              </span>
            </div>
            {pricingBreakdown.subtotal > 0 && (
              <div className="mx-auto mt-4 max-w-sm border-t border-[var(--brand-primary)]/20 pt-3 text-left text-xs">
                <div className="flex items-center justify-between gap-3 text-[var(--text-soft)]"><span>Subtotal langganan</span><span className="font-semibold tabular-nums text-[var(--fg)]">{rupiah(pricingBreakdown.subtotal)}</span></div>
                <div className="mt-1.5 flex items-center justify-between gap-3 text-[var(--text-soft)]"><span>PPN</span><span className="font-semibold tabular-nums text-[var(--fg)]">{pricingBreakdown.taxAmount > 0 ? rupiah(pricingBreakdown.taxAmount) : "—"}</span></div>
              </div>
            )}
          </div>

          {/* =================================================
              QRIS / PAYMENT METHODS
          ================================================= */}

          <section
            className="
              space-y-3
            "
          >
            <div>
              <p
                className="
                  text-sm
                  font-semibold
                  text-[var(--fg)]
                "
              >
                Pembayaran Cepat
              </p>

              <p
                className="
                  mt-1
                  text-xs
                  text-[var(--text-muted)]
                "
              >
                Metode pembayaran yang
                tersedia untuk onboarding.
              </p>
            </div>

            {loadingPaymentMethods && (
              <div
                className="
                  flex
                  items-center
                  gap-2
                  rounded-2xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  px-4
                  py-3
                  text-xs
                  text-[var(--text-muted)]
                "
              >
                <Loader2
                  size={15}
                  className="animate-spin"
                />

                Memuat metode pembayaran...
              </div>
            )}

            {!loadingPaymentMethods &&
              paymentMethods.length ===
                0 && (
                <div
                  className="
                    rounded-2xl
                    border
                    border-[var(--border-soft)]
                    bg-[var(--surface-soft)]
                    px-4
                    py-4
                    text-xs
                    text-[var(--text-muted)]
                  "
                >
                  Tidak ada metode pembayaran
                  yang tersedia saat ini.
                </div>
              )}

            {paymentMethods
              .filter(
                (
                  method,
                ) =>
                  method.type ===
                  "QRIS",
              )
              .map(
                (
                  method,
                ) => (
                  <button
                    key={
                      method.id
                    }
                    type="button"
                    onClick={() =>
                      selectPaymentMethod(
                        method.type,
                      )
                    }
                    className={`
                      flex
                      w-full
                      items-center
                      gap-4
                      rounded-3xl
                      border
                      p-4
                      text-left
                      transition-all
                      duration-200

                      ${
                        paymentMethod ===
                        method.type
                          ? `
                            border-[var(--primary)]
                            bg-[var(--brand-primary-soft)]
                            shadow-[0_0_0_1px_var(--primary)]
                          `
                          : `
                            border-[var(--border-soft)]
                            bg-[var(--surface)]
                            hover:border-[var(--primary)]
                            hover:bg-[var(--surface-soft)]
                          `
                      }
                    `}
                  >
                    <div
                      className="
                        flex
                        h-16
                        w-16
                        shrink-0
                        items-center
                        justify-center
                        rounded-2xl
                        border
                        border-[var(--border-soft)]
                        bg-white
                      "
                    >
                      <img
                        src="/sponsor/qris.png"
                        alt={
                          method.name
                        }
                        className="
                          h-12
                          w-12
                          object-contain
                        "
                      />
                    </div>

                    <div
                      className="
                        min-w-0
                        flex-1
                      "
                    >
                      <div
                        className="
                          flex
                          items-center
                          gap-2
                        "
                      >
                        <p
                          className="
                            text-base
                            font-bold
                            text-[var(--fg)]
                          "
                        >
                          {
                            method.name
                          }
                        </p>

                        <span
                          className="
                            rounded-full
                            bg-[var(--brand-primary-soft)]
                            px-2
                            py-0.5
                            text-[9px]
                            font-bold
                            text-[var(--primary)]
                          "
                        >
                          REKOMENDASI
                        </span>
                      </div>

                      <p
                        className="
                          mt-1
                          text-xs
                          leading-5
                          text-[var(--text-muted)]
                        "
                      >
                        {method.description ||
                          "Scan menggunakan e-wallet atau mobile banking yang mendukung QRIS."}
                      </p>
                    </div>

                    {paymentMethod ===
                      method.type && (
                      <CheckCircle2
                        size={20}
                        className="
                          shrink-0
                          text-[var(--primary)]
                        "
                      />
                    )}
                  </button>
                ),
              )}
          </section>

          {/* =================================================
              BANK
          ================================================= */}

          <section
            className="
              space-y-3
            "
          >
            <div>
              <p
                className="
                  text-sm
                  font-semibold
                  text-[var(--fg)]
                "
              >
                Transfer Bank
              </p>

              <p
                className="
                  mt-1
                  text-xs
                  text-[var(--text-muted)]
                "
              >
                Gunakan Virtual Account untuk
                pembayaran otomatis.
              </p>
            </div>

            {loadingBanks && (
              <div
                className="
                  flex
                  items-center
                  gap-2
                  rounded-2xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  px-4
                  py-3
                  text-xs
                  text-[var(--text-muted)]
                "
              >
                <Loader2
                  size={15}
                  className="animate-spin"
                />

                Memuat daftar bank...
              </div>
            )}

            {!loadingBanks &&
              banks.length ===
                0 && (
                <div
                  className="
                    rounded-2xl
                    border
                    border-[var(--border-soft)]
                    bg-[var(--surface-soft)]
                    px-4
                    py-4
                    text-xs
                    text-[var(--text-muted)]
                  "
                >
                  Tidak ada bank yang tersedia
                  saat ini.
                </div>
              )}

            <div
              className="
                space-y-3
              "
            >
              {banks.map(
                (
                  bank,
                ) => {
                  const active =
                    selectedBank ===
                    bank.id;

                  const logo =
                    bank.bankLogo
                      ? bank.bankLogo.startsWith(
                          "http",
                        )
                        ? bank.bankLogo
                        : `${API_URL.replace(
                            "/api",
                            "",
                          )}${bank.bankLogo}`
                      : null;

                  return (
                    <button
                      key={
                        bank.id
                      }
                      type="button"
                      onClick={() =>
                        selectBank(
                          bank.id,
                        )
                      }
                      className={`
                        flex
                        w-full
                        items-center
                        gap-4
                        rounded-3xl
                        border
                        p-4
                        text-left
                        transition-all
                        duration-200

                        ${
                          active
                            ? `
                              border-[var(--primary)]
                              bg-[var(--brand-primary-soft)]
                              shadow-[0_0_0_1px_var(--primary)]
                            `
                            : `
                              border-[var(--border-soft)]
                              bg-[var(--surface)]
                              hover:border-[var(--primary)]
                              hover:bg-[var(--surface-soft)]
                            `
                        }
                      `}
                    >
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
                          border-[var(--border-soft)]
                          bg-[var(--surface-soft)]
                        "
                      >
                        {logo ? (
                          <img
                            src={
                              logo
                            }
                            alt={
                              bank.bankName ||
                              bank.accountName
                            }
                            className="
                              h-8
                              w-8
                              object-contain
                            "
                          />
                        ) : (
                          <Landmark
                            size={
                              21
                            }
                            className="
                              text-[var(--text-muted)]
                            "
                          />
                        )}
                      </div>

                      <div
                        className="
                          min-w-0
                          flex-1
                        "
                      >
                        <p
                          className="
                            text-sm
                            font-semibold
                            text-[var(--fg)]
                          "
                        >
                          {bank.bankName ||
                            bank.accountName}

                          {bank.accountHolderName && (
                            <>
                              <span className="mx-2 text-[var(--text-muted)]">
                                |
                              </span>

                              <span className="font-medium">
                                {bank.accountHolderName}
                              </span>
                            </>
                          )}
                        </p>

                        <p
                          className="
                            mt-1
                            text-xs
                            text-[var(--text-muted)]
                          "
                        >
                          Virtual Account Otomatis
                        </p>
                      </div>

                      {active && (
                        <CheckCircle2
                          size={
                            20
                          }
                          className="
                            shrink-0
                            text-[var(--primary)]
                          "
                        />
                      )}
                    </button>
                  );
                },
              )}
            </div>
          </section>

          {/* =================================================
              SECURITY NOTE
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
            <Building2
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
            {setupType === "tenant"
              ? "Pembayaran diproses melalui rekening resmi Aruna untuk aktivasi toko."
              : "Pilihan rekening pembayaran menggunakan rekening milik System Company yang telah dikonfigurasi untuk proses onboarding."}
            </p>
          </div>
        </div>

        {/* =================================================
            ACTION
        ================================================= */}

        <StickyActionCard
          className="mt-7"
          icon={<CreditCard size={17} />}
          title={setupType === "tenant" ? "Lanjutkan pembayaran toko" : "Lanjutkan aktivasi dashboard"}
          description={setupType === "tenant"
            ? "Pilih metode pembayaran dan rekening jika diperlukan untuk meneruskan pengajuan toko."
            : "Pilih metode pembayaran dan rekening untuk meneruskan aktivasi dashboard premium."}
          actionsClassName="!justify-between sm:!justify-end"
          actions={(
            <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:items-center">
              <ActionButton
                type="button"
                variant="outline"
                fullWidth
                disabled={submitting}
                onClick={() => router.push("/setup-awal/payment")}
              >
                <ArrowLeft size={16} /> Kembali
              </ActionButton>
              <ActionButton
                type="button"
                fullWidth
                disabled={!canSubmit}
                loading={submitting}
                onClick={submitPayment}
              >
                {submitting
                  ? "Memproses..."
                  : setupType === "tenant"
                    ? "Lanjut"
                    : paymentMethod === "QRIS"
                      ? "Buat QRIS Pembayaran"
                      : paymentMethod === "BANK_TRANSFER"
                        ? "Buat Virtual Account"
                        : "Pilih Metode Pembayaran"}
                {!submitting && <ArrowRight size={15} />}
              </ActionButton>
            </div>
          )}
        />
      </OnboardingCard>
    </OnboardingLayout>
  );
}
