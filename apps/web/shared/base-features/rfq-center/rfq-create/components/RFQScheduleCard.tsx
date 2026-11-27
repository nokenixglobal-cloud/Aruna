
//==================================================================================
//apps\web\shared\base-features\rfq-center\rfq-create\components\RFQScheduleCard.tsx
//==================================================================================

"use client";

import { Banknote, CalendarClock, CreditCard, ReceiptText, ShieldCheck } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import FormSection from "@/components/ui/forms/FormSection";
import DatePicker from "@/components/ui/forms/DatePicker";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import TextInput from "@/components/ui/forms/TextInput";
import type { RFQOfferTermsDraft } from "../types/rfq.types";

interface Props {
  value: RFQOfferTermsDraft;
  onChange: (patch: Partial<RFQOfferTermsDraft>) => void;
}

export default function RFQScheduleCard({ value, onChange }: Props) {
  const percentages = [value.downPaymentPercent, ...value.installmentPercentages]
    .map((amount) => amount.trim() ? Number(amount) : 0);
  const allocatedHundredths = percentages.reduce((total, amount) => total + (Number.isFinite(amount) ? Math.round(amount * 100) : 0), 0);
  const allocatedPercent = allocatedHundredths / 100;
  const allocationValid = allocatedHundredths === 10_000;

  const normalizePercentInput = (rawValue: string) => {
    const cleaned = rawValue.replace(/,/g, "").replace(/[^\d.]/g, "");
    const decimalIndex = cleaned.indexOf(".");
    const integer = (decimalIndex < 0 ? cleaned : cleaned.slice(0, decimalIndex)).slice(0, 3);
    if (decimalIndex < 0) return integer;
    const fraction = cleaned.slice(decimalIndex + 1).replace(/\./g, "").slice(0, 2);
    return `${integer || "0"}.${fraction}`;
  };

  const setInstallmentPercent = (index: number, rawValue: string) => {
    const normalized = normalizePercentInput(rawValue);
    const next = [...value.installmentPercentages] as RFQOfferTermsDraft["installmentPercentages"];
    next[index] = normalized;
    onChange({ installmentPercentages: next });
  };

  return (
    <GlassCard className="!p-4 sm:!p-5">
      <FormSection
        title="Ketentuan Penawaran"
        subtitle="Tetapkan batas waktu dan acuan komersial untuk penawaran pemasok."
        subtitleClassName="!max-w-none w-full"
        icon={CalendarClock}
        iconVariant="primary"
        divider={false}
        variant="bold"
        className="!space-y-2"
      >
        <div className="space-y-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/45 p-4 sm:p-5">
          <div className="grid gap-4 lg:grid-cols-[minmax(220px,0.8fr)_minmax(0,1.1fr)_minmax(0,1.1fr)]">
          <DatePicker
            label="Batas berlaku penawaran"
            value={value.submissionDeadline || undefined}
            onChange={(submissionDeadline) => onChange({ submissionDeadline: submissionDeadline ?? "" })}
            placeholder="Pilih batas akhir"
            icon={<CalendarClock size={16} />}
            minDate={new Date()}
            required
          />

          <div className="space-y-2">
            <p className="h-5 truncate text-sm font-semibold text-[var(--fg)]">Ketentuan pajak</p>
            <div className={`rounded-2xl border p-1 transition-all ${value.taxTreatment !== "no_tax" ? "border-[var(--brand-primary)] bg-[var(--brand-primary-soft)] shadow-[0_0_0_2px_var(--brand-primary-soft)]" : "border-[var(--border-soft)] bg-[var(--surface-soft)] hover:border-[var(--brand-primary)]"}`}>
              <CheckboxFilterItem
                id="rfq-apply-tax"
                label="PPN dikenakan"
                description="Aktifkan jika RFQ ini mensyaratkan PPN."
                icon={<ReceiptText size={17} />}
                checked={value.taxTreatment !== "no_tax"}
                onChange={(checked) => onChange({ taxTreatment: checked ? "exclude_tax" : "no_tax" })}
                variant="default"
                size="sm"
                fullWidth
              />
            </div>
            {value.taxTreatment !== "no_tax" && (
              <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/55 p-1">
                <CheckboxFilterItem
                  id="rfq-include-tax"
                  label="Harga penawaran sudah termasuk PPN"
                  icon={<ReceiptText size={16} />}
                  checked={value.taxTreatment === "include_tax"}
                  onChange={(checked) => onChange({ taxTreatment: checked ? "include_tax" : "exclude_tax" })}
                  variant="default"
                  size="sm"
                  fullWidth
                />
              </div>
            )}
          </div>

          <div>
            <p className="mb-2 h-5 truncate text-sm font-semibold text-[var(--fg)]" title="Tanpa termin, pembayaran setelah pekerjaan selesai atau barang diterima">
              Tanpa termin, bayar setelah selesai atau diterima
            </p>
            <div className={`min-h-[50px] rounded-2xl border p-1 transition-all ${value.paymentMode === "INSTALLMENT" ? "border-[var(--brand-primary)] bg-[var(--brand-primary-soft)] shadow-[0_0_0_2px_var(--brand-primary-soft)]" : "border-[var(--border-soft)] bg-[var(--surface-soft)] hover:border-[var(--brand-primary)]"}`}>
              <CheckboxFilterItem
                id="rfq-installment-payment"
                label="Gunakan DP dan termin"
                icon={<CreditCard size={17} />}
                checked={value.paymentMode === "INSTALLMENT"}
                onChange={(checked) => onChange({ paymentMode: checked ? "INSTALLMENT" : "CASH" })}
                variant="default"
                size="sm"
                fullWidth
              />
            </div>
          </div>
          </div>

          {value.paymentMode === "INSTALLMENT" && (
            <div className="rounded-2xl border border-[var(--brand-primary)]/20 bg-[var(--brand-primary-soft)]/35 p-4 sm:p-5">
            <div className="mb-4 flex items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]">
                <Banknote size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-bold text-[var(--fg)]">Pembagian pembayaran</h3>
                <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">Atur persentase uang muka dan termin. Total seluruh bagian wajib tepat 100%.</p>
              </div>
              <span className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-bold ${allocationValid ? "border-[var(--success)]/25 bg-[var(--success)]/10 text-[var(--success)]" : "border-[var(--warning)]/30 bg-[var(--warning)]/10 text-[var(--warning)]"}`}>
                Total {allocatedPercent.toFixed(2)}%
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <TextInput
                label="Uang muka (DP)"
                placeholder="00.00"
                type="text"
                inputMode="decimal"
                maxLength={6}
                format="decimal2"
                suffix="%"
                iconLeft={<ShieldCheck size={16} />}
                className="text-right tabular-nums"
                value={value.downPaymentPercent}
                onChange={(downPaymentPercent) => onChange({ downPaymentPercent: normalizePercentInput(downPaymentPercent) })}
              />
              {value.installmentPercentages.map((amount, index) => (
                <TextInput
                  key={`rfq-installment-${index}`}
                  label={`Termin ${index + 1}`}
                  placeholder="0.00"
                  type="text"
                  inputMode="decimal"
                  maxLength={6}
                  format="decimal2"
                  suffix="%"
                  iconLeft={<CreditCard size={16} />}
                  className="text-right tabular-nums"
                  value={amount}
                  onChange={(nextAmount) => setInstallmentPercent(index, nextAmount)}
                />
              ))}
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[var(--surface)]" aria-label={`Alokasi pembayaran ${allocatedPercent} persen`}>
              <div className={`h-full rounded-full transition-all ${allocationValid ? "bg-[var(--success)]" : "bg-[var(--brand-primary)]"}`} style={{ width: `${Math.min(allocatedPercent, 100)}%` }} />
            </div>
            <p className={`mt-2 text-xs ${allocationValid ? "text-[var(--success)]" : "text-[var(--text-soft)]"}`}>
              {allocationValid ? "Pembagian sudah seimbang dan siap disimpan." : "Sesuaikan persentase sampai totalnya tepat 100%."}
            </p>
            </div>
          )}
        </div>
      </FormSection>
    </GlassCard>
  );
}
