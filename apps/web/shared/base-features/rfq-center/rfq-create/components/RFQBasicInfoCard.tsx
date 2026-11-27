//===================================================================================
//apps\web\shared\base-features\rfq-center\rfq-create\components\RFQBasicInfoCard.tsx
//===================================================================================

"use client";

import {
  Banknote,
  BriefcaseBusiness,
  Building2,
  ClipboardList,
  Clock3,
  FileText,
  Hash,
  Package,
  ShoppingCart,
  Store,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import FormSection from "@/components/ui/forms/FormSection";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import SegmentedControl from "@/components/ui/forms/SegmentedControl";
import RadioGroup from "@/components/ui/forms/RadioGroup";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import type { ProcurementMethod, ProcurementType, RFQMode, RFQSelectOption } from "../types/rfq.types";


function updateProcurementType(
  current: ProcurementType,
  changedType: "barang" | "jasa",
  checked: boolean,
): ProcurementType {
  const hasBarang = current === "barang" || current === "both";
  const hasJasa = current === "jasa" || current === "both";
  const nextHasBarang = changedType === "barang" ? checked : hasBarang;
  const nextHasJasa = changedType === "jasa" ? checked : hasJasa;

  if (nextHasBarang && nextHasJasa) return "both";
  if (nextHasBarang) return "barang";
  if (nextHasJasa) return "jasa";
  return null;
}

type Props = {
  mode: RFQMode;
  requestingScope: "COMPANY" | "UNIT";
  onRequestingScopeChange: (value: "COMPANY" | "UNIT") => void;
  requestingUnitUuid: string;
  onRequestingUnitUuidChange: (value: string) => void;
  companyUnitOptions: RFQSelectOption[];
  companyUnitsLoading?: boolean;
  internalReference: string;
  onInternalReferenceChange: (value: string) => void;
  procurementMethod: ProcurementMethod;
  onProcurementMethodChange: (value: Exclude<ProcurementMethod, null>) => void;
  procurementType: ProcurementType;
  setProcurementType: (value: ProcurementType | ((current: ProcurementType) => ProcurementType)) => void;
  title: string;
  onTitleChange: (value: string) => void;
  durationDays: string;
  onDurationDaysChange: (value: string) => void;
  estimatedBudget: string;
  onEstimatedBudgetChange: (value: string) => void;
  scope: string;
  onScopeChange: (value: string) => void;
  technicalSpecification: string;
  onTechnicalSpecificationChange: (value: string) => void;
};

export default function RFQBasicInfoCard({
  mode,
  requestingScope,
  onRequestingScopeChange,
  requestingUnitUuid,
  onRequestingUnitUuidChange,
  companyUnitOptions,
  companyUnitsLoading = false,
  internalReference,
  onInternalReferenceChange,
  procurementMethod,
  onProcurementMethodChange,
  procurementType,
  setProcurementType,
  title,
  onTitleChange,
  durationDays,
  onDurationDaysChange,
  estimatedBudget,
  onEstimatedBudgetChange,
  scope,
  onScopeChange,
  technicalSpecification,
  onTechnicalSpecificationChange,
}: Props) {

  return (
    <GlassCard
      className="
        overflow-hidden
        p-8
        transition-all
        duration-300
      "
    >

      <FormSection
        title="Informasi Dasar RFQ"
        subtitle="Lengkapi identitas, ruang lingkup, dan spesifikasi umum kebutuhan, lalu tentukan jenis serta metode pengadaan."
        subtitleClassName="!max-w-none w-full"
        icon={FileText}
        iconVariant="primary"
        divider={false}
        variant="bold"
        className="!space-y-1"
      >
        {mode === "COMPANY" && (
          <section className="mb-4 mt-4 rounded-2xl border border-[var(--brand-primary)]/20 bg-[var(--surface-soft)]/50 p-3.5 sm:p-4">
            <div className="mb-2.5 flex items-center gap-2">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]">
                <Building2 size={15} />
              </span>
              <div>
                <h3 className="text-xs font-bold text-[var(--fg)]">Kebutuhan untuk</h3>
                <p className="text-[10px] text-[var(--text-soft)]">Dropdown unit aktif saat Unit Usaha dipilih.</p>
              </div>
            </div>
            <div className="grid items-end gap-2.5 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <p className="mb-2 text-sm font-semibold text-[var(--input-label)]">Lingkup kebutuhan</p>
                <RadioGroup
                  name="rfq-requesting-scope"
                  value={requestingScope}
                  onChange={(value) => {
                    const next = value as "COMPANY" | "UNIT";
                    onRequestingScopeChange(next);
                    if (next === "COMPANY") onRequestingUnitUuidChange("");
                  }}
                  columns={2}
                  size="sm"
                  options={[
                    { value: "COMPANY", label: "Company Induk", icon: <Building2 size={15} /> },
                    { value: "UNIT", label: "Unit Usaha", icon: <Store size={15} /> },
                  ]}
                />
              </div>
              <SearchableSelect
                label="Unit usaha pemilik kebutuhan"
                ariaLabel="Pilih unit usaha pemilik kebutuhan RFQ"
                placeholder={companyUnitsLoading ? "Memuat unit usaha..." : "Pilih unit usaha"}
                searchPlaceholder="Cari unit usaha..."
                emptyMessage="Tidak ada unit usaha aktif milik Company ini."
                icon={<Store size={16} />}
                options={companyUnitOptions}
                value={requestingUnitUuid}
                onChange={(value) => onRequestingUnitUuidChange(value)}
                disabled={requestingScope !== "UNIT" || companyUnitsLoading || companyUnitOptions.length === 0}
                required={requestingScope === "UNIT"}
              />
            </div>
          </section>
        )}

        {/* =================================================
            MAIN FORM
        ================================================= */}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <section className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/45 p-4 sm:col-span-2 sm:p-5 lg:col-span-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="sm:col-span-2">
                <TextInput
                  label="Judul RFQ / Nama Pekerjaan"
                  value={title}
                  onChange={onTitleChange}
                  required
                  icon={<FileText size={18} />}
                  placeholder="Contoh: Pengadaan bahan baku produksi bulanan"
                />
              </div>

              <div className="sm:col-span-2">
                <TextInput
                  label="Nomor Referensi Internal"
                  icon={<Hash size={18} />}
                  value={internalReference}
                  onChange={onInternalReferenceChange}
                  placeholder="Dibuat otomatis"
                  helperText="Nomor dibuat otomatis dan tetap bisa Anda ubah."
                />
              </div>

              <div className="sm:col-span-1 lg:col-span-2">
                <TextInput
                  label="Jangka Waktu Pelaksanaan / Pemenuhan (Hari)"
                  value={durationDays}
                  onChange={onDurationDaysChange}
                  required
                  icon={<Clock3 size={18} />}
                  placeholder="Contoh: 30"
                  inputMode="numeric"
                  className="text-right"
                />
              </div>

              <div className="sm:col-span-1 lg:col-span-2">
                <TextInput
                  label="Estimasi Budget (Opsional)"
                  value={estimatedBudget}
                  onChange={onEstimatedBudgetChange}
                  icon={<Banknote size={18} />}
                  placeholder="Contoh: 50.000.000"
                  inputMode="numeric"
                  format="thousand"
                  prefix="Rp"
                  className="text-right"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-4">
                <TextAreaInput
                  label="Ruang Lingkup Pekerjaan"
                  value={scope}
                  onChange={onScopeChange}
                  required
                  iconLeft={<BriefcaseBusiness size={18} />}
                  placeholder="Jelaskan kebutuhan, hasil yang diharapkan, batas cakupan, dan standar yang harus dipenuhi."
                  rows={2}
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-4">
                <TextAreaInput
                  label="Spesifikasi Teknis (Opsional · Berlaku untuk Semua Kebutuhan)"
                  value={technicalSpecification}
                  onChange={onTechnicalSpecificationChange}
                  iconLeft={<FileText size={18} />}
                  placeholder="Tuliskan standar mutu, bahan, ukuran, metode kerja, atau ketentuan teknis yang berlaku untuk seluruh item Barang dan/atau Jasa."
                  rows={3}
                />
              </div>
            </div>
          </section>

          <section className="h-full rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/45 p-4 sm:col-span-2 sm:p-5">
            <div className="mb-4 flex min-h-11 items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]">
                <ShoppingCart size={17} />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[var(--fg)]">Jenis Pengadaan</p>
                <p className="mt-0.5 text-xs leading-5 text-[var(--text-soft)]">Pilih kebutuhan yang akan dicantumkan dalam RFQ.</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <CheckboxFilterItem
                label="Barang"
                description="Produk atau material"
                icon={<Package size={15} />}
                size="sm"
                variant="card"
                fullWidth
                checked={procurementType === "barang" || procurementType === "both"}
                onChange={(checked) => setProcurementType((current) => updateProcurementType(current, "barang", checked))}
              />
              <CheckboxFilterItem
                label="Jasa"
                description="Layanan atau pekerjaan"
                icon={<BriefcaseBusiness size={15} />}
                size="sm"
                variant="card"
                fullWidth
                checked={procurementType === "jasa" || procurementType === "both"}
                onChange={(checked) => setProcurementType((current) => updateProcurementType(current, "jasa", checked))}
              />
            </div>
          </section>

          <section className="h-full rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/45 p-4 sm:col-span-2 sm:p-5">
            <div className="mb-4 flex min-h-11 items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]">
                <ClipboardList size={17} />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[var(--fg)]">Metode Pengadaan</p>
                <p className="mt-0.5 text-xs leading-5 text-[var(--text-soft)]">Pilih cara supplier menyampaikan penawaran.</p>
              </div>
            </div>
            <SegmentedControl<Exclude<ProcurementMethod, null>>
              ariaLabel="Pilih metode pengadaan"
              size="sm"
              options={[
                { label: "Tender", value: "tender" },
                { label: "Negosiasi", value: "nego" },
              ]}
              value={procurementMethod ?? undefined}
              onChange={onProcurementMethodChange}
            />
            <p className="mt-2 text-[11px] leading-5 text-[var(--text-soft)]">
              {procurementMethod === "tender"
                ? "Kumpulkan beberapa penawaran untuk dibandingkan sebelum memilih supplier."
                : "Bahas harga dan ruang lingkup dengan supplier pilihan."}
            </p>
          </section>
        </div>

      </FormSection>

    </GlassCard>
  );
}



