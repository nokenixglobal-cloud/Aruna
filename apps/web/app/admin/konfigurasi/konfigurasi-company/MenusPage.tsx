"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Building2, CheckCircle2, Layers3, Loader2, Plus, Save } from "lucide-react";
import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import CompanyMenuPanel from "./components/CompanyMenuPanel";
import CompanyMenuConfirmModal from "./components/CompanyMenuConfirmModal";
import { useCompanyMenus } from "./hooks/useCompanyMenus";

export default function MenusPage() {
  const router = useRouter();
  const [addingCompany, setAddingCompany] = useState(false);
  const menus = useCompanyMenus();
  const deleteCompanyKode = menus.confirmAction?.type === "delete" ? menus.confirmAction.companyKode : undefined;
  const deleteCompany = deleteCompanyKode
    ? menus.configs.find((item) => item.company_type_kode === deleteCompanyKode)?.nama
    : undefined;

  return <div className="w-full space-y-6 px-6 pb-24 text-[var(--fg)]">
    <PageHeader
      title="Konfigurasi Menu Company"
      subtitle="Atur Base Menu yang tersedia untuk setiap bentuk badan usaha."
      icon={<Building2 size={22} />}
      actions={<ActionButton variant="outline" icon={ArrowLeft} onClick={() => router.back()}>Kembali</ActionButton>}
    />

    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <SummaryCard icon={<Building2 size={21} />} title="Company Type" value={menus.configs.length} description="Jenis badan usaha terkonfigurasi" tone="info" variant="glass" />
      <SummaryCard icon={<CheckCircle2 size={21} />} title="Base Menu Terpakai" value={menus.configuredCount} description="Company Type dengan menu aktif" tone="success" variant="glass" />
      <SummaryCard icon={<Layers3 size={21} />} title="Penetapan Menu" value={menus.totalAssignments} description="Total pilihan menu pada semua jenis" tone="warning" variant="glass" />
    </div>

    {menus.errorMessage && <div role="alert" className="rounded-2xl border border-[var(--danger)]/30 bg-[var(--danger)]/5 px-4 py-3 text-xs leading-5 text-[var(--danger)]">{menus.errorMessage}</div>}

    {menus.loading ? <GlassCard><div role="status" className="flex min-h-40 items-center justify-center gap-2 text-xs text-[var(--text-soft)]"><Loader2 size={17} className="animate-spin text-[var(--brand-primary)]" />Memuat konfigurasi menu Company…</div></GlassCard> : <CompanyMenuPanel menus={menus} adding={addingCompany} onCloseAdd={() => setAddingCompany(false)} />}

    <StickyActionCard
      icon={menus.isDirty || menus.saving ? <Save size={18} /> : <CheckCircle2 size={18} />}
      title={menus.saving ? "Menyimpan konfigurasi" : menus.isDirty ? "Perubahan belum disimpan" : "Konfigurasi sudah tersimpan"}
      description={menus.saving ? "Mohon tunggu hingga proses penyimpanan selesai." : menus.isDirty ? "Simpan untuk menerapkan perubahan Base Menu Company." : "Perubahan Company Type dan Base Menu akan muncul di sini."}
      actions={<div className="flex w-full flex-wrap justify-end gap-2 sm:w-auto">
        <ActionButton variant="outline" icon={Plus} disabled={!menus.availableCompanies.length || menus.loading || menus.saving} onClick={() => setAddingCompany(true)}>Tambah Company Type</ActionButton>
        <ActionButton icon={Save} loading={menus.saving} disabled={!menus.isDirty || menus.loading} onClick={menus.requestSave}>Simpan Perubahan</ActionButton>
      </div>}
    />

    <CompanyMenuConfirmModal
      open={menus.confirmOpen}
      loading={menus.saving}
      action={menus.confirmAction}
      companyName={deleteCompany}
      onClose={menus.cancelConfirm}
      onConfirm={() => void menus.confirm()}
    />
  </div>;
}
