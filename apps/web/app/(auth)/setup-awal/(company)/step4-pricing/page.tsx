//======================================================
// apps/web/app/(auth)/setup-awal/(company)/step4-pricing/page.tsx
//======================================================

"use client";

import {
  useEffect,
  useState,
} from "react";

import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CircleDollarSign,
  ReceiptText,
  RefreshCw,
} from "lucide-react";

import {
  useRouter,
  useSearchParams,
} from "next/navigation";

import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import RadioGroup from "@/components/ui/forms/RadioGroup";

import OnboardingLayout from "@/components/setup-awal/OnboardingLayout";
import OnboardingCard from "@/components/setup-awal/OnboardingCard";
import OnboardingHeader from "@/components/setup-awal/OnboardingHeader";

import PricingSummary from "./components/pricing-summary";
import { getSetupSystemTaxes, type SetupSystemTax } from "./services/system-tax.service";

import {
  usePricing,
} from "./hooks/use-pricing";

import type {
  BillingPeriod,
  UnitForm,
} from "./types/pricing.types";

import type {
  SelectedAddonModule,
} from "./types/addon-module.types";


/* =====================================================
   LOCAL STORAGE KEY
===================================================== */

const STORAGE_KEY =
  "onboarding_setup";
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
const rupiah = (value: number) => `Rp ${Number(value || 0).toLocaleString("id-ID")}`;

type CompanyTypePriceRecord = {
  company_type_id: string;
  billing_cycle: string;
  price?: number | string | null;
  final_price?: number | string | null;
  is_active?: boolean;
};


/* =====================================================
   PAGE
===================================================== */

export default function Step4PricingPage() {

  const router =
    useRouter();

  const searchParams =
    useSearchParams();


  /* ===================================================
     ONBOARDING TYPE
  =================================================== */

  const onboardingType =
    searchParams.get(
      "type",
    );

  const isEO =
    onboardingType ===
    "organizer";


  /* ===================================================
     INITIAL DATA
  =================================================== */

  const [
    initialized,
    setInitialized,
  ] = useState(false);

  const [
    initialBidang,
    setInitialBidang,
  ] = useState<string[]>([]);

  const [
    initialPeriod,
    setInitialPeriod,
  ] = useState<
    BillingPeriod
  >("monthly");

  const [
    initialUnits,
    setInitialUnits,
  ] = useState<
    Record<
      string,
      UnitForm[]
    >
  >({});

  const [
    initialAddons,
    setInitialAddons,
  ] = useState<
    SelectedAddonModule[]
  >([]);

  const [companyTypePricingLoading, setCompanyTypePricingLoading] = useState(true);
  const [companyTypePricingError, setCompanyTypePricingError] = useState("");
  const [companyTypeName, setCompanyTypeName] = useState("");
  const [companyTypePrices, setCompanyTypePrices] = useState<CompanyTypePriceRecord[]>([]);
  const [systemTaxes, setSystemTaxes] = useState<SetupSystemTax[]>([]);
  const [systemTaxLoading, setSystemTaxLoading] = useState(!isEO);
  const [systemTaxError, setSystemTaxError] = useState("");


  /* ===================================================
     LOAD ONBOARDING DATA
  =================================================== */

  useEffect(() => {

    try {

      const saved =
        JSON.parse(
          localStorage.getItem(
            STORAGE_KEY,
          ) || "{}",
        );


      const bidang =
        saved.step2_bidang_usaha;


      const units =
        saved.step3_units;


      if (
        !Array.isArray(
          bidang,
        ) ||
        bidang.length === 0
      ) {

        router.replace(
          "/setup-awal/step3-unit-usaha",
        );

        return;

      }


      setInitialBidang(
        bidang,
      );


      const savedPeriod = saved.subscription_billing_period || saved.step4_pricing?.billing_period || saved.step2_billing_period;
      if (savedPeriod === "monthly" || savedPeriod === "yearly") setInitialPeriod(savedPeriod);


      if (
        units &&
        typeof units ===
          "object"
      ) {

        setInitialUnits(
          units,
        );

      }


      /*
       * Jika user sebelumnya sudah
       * pernah memilih addon, pulihkan.
       */

      if (
        Array.isArray(
          saved.step4_addons ?? saved.step4_pricing?.addons,
        )
      ) {

        const period = saved.subscription_billing_period || saved.step4_pricing?.billing_period || "monthly";
        const addonSelection = saved.step4_addons ?? saved.step4_pricing?.addons;

        setInitialAddons(
          addonSelection.map((addon: any) => typeof addon === "string"
            ? { module_id: addon, module_code: "", module_name: "", billing_period: period, price: 0 }
            : addon),
        );

      }


      setInitialized(
        true,
      );

    } catch (
      error
    ) {

      console.error(
        "LOAD ONBOARDING SETUP ERROR:",
        error,
      );

      router.replace(
        "/setup-awal/step3-unit-usaha",
      );

    }

  }, [
    router,
  ]);

  useEffect(() => {
    let cancelled = false;
    const loadCompanyTypePrice = async () => {
      if (isEO) {
        setCompanyTypePricingLoading(false);
        return;
      }
      try {
        const setup = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
        const code = String(setup.step1_company?.companyType || setup.step1_company?.bentuk_usaha || "").trim();
        if (!code) throw new Error("Bentuk badan usaha belum ditemukan. Kembali ke langkah identitas perusahaan.");

        const [typesResponse, pricesResponse] = await Promise.all([
          fetch(`${API_URL}/master/public/company-types`, { credentials: "include", cache: "no-store" }),
          fetch(`${API_URL}/master/pricing-company-types`, { credentials: "include", cache: "no-store" }),
        ]);
        if (!typesResponse.ok || !pricesResponse.ok) throw new Error("Tarif Company Type belum dapat dimuat.");
        const [typesPayload, pricesPayload] = await Promise.all([typesResponse.json(), pricesResponse.json()]);
        const types = Array.isArray(typesPayload) ? typesPayload : typesPayload?.data;
        const priceRows = Array.isArray(pricesPayload) ? pricesPayload : pricesPayload?.data;
        const companyType = (Array.isArray(types) ? types : []).find((item: any) => item.kode === code);
        if (!companyType) throw new Error("Company Type yang dipilih tidak ditemukan.");
        if (!cancelled) {
          setCompanyTypeName(companyType.nama || companyType.kode);
          setCompanyTypePrices((Array.isArray(priceRows) ? priceRows : []).filter((item: CompanyTypePriceRecord) => item.company_type_id === companyType.id && item.is_active !== false));
        }
      } catch (cause) {
        if (!cancelled) setCompanyTypePricingError(cause instanceof Error ? cause.message : "Tarif Company Type belum dapat dimuat.");
      } finally {
        if (!cancelled) setCompanyTypePricingLoading(false);
      }
    };
    void loadCompanyTypePrice();
    return () => { cancelled = true; };
  }, [isEO]);

  useEffect(() => {
    if (isEO) return;
    let cancelled = false;
    setSystemTaxLoading(true);
    setSystemTaxError("");
    getSetupSystemTaxes()
      .then((taxes) => {
        if (!cancelled) setSystemTaxes(taxes);
      })
      .catch((cause) => {
        if (!cancelled) {
          setSystemTaxError(cause instanceof Error ? cause.message : "Tarif pajak System belum dapat dimuat.");
        }
      })
      .finally(() => {
        if (!cancelled) setSystemTaxLoading(false);
      });
    return () => { cancelled = true; };
  }, [isEO]);


  /* ===================================================
     PRICING HOOK
  =================================================== */

  const pricing =
    usePricing({

      initialBidangIds:
        initialBidang,

      initialBillingPeriod:
        initialPeriod,

      initialUnitMap:
        initialUnits,

      initialAddons:
        initialAddons,

      isEO,

    });


  /* ===================================================
     SHORTCUT
  =================================================== */

  const {
    loading,
    addonLoading,
    error,

    bidangList,
    addonModules,

    selectedBidang,
    billingPeriod,

    unitMap,
    selectedAddons,

    rows,

    totalPrice,

    setBillingPeriod,
    reload,

  } = pricing;

  const getCompanyTypePrice = (period: BillingPeriod): number | null => {
    if (isEO) return 0;
    const cycle = period === "yearly" ? "YEARLY" : "MONTHLY";
    const row = companyTypePrices.find((item) => item.billing_cycle?.toUpperCase() === cycle);
    if (!row) return null;
    const amount = Number(row.final_price ?? row.price ?? 0);
    return amount > 0 ? amount : null;
  };

  const calculatePeriodEstimate = (period: BillingPeriod): number | null => {
    if (loading || addonLoading || companyTypePricingLoading || systemTaxLoading || systemTaxError) return null;

    const ids = isEO
      ? bidangList.filter((item) => String(item.kode || "").trim().toUpperCase() === "EO").map((item) => item.id)
      : selectedBidang;
    if (ids.length === 0) return null;

    const cycle = period === "yearly" ? "YEARLY" : "MONTHLY";
    let subtotal = 0;
    for (const id of ids) {
      const bidang = bidangList.find((item) => item.id === id);
      const rate = bidang?.pricing?.find((item) => item.billing_cycle?.toUpperCase() === cycle && item.is_active !== false);
      const amount = Number(rate?.final_price ?? rate?.price ?? 0);
      const unitCount = isEO ? 1 : unitMap[id]?.length ?? 0;
      if (!rate || !Number.isFinite(amount) || amount <= 0 || unitCount <= 0) return null;
      subtotal += amount * unitCount;
    }

    if (!isEO) {
      const companyTypeAmount = getCompanyTypePrice(period);
      if (companyTypeAmount === null) return null;
      subtotal += companyTypeAmount;
    }

    for (const selected of selectedAddons) {
      const addon = addonModules.find((item) => item.id === selected.module_id);
      const amount = Number(period === "yearly" ? addon?.yearly_price : addon?.monthly_price);
      if (!addon || !Number.isFinite(amount) || amount <= 0) return null;
      subtotal += amount;
    }

    return subtotal;
  };

  const monthlyEstimate = calculatePeriodEstimate("monthly");
  const yearlyEstimate = calculatePeriodEstimate("yearly");
  const selectedEstimate = billingPeriod === "yearly" ? yearlyEstimate : monthlyEstimate;
  const companyTypeSubtotal = getCompanyTypePrice(billingPeriod) ?? 0;
  const calculateTaxes = (subtotal: number | null) => (subtotal === null ? [] : systemTaxes.map((tax) => ({
    ...tax,
    amount: Math.round(subtotal * tax.rate / 100),
  })));
  const monthlyTaxLines = calculateTaxes(monthlyEstimate);
  const yearlyTaxLines = calculateTaxes(yearlyEstimate);
  const selectedTaxLines = billingPeriod === "yearly" ? yearlyTaxLines : monthlyTaxLines;
  const taxAmount = selectedTaxLines.reduce((sum, tax) => sum + tax.amount, 0);
  const monthlyGrandTotal = monthlyEstimate === null ? null : monthlyEstimate + monthlyTaxLines.reduce((sum, tax) => sum + tax.amount, 0);
  const yearlyGrandTotal = yearlyEstimate === null ? null : yearlyEstimate + yearlyTaxLines.reduce((sum, tax) => sum + tax.amount, 0);
  const grandTotal = selectedEstimate === null
    ? totalPrice + companyTypeSubtotal
    : selectedEstimate + taxAmount;

  useEffect(() => {
    if (loading || addonLoading || companyTypePricingLoading || systemTaxLoading || systemTaxError) return;
    if (billingPeriod === "monthly" && monthlyEstimate === null && yearlyEstimate !== null) {
      setBillingPeriod("yearly");
    } else if (billingPeriod === "yearly" && yearlyEstimate === null && monthlyEstimate !== null) {
      setBillingPeriod("monthly");
    }
  }, [loading, addonLoading, companyTypePricingLoading, systemTaxLoading, systemTaxError, billingPeriod, monthlyEstimate, yearlyEstimate, setBillingPeriod]);


  /* ===================================================
     SAVE STEP 4
  =================================================== */

  const handleNext =
    () => {

      if (
        rows.length === 0 || selectedEstimate === null
      ) {
        return;
      }


      try {

        const previous =
          JSON.parse(
            localStorage.getItem(
              STORAGE_KEY,
            ) || "{}",
          );


        const payload = {

          detail:
            rows,

          addons:
            selectedAddons,

          company_type: isEO ? null : {
            name: companyTypeName,
            price: companyTypeSubtotal,
          },

          company_type_subtotal:
            companyTypeSubtotal,

          billing_period:
            billingPeriod,

          subtotal:
            selectedEstimate,

          taxes:
            selectedTaxLines.map(({ id, code, category, type, name, rate, amount }) => ({ id, code, category, type, name, rate, amount })),

          tax_amount:
            taxAmount,

          total:
            grandTotal,

        };


        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({

            ...previous,

            subscription_billing_period:
              billingPeriod,

            step4_addons:
              selectedAddons,

            step4_pricing:
              payload,

          }),
        );


        router.push(
          "/setup-awal/dokumen-pemilik?mode=company&next=%2Fsetup-awal%2Fverification-menunggu",
        );

      } catch (
        error
      ) {

        console.error(
          "SAVE STEP 4 ERROR:",
          error,
        );

      }

    };


  /* ===================================================
     BACK
  =================================================== */

  const handleBack =
    () => {

      router.push(
        "/setup-awal/step4-addon",
      );

    };


  /* ===================================================
     LOADING
  =================================================== */

  if (
    !initialized ||
    loading ||
    companyTypePricingLoading ||
    systemTaxLoading
  ) {

    return (
      <OnboardingLayout
        step={5}
        totalSteps={7}
      >
        <OnboardingCard>

          <div
            className="
              flex
              min-h-[420px]
              flex-col
              items-center
              justify-center
              text-center
            "
          >

            <div
              className="
                flex
                h-14
                w-14
                animate-pulse
                items-center
                justify-center
                rounded-2xl
                bg-[var(--brand-primary-soft)]
                text-[var(--brand-primary)]
              "
            >

              <ReceiptText
                size={23}
              />

            </div>


            <p
              className="
                mt-5
                text-sm
                font-bold
                text-[var(--fg)]
              "
            >
              Menyiapkan rincian biaya...
            </p>


            <p
              className="
                mt-1
                text-xs
                text-[var(--text-soft)]
              "
            >
              Kami sedang menghitung
              paket dan module Anda.
            </p>

          </div>

        </OnboardingCard>

      </OnboardingLayout>
    );

  }


  /* ===================================================
     ERROR
  =================================================== */

  if (error) {

    return (
      <OnboardingLayout
        step={5}
        totalSteps={7}
      >
        <>
        <OnboardingCard>

          <div
            className="
              flex
              min-h-[420px]
              flex-col
              items-center
              justify-center
              px-6
              text-center
            "
          >

            <div
              className="
                flex
                h-14
                w-14
                items-center
                justify-center
                rounded-2xl
                bg-red-500/10
                text-red-500
              "
            >

              <ReceiptText
                size={22}
              />

            </div>


            <h2
              className="
                mt-5
                text-base
                font-bold
                text-[var(--fg)]
              "
            >
              Pricing belum dapat dimuat
            </h2>


            <p
              className="
                mt-1
                max-w-md
                text-xs
                leading-5
                text-[var(--text-soft)]
              "
            >
              {error}
            </p>


          </div>

        </OnboardingCard>

        <StickyActionCard
          className="mt-4"
          showInfo={false}
          actionsClassName="w-full"
          actions={(
            <div className="grid w-full grid-cols-2 gap-2">
              <ActionButton variant="outline" icon={ArrowLeft} fullWidth onClick={handleBack}>Kembali</ActionButton>
              <ActionButton icon={RefreshCw} fullWidth onClick={() => void reload()}>Coba Lagi</ActionButton>
            </div>
          )}
        />
        </>

      </OnboardingLayout>
    );

  }


  /* ===================================================
     UI
  =================================================== */

  return (
    <OnboardingLayout
      step={5}
      totalSteps={7}
    >
      <>
      <GlassCard className="!p-0">

        {/* =================================================
            HEADER
        ================================================= */}

        <OnboardingHeader
          eyebrow="LANGKAH 05 · RINGKASAN BIAYA"
          title="Pilih Periode Langganan"
          subtitle="Tentukan periode tagihan, lalu tinjau rincian biaya sebelum melanjutkan."
          align="center"
        />


        <section className="space-y-3 px-5 pb-5">
          <RadioGroup
            name="subscription-billing-period"
            value={billingPeriod}
            onChange={(value) => setBillingPeriod(value as BillingPeriod)}
            columns={2}
            showActiveBadge
            options={[
              {
                value: "monthly",
                label: "Bulanan",
                shortLabel: monthlyGrandTotal === null ? "Tarif belum lengkap" : `Total ${rupiah(monthlyGrandTotal)} / bulan`,
                description: "Ditagihkan setiap bulan untuk seluruh layanan terpilih.",
                helper: monthlyEstimate === null ? "Periksa konfigurasi tarif bulanan." : "Paket bulanan",
                icon: <CalendarDays size={18} />,
                disabled: monthlyEstimate === null,
              },
              {
                value: "yearly",
                label: "Tahunan",
                shortLabel: yearlyGrandTotal === null ? "Tarif belum lengkap" : `Total ${rupiah(yearlyGrandTotal)} / tahun`,
                description: "Ditagihkan setiap tahun untuk seluruh layanan terpilih.",
                helper: yearlyEstimate === null ? "Periksa konfigurasi tarif tahunan." : "Paket tahunan",
                icon: <CircleDollarSign size={18} />,
                disabled: yearlyEstimate === null,
              },
            ]}
          />
          {companyTypePricingError && !isEO && (
            <p role="alert" className="rounded-xl border border-amber-500/25 bg-amber-500/5 px-4 py-3 text-xs leading-5 text-amber-800 dark:text-amber-200">{companyTypePricingError}</p>
          )}
          {systemTaxError && !isEO && (
            <p role="alert" className="rounded-xl border border-amber-500/25 bg-amber-500/5 px-4 py-3 text-xs leading-5 text-amber-800 dark:text-amber-200">{systemTaxError} Muat ulang halaman untuk mencoba kembali.</p>
          )}
          {!companyTypePricingError && !loading && !addonLoading && !companyTypePricingLoading && selectedEstimate === null && (
            <p role="status" className="rounded-xl border border-amber-500/25 bg-amber-500/5 px-4 py-3 text-xs leading-5 text-amber-800 dark:text-amber-200">Tarif untuk periode ini belum lengkap pada salah satu pilihan Anda. Pilih periode lain atau lengkapi tarifnya di pengaturan harga.</p>
          )}
        </section>

      <div>
        <PricingSummary
          billingPeriod={billingPeriod}
          companyTypeName={isEO ? undefined : companyTypeName}
          companyTypeSubtotal={companyTypeSubtotal}
          rows={rows}
          unitMap={Object.keys(unitMap).length ? unitMap : initialUnits}
          fallbackUnitMap={initialUnits}
          addonModules={addonModules}
          selectedAddons={selectedAddons}
          subtotal={selectedEstimate ?? totalPrice + companyTypeSubtotal}
          taxes={selectedTaxLines}
          taxAmount={taxAmount}
          grandTotal={grandTotal}
        />
      </div>
      </GlassCard>
      <StickyActionCard
        className="mt-4"
        showInfo={false}
        actionsClassName="w-full"
        actions={(
          <div className="grid w-full grid-cols-2 gap-2">
            <ActionButton variant="outline" icon={ArrowLeft} fullWidth onClick={handleBack}>Kembali</ActionButton>
            <ActionButton icon={ArrowRight} fullWidth disabled={rows.length === 0 || selectedEstimate === null || systemTaxError !== "" || systemTaxLoading} onClick={handleNext}>Lanjut ke Dokumen Pemilik</ActionButton>
          </div>
        )}
      />
      </>
    </OnboardingLayout>
  );
}



