//==================================================================================
//apps\web\shared\base-features\rfq-center\rfq-create\components\RFQItemJasaForm.tsx
//==================================================================================

"use client";

import type { Dispatch, SetStateAction } from "react";
import { Banknote, BriefcaseBusiness, Hash, Lightbulb, PlusCircle, Ruler, Trash2, Wrench } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import FormSection from "@/components/ui/forms/FormSection";
import ActionButton from "@/components/ui/buttons/ActionButton";
import QuickAction from "@/components/ui/buttons/QuickAction";
import TextInput from "@/components/ui/forms/TextInput";
import type { RFQJasaItemDraft } from "../types/rfq.types";

interface Props {
  items: RFQJasaItemDraft[];
  setItems: Dispatch<SetStateAction<RFQJasaItemDraft[]>>;
  optionsError?: string;
}

export default function RFQItemJasaForm({
  items,
  setItems,
  optionsError = "",
}: Props) {
  const addItem = () => setItems((current) => [
    ...current,
    {
      id: Math.max(0, ...current.map((item) => item.id)) + 1,
      name: "",
      quantity: "",
      unitId: "",
      unitName: "",
      estimatedPrice: "",
    },
  ]);

  const removeItem = (id: number) =>
    setItems((current) => current.filter((item) => item.id !== id));

  const updateItem = (id: number, patch: Partial<RFQJasaItemDraft>) =>
    setItems((current) => current.map((item) => item.id === id ? { ...item, ...patch } : item));

  return (
    <GlassCard className="p-8">
      <FormSection
        title="Daftar Item Pekerjaan"
        subtitle={(
          <div
            role="note"
            className="relative mt-1 flex w-full items-center gap-3 overflow-hidden rounded-2xl border border-[var(--brand-primary)]/35 bg-gradient-to-r from-[var(--brand-primary-soft)]/80 via-[var(--card)] to-[var(--success)]/5 px-4 py-3 shadow-[0_0_20px_var(--brand-primary-soft)] sm:gap-4 sm:px-5"
          >
            <span
              aria-hidden="true"
              className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-[var(--brand-primary)] shadow-[0_0_12px_var(--brand-primary)]"
            />
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[var(--brand-primary)]/25 bg-[var(--brand-primary-soft)] text-[var(--brand-primary)] shadow-[0_0_14px_var(--brand-primary-soft)]">
              <Lightbulb size={19} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-[var(--fg)]">Rincian item jasa bersifat opsional</p>
              <p className="mt-0.5 text-xs leading-5 text-[var(--text-soft)]">
                Isi jika rincian pekerjaan sudah diketahui. Jika belum, jelaskan kebutuhan secara lengkap pada Ruang Lingkup dan Spesifikasi Teknis.
              </p>
            </div>
            <span className="hidden shrink-0 rounded-full border border-[var(--brand-primary)]/30 bg-[var(--brand-primary-soft)] px-3 py-1 text-[10px] font-extrabold tracking-[0.12em] text-[var(--brand-primary)] sm:inline-flex">
              OPSIONAL
            </span>
          </div>
        )}
        subtitleClassName="!max-w-none"
        icon={BriefcaseBusiness}
        iconVariant="primary"
        variant="bold"
        className="!space-y-2"
      >
        <div className="mb-1 mt-0 grid grid-cols-1 gap-x-3 gap-y-2 px-3 sm:grid-cols-2 lg:grid-cols-[minmax(220px,2.2fr)_minmax(85px,0.65fr)_minmax(105px,0.7fr)_minmax(130px,0.8fr)_2.5rem]">
          <p className="flex items-center gap-2 text-xs font-semibold text-[var(--input-label)]"><Wrench size={15} className="shrink-0 text-[var(--brand-primary)]" />Item Pekerjaan</p>
          <p className="flex items-center gap-2 text-xs font-semibold text-[var(--input-label)]"><Hash size={15} className="shrink-0 text-[var(--brand-primary)]" />Jumlah</p>
          <p className="flex items-center gap-2 text-xs font-semibold text-[var(--input-label)]"><Ruler size={15} className="shrink-0 text-[var(--brand-primary)]" />Satuan</p>
          <p className="flex items-center gap-2 text-xs font-semibold text-[var(--input-label)]"><Banknote size={15} className="shrink-0 text-[var(--brand-primary)]" />Estimasi Harga (Opsional)</p>
          <span aria-hidden="true" />
        </div>
        {optionsError && <p role="status" className="mb-2 px-5 text-[11px] text-red-500">{optionsError}</p>}

        {items.map((item, idx) => (
          <div key={item.id} className="mb-3 space-y-2 rounded-xl border border-slate-200/70 bg-white/70 px-3 pb-3 pt-2 backdrop-blur-sm dark:border-white/10 dark:bg-white/5">
            <div className="grid grid-cols-1 items-center gap-x-3 gap-y-3 sm:grid-cols-2 lg:grid-cols-[minmax(220px,2.2fr)_minmax(85px,0.65fr)_minmax(105px,0.7fr)_minmax(130px,0.8fr)_2.5rem]">
              <TextInput
                aria-label={`Item Pekerjaan #${idx + 1}`}
                icon={<Wrench size={18} />}
                placeholder={`Item Pekerjaan #${idx + 1} · Contoh: Pemasangan lampu LED`}
                value={item.name}
                onChange={(value) => updateItem(item.id, { name: value })}
                required
              />
              <TextInput
                aria-label={`Jumlah item pekerjaan #${idx + 1}`}
                icon={<Hash size={18} />}
                placeholder="0,00"
                inputMode="decimal"
                format="decimal2"
                value={item.quantity}
                onChange={(value) => updateItem(item.id, { quantity: value })}
                required
                className="text-right"
              />
              <TextInput
                aria-label={`Satuan item pekerjaan #${idx + 1}`}
                icon={<Ruler size={18} />}
                placeholder="Ketik satuan, contoh: hari, paket, unit"
                value={item.unitName}
                onChange={(unitName) => updateItem(item.id, {
                  unitId: unitName.trim(),
                  unitName,
                })}
                required
              />
              <TextInput
                aria-label={`Estimasi harga item pekerjaan #${idx + 1} (opsional)`}
                icon={<Banknote size={18} />}
                placeholder="Contoh: 1.500.000"
                inputMode="numeric"
                format="thousand"
                prefix="Rp"
                value={item.estimatedPrice}
                onChange={(value) => updateItem(item.id, { estimatedPrice: value })}
                className="text-right"
              />
              {items.length > 1 ? (
                <div className="flex justify-end lg:justify-center">
                  <QuickAction type="button" variant="danger" size="sm" icon={Trash2} iconOnly label={`Hapus item pekerjaan #${idx + 1}`} onClick={() => removeItem(item.id)} className="!rounded-xl" />
                </div>
              ) : <span aria-hidden="true" />}
            </div>
          </div>
        ))}

        <div className="flex justify-end">
          <ActionButton type="button" variant="outline" size="sm" icon={<PlusCircle size={17} />} onClick={addItem} className="!rounded-xl">
            Tambah Item Pekerjaan
          </ActionButton>
        </div>
      </FormSection>
    </GlassCard>
  );
}

