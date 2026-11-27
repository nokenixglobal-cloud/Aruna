"use client";

import { CalendarDays, CreditCard, Info } from "lucide-react";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import TextInput from "@/components/ui/forms/TextInput";
import type { CompanyType, PricingFormValues } from "../types/pricing-company-types.types";

interface Props {
  companyTypes: CompanyType[];
  form: PricingFormValues;
  loading?: boolean;
  isEditing: boolean;
  onChange: <K extends keyof PricingFormValues>(field: K, value: PricingFormValues[K]) => void;
}

function PriceField({ title, description, value, onChange, annual, loading = false }: { title: string; description: string; value: number; onChange: (value: number) => void; annual?: boolean; loading?: boolean }) {
  const accent = annual ? "border-[var(--brand-primary)]/15 bg-[var(--brand-primary-soft)]/25" : "border-emerald-500/20 bg-emerald-500/5";
  return (
    <section className={`space-y-4 rounded-2xl border p-4 sm:p-5 ${accent}`}>
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[var(--card)] text-[var(--brand-primary)]"><CalendarDays size={19} /></span>
        <div><h3 className="text-sm font-semibold text-[var(--fg)]">{title}</h3><p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">{description}</p></div>
      </div>
      <TextInput
        label={`Nominal ${title}`}
        prefix="Rp"
        placeholder="0"
        value={value || ""}
        format="thousand"
        inputMode="numeric"
        className="text-right tabular-nums"
        disabled={loading}
        onChange={(raw) => onChange(Number(String(raw).replace(/\D/g, "")) || 0)}
      />
    </section>
  );
}

export default function CompanyTypePricingForm({ companyTypes, form, loading = false, isEditing, onChange }: Props) {
  return (
    <div className="space-y-5">
      <SearchableSelect
        label="Company Type"
        placeholder="Pilih Company Type"
        value={form.companyTypeId}
        disabled={loading || isEditing}
        options={companyTypes.map((item) => ({ value: item.id, label: `${item.kode} · ${item.nama}` }))}
        onChange={(value) => onChange("companyTypeId", String(value ?? ""))}
        helperText={isEditing ? "Company Type pada harga ini tidak dapat dipindahkan." : "Harga ini berlaku sekali untuk satu Company dengan bentuk badan usaha terpilih."}
      />

      <div className="flex items-start gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/55 p-3 text-xs leading-5 text-[var(--text-soft)]">
        <Info size={15} className="mt-0.5 shrink-0 text-[var(--brand-primary)]" />
        <p>Masukkan harga bulanan, tahunan, atau keduanya. Minimal satu periode harus memiliki harga.</p>
      </div>

      <PriceField title="Harga Bulanan" description="Biaya Company Type untuk masa langganan satu bulan." value={form.monthlyPrice} onChange={(value) => onChange("monthlyPrice", value)} loading={loading} />
      <PriceField title="Harga Tahunan" description="Biaya Company Type untuk masa langganan satu tahun." value={form.yearlyPrice} onChange={(value) => onChange("yearlyPrice", value)} annual loading={loading} />

      <div className="flex items-center gap-2 rounded-xl border border-[var(--brand-primary)]/15 bg-[var(--brand-primary-soft)]/30 px-3 py-2.5 text-xs text-[var(--text-soft)]">
        <CreditCard size={15} className="shrink-0 text-[var(--brand-primary)]" />
        Nilai Company Type dikenakan satu kali per Company, tidak dikalikan dengan jumlah unit usaha.
      </div>
    </div>
  );
}
