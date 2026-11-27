//===================================================================
// apps\web\shared\unit-features\inventory\stock-in\components\StockInCreateForm.tsx
//===================================================================

"use client";

import GlassCard from "@/components/ui/cards/GlassCard";
import FormSection from "@/components/ui/forms/FormSection";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import DatePicker from "@/components/ui/forms/DatePicker";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import TextInput from "@/components/ui/forms/TextInput";

interface StockInCreateFormProps {
  reason: string;
  movementDate: string;
  referenceNumber: string;
  note: string;

  onReasonChange: (value: string) => void;
  onMovementDateChange: (value: string) => void;
  onReferenceNumberChange: (value: string) => void;
  onNoteChange: (value: string) => void;
}

export default function StockInCreateForm({
  reason,
  movementDate,
  referenceNumber,
  note,

  onReasonChange,
  onMovementDateChange,
  onReferenceNumberChange,
  onNoteChange,
}: StockInCreateFormProps) {
  return (
    <GlassCard
      className="
        overflow-hidden
        rounded-3xl
        p-6
        md:p-8
      "
    >
      <FormSection title="Informasi Penerimaan">
        <div className="space-y-6">
          {/* Info */}
          <div
            className="
              flex
              items-start
              gap-4
              rounded-2xl
              border
              border-[var(--brand-primary-soft)]
              bg-[var(--brand-primary-soft)]
              p-4
            "
          >
            <div
              className="
                flex
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                rounded-xl
                bg-[var(--surface)]
                text-[var(--brand-primary)]
                shadow-sm
              "
            >
              <span className="text-lg">📦</span>
            </div>

            <div>
              <p className="text-sm font-semibold text-[var(--fg)]">
                Detail Stock In
              </p>

              <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
                Tentukan tanggal, sumber,
                dan referensi penerimaan
                sebelum menyimpan stock in.
              </p>
            </div>
          </div>

          {/* Fields */}
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            <DatePicker
              label="Tanggal"
              value={movementDate}
              onChange={(value) =>
                onMovementDateChange(
                  value ?? ""
                )
              }
            />

            <SearchableSelect
              label="Sumber"
              value={reason}
              onChange={(value) =>
                onReasonChange(
                  String(value)
                )
              }
              options={[
                {
                  label: "Pembelian",
                  value: "PURCHASE",
                },
                {
                  label: "Retur",
                  value: "RETURN",
                },
                {
                  label: "Penyesuaian",
                  value: "ADJUSTMENT",
                },
              ]}
            />

            <TextInput
              label="No. Referensi"
              value={referenceNumber}
              onChange={
                onReferenceNumberChange
              }
              placeholder="PO-2026-0001"
            />
          </div>

          {/* Note */}
          <TextAreaInput
            label="Catatan"
            value={note}
            onChange={onNoteChange}
            placeholder="Tambahkan catatan penerimaan..."
          />
        </div>
      </FormSection>
    </GlassCard>
  );
}