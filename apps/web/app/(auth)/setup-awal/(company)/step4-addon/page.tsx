"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, PackagePlus, ShieldCheck } from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import OnboardingLayout from "@/components/setup-awal/OnboardingLayout";
import OnboardingCard from "@/components/setup-awal/OnboardingCard";
import OnboardingHeader from "@/components/setup-awal/OnboardingHeader";

import AddonModuleCard from "../step4-pricing/components/addon-module-card";
import { usePricing } from "../step4-pricing/hooks/use-pricing";
import type { BillingPeriod, UnitForm } from "../step4-pricing/types/pricing.types";
import type { SelectedAddonModule } from "../step4-pricing/types/addon-module.types";

const STORAGE_KEY = "onboarding_setup";

export default function Step4AddonPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isEO = searchParams.get("type") === "organizer";

  const [initialized, setInitialized] = useState(false);
  const [initialBidang, setInitialBidang] = useState<string[]>([]);
  const [initialUnits, setInitialUnits] = useState<Record<string, UnitForm[]>>({});
  const [initialAddons, setInitialAddons] = useState<SelectedAddonModule[]>([]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      const bidang = saved.step2_bidang_usaha;
      if (!Array.isArray(bidang) || bidang.length === 0) {
        router.replace("/setup-awal/step2-bidang-usaha");
        return;
      }

      setInitialBidang(bidang);
      setInitialUnits(saved.step3_units && typeof saved.step3_units === "object" ? saved.step3_units : {});
      const savedAddons = Array.isArray(saved.step4_addons)
        ? saved.step4_addons
        : Array.isArray(saved.step4_pricing?.addons)
          ? saved.step4_pricing.addons
          : [];
      const savedPeriod = saved.subscription_billing_period || saved.step4_pricing?.billing_period || "monthly";
      setInitialAddons(savedAddons.map((addon: any) => typeof addon === "string"
        ? { module_id: addon, module_code: "", module_name: "", billing_period: savedPeriod, price: 0 }
        : addon));
      setInitialized(true);
    } catch {
      router.replace("/setup-awal/step3-unit-usaha");
    }
  }, [router]);

  const pricing = usePricing({
    initialBidangIds: initialBidang,
    initialBillingPeriod: "monthly" as BillingPeriod,
    initialUnitMap: initialUnits,
    initialAddons,
    isEO,
  });

  const persistChoices = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      const nextAddons = pricing.selectedAddons;
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          ...saved,
          step4_addons: nextAddons,
          step4_pricing: saved.step4_pricing
            ? { ...saved.step4_pricing, addons: nextAddons }
            : { addons: nextAddons },
        }),
      );
      return true;
    } catch (error) {
      console.error("SAVE ONBOARDING ADD-ONS ERROR:", error);
      return false;
    }
  };

  const handleContinue = () => {
    if (persistChoices()) {
      router.push("/setup-awal/step4-pricing");
    }
  };

  const handleBack = () => {
    if (initialized && !pricing.addonLoading) persistChoices();
    router.push("/setup-awal/step3-unit-usaha");
  };

  const loading = !initialized || pricing.addonLoading;
  const hasApprovalAddon = pricing.addonModules.some(
    (module) => String(module.kode ?? "").trim().toUpperCase() === "APPROVAL",
  );

  return (
    <OnboardingLayout step={4} totalSteps={7}>
      <>
        <OnboardingCard>
          <OnboardingHeader
            eyebrow="LANGKAH 04 · OPSIONAL"
            title="Pilih Add-on Menu"
            subtitle="Tambahkan fitur sesuai kebutuhan operasional perusahaan. Anda dapat melewati langkah ini."
            align="center"
          />

          <div className="mb-5 flex items-start gap-3 rounded-2xl border border-[var(--brand-primary)]/20 bg-[var(--brand-primary-soft)] px-4 py-3.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary)] text-white">
              {hasApprovalAddon ? <ShieldCheck size={18} /> : <PackagePlus size={18} />}
            </div>
            <div>
              <p className="text-sm font-bold text-[var(--fg)]">{hasApprovalAddon ? "Fitur Approval" : "Tentang Add-on Menu"}</p>
              <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
                {hasApprovalAddon
                  ? "Add-on Approval menyediakan alur persetujuan bertingkat pada modul yang mendukungnya. Jabatan approver dan urutan persetujuan dapat diatur setelah setup perusahaan."
                  : "Add-on menambahkan fitur premium pada dashboard Company. Pilih hanya fitur yang sesuai kebutuhan operasional Anda."}
              </p>
            </div>
          </div>

          {pricing.error && !loading && (
            <div role="alert" className="mb-4 rounded-xl border border-rose-500/20 bg-rose-500/5 px-4 py-3 text-xs leading-5 text-rose-700 dark:text-rose-300">
              {pricing.error}
            </div>
          )}

          {loading ? (
            <div className="grid gap-3">
              {[1, 2].map((item) => <div key={item} className="h-56 animate-pulse rounded-3xl border border-[var(--border-soft)] bg-[var(--surface-soft)]" />)}
            </div>
          ) : pricing.addonModules.length > 0 ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm font-bold text-[var(--fg)]">
                  <PackagePlus size={17} className="text-[var(--primary)]" />
                  Add-on tersedia
                </div>
                <span className="text-xs text-[var(--text-soft)]">{pricing.selectedAddons.length} dipilih</span>
              </div>
              {pricing.addonModules.map((module) => (
                <AddonModuleCard
                  key={module.id}
                  module={module}
                  billingPeriod="monthly"
                  showBothPeriods
                  selected={pricing.selectedAddons.some((item) => item.module_id === module.id)}
                  onToggle={() => pricing.toggleAddon(module)}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] px-5 py-10 text-center">
              <PackagePlus size={24} className="mx-auto text-[var(--text-muted)]" />
              <p className="mt-3 text-sm font-semibold text-[var(--fg)]">Belum ada add-on tersedia</p>
              <p className="mt-1 text-xs text-[var(--text-soft)]">Anda tetap dapat melanjutkan dengan fitur dasar.</p>
            </div>
          )}

          <p className="mt-4 text-center text-xs text-[var(--text-soft)]">
            Pilihan ini opsional. Harga bulanan dan tahunan ditampilkan pada setiap fitur; periode tagihan dipilih pada langkah berikutnya.
          </p>
        </OnboardingCard>

        <StickyActionCard
          className="mt-4"
          showInfo={false}
          actionsClassName="w-full"
          actions={(
            <div className="grid w-full grid-cols-2 gap-2">
              <ActionButton variant="outline" icon={ArrowLeft} fullWidth onClick={handleBack}>Kembali</ActionButton>
              <ActionButton icon={ArrowRight} fullWidth disabled={!initialized || pricing.addonLoading} onClick={handleContinue}>Lanjut ke Ringkasan Biaya</ActionButton>
            </div>
          )}
        />
      </>
    </OnboardingLayout>
  );
}
