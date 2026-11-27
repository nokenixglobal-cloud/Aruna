"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Building2, Check, ClipboardCheck, ListOrdered, Plus, X } from "lucide-react";

import Drawer from "@/components/Drawer";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import EmptyState from "@/components/ui/common/EmptyState";
import PageHeader from "@/components/ui/common/PageHeader";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";

import OnboardingCard from "./components/OnboardingCard";
import useOnboarding from "./hooks/useOnboarding";

export default function OnboardingPage() {
  const router = useRouter();
  const onboarding = useOnboarding();
  const [showCompanyTypeForm, setShowCompanyTypeForm] = useState(false);
  const [companyTypeKode, setCompanyTypeKode] = useState("");

  const companyTypeOptions = onboarding.availableCompanyTypes.map((companyType) => ({
    value: companyType.kode,
    label: `${companyType.nama} • ${companyType.kode}`,
  }));
  const canAddCompanyType = !onboarding.loading &&
    companyTypeOptions.some(({ value }) => value === companyTypeKode);
  const stepCount = onboarding.configs.reduce((count, config) => count + config.steps.length, 0);

  function closeCompanyTypeForm() {
    setShowCompanyTypeForm(false);
    setCompanyTypeKode("");
  }

  function addCompanyType() {
    if (!canAddCompanyType) return;

    onboarding.addCompanyType(companyTypeKode);
    closeCompanyTypeForm();
  }

  return (
    <div className="space-y-6 px-4 pb-24 sm:px-6">
      <PageHeader
        title="Konfigurasi Onboarding"
        subtitle="Atur langkah penyiapan awal untuk tiap bentuk badan usaha."
        icon={ClipboardCheck}
        actions={
          <ActionButton variant="outline" icon={ArrowLeft} onClick={() => router.push("/admin/konfigurasi")}>
            Kembali
          </ActionButton>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <SummaryCard
          icon={<Building2 size={21} />}
          title="Company Type"
          value={onboarding.configs.length}
          description="Bentuk badan usaha dalam konfigurasi"
          variant="glass"
        />
        <SummaryCard
          icon={<ListOrdered size={21} />}
          title="Langkah Onboarding"
          value={stepCount}
          description="Total langkah yang dikonfigurasi"
          tone="success"
          variant="glass"
        />
        <SummaryCard
          icon={<ClipboardCheck size={21} />}
          title="Master Menu"
          value={onboarding.masterMenus.length}
          description="Jumlah menu aktif dan terlihat dalam katalog"
          variant="glass"
        />
      </div>

      {onboarding.configs.length > 0 ? (
        <div className="space-y-4">
          {onboarding.configs.map((config) => (
            <OnboardingCard key={config.company_type_kode} config={config} menus={onboarding} />
          ))}
        </div>
      ) : onboarding.loading ? (
        <p role="status" className="py-8 text-center text-sm text-[var(--text-soft)]">
          Memuat konfigurasi onboarding...
        </p>
      ) : (
        <EmptyState
          title="Belum Ada Konfigurasi"
          description="Tambahkan Company Type, lalu tentukan langkah onboarding-nya."
        />
      )}

      <StickyActionCard
        icon={<Building2 size={18} />}
        title="Konfigurasi Company Type"
        description={companyTypeOptions.length
          ? "Pilih bentuk badan usaha untuk mulai menyusun langkah onboarding."
          : "Tidak ada Company Type lain yang tersedia untuk dikonfigurasi."}
        action={
          <ActionButton
            icon={Plus}
            disabled={onboarding.loading || onboarding.saving || !companyTypeOptions.length}
            onClick={() => setShowCompanyTypeForm(true)}
          >
            Konfigurasi Company Type
          </ActionButton>
        }
      />

      <Drawer
        open={showCompanyTypeForm}
        onClose={closeCompanyTypeForm}
        size="md"
        title="Konfigurasi Company Type"
        description="Pilih bentuk badan usaha yang akan dikonfigurasi."
        footer={
          <div className="grid grid-cols-2 gap-2">
            <ActionButton variant="outline" icon={X} fullWidth onClick={closeCompanyTypeForm}>Batal</ActionButton>
            <ActionButton icon={Check} fullWidth disabled={!canAddCompanyType} onClick={addCompanyType}>Tambah</ActionButton>
          </div>
        }
      >
        <SearchableSelect
          label="Company Type"
          placeholder="Pilih Company Type"
          searchPlaceholder="Cari company type..."
          emptyMessage="Company Type tidak ditemukan"
          value={companyTypeKode}
          onChange={(value) => setCompanyTypeKode(String(value ?? ""))}
          options={companyTypeOptions}
        />
      </Drawer>
    </div>
  );
}
