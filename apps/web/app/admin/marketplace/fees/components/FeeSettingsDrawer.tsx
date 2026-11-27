"use client";

import { BadgePercent, Plus, Save, ShoppingBag, ShieldCheck, Trash2 } from "lucide-react";
import Drawer from "@/components/Drawer";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import TextInput from "@/components/ui/forms/TextInput";
import type { FeeMethod, FeeSettings, ProductCategory } from "../types/marketplace-fees.types";
import { calculateFee, FEE_METHODS, formatMoney } from "../types/marketplace-fees.types";

type Props = {
  open: boolean; settings: FeeSettings; categories: ProductCategory[]; saving: boolean; error: string;
  onClose: () => void; onUpdate: <K extends keyof FeeSettings>(key: K, value: FeeSettings[K]) => void; onSave: () => void;
};

export default function FeeSettingsDrawer({ open, settings, categories, saving, error, onClose, onUpdate, onSave }: Props) {
  const rate = Number(settings.percentage_rate) || 0;
  const selectedMethod = FEE_METHODS.find((item) => item.value === settings.calculation_method);
  const SelectedMethodIcon = selectedMethod?.icon;
  const subtotal = 250000;
  const estimate = calculateFee(settings, subtotal);
  const updateCategory = (index: number, patch: Partial<FeeSettings["category_rates"][number]>) =>
    onUpdate("category_rates", settings.category_rates.map((item, i) => i === index ? { ...item, ...patch } : item));

  return <Drawer open={open} onClose={onClose} title="Pengaturan biaya admin"
    description="Atur kebijakan, pilih cara hitung, lalu periksa simulasinya."
    size="xl" closeOnOverlayClick={!saving} closeOnEscape={!saving}
    contentClassName="flex-1 overflow-y-auto px-5 py-5 sm:px-6"
    footer={<div className="flex gap-3">
      <ActionButton type="button" variant="ghost" disabled={saving} onClick={onClose} className="flex-1">Batal</ActionButton>
      <ActionButton type="button" loading={saving} icon={!saving ? <Save size={16} /> : undefined} onClick={onSave} className="flex-1">Simpan Pengaturan</ActionButton>
    </div>}>
    <div className="space-y-7">
      {error && <div role="alert" className="rounded-xl border border-rose-500/25 bg-rose-500/5 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">{error}</div>}
      <section className="space-y-3">
        <Step number="1" title="Status kebijakan" description="Jika aktif, biaya dihitung di checkout dan dicatat pada order sebagai potongan untuk penjual." />
        <CheckboxFilterItem label="Aktifkan kebijakan biaya admin"
          description="Biaya tidak menambah tagihan pembeli; nominalnya dicatat pada order untuk rekonsiliasi penjual."
          icon={<ShieldCheck size={18} />} checked={settings.is_enabled} onChange={(v) => onUpdate("is_enabled", v)} variant="card" fullWidth />
      </section>
      <section className="space-y-3">
        <Step number="2" title="Pilih metode perhitungan" description="Pilih satu metode. Tarif yang perlu diisi akan muncul di bawah." />
        <SearchableSelect
          label="Metode perhitungan"
          placeholder="Pilih metode"
          searchPlaceholder="Cari metode biaya..."
          options={FEE_METHODS.map(({ value, title, icon }) => ({ value, label: title, icon }))}
          value={settings.calculation_method}
          onChange={(value) => onUpdate("calculation_method", value as FeeMethod)}
          helperText={selectedMethod?.description}
          icon={SelectedMethodIcon ? <SelectedMethodIcon size={16} /> : undefined}
        />
      </section>
      <section className="space-y-3">
        <Step number="3" title="Masukkan nilai tarif" />
        {(settings.calculation_method === "PERCENTAGE" || settings.calculation_method === "COMBINED") &&
          <TextInput label="Persentase komisi" type="text" inputMode="decimal" format="decimal2"
            value={settings.percentage_rate} onChange={(v) => onUpdate("percentage_rate", v)}
            iconLeft={<BadgePercent size={16} />} suffix="%" className="text-right tabular-nums"
            helperText="Dihitung dari subtotal setelah diskon. Gunakan 2 angka desimal; tarif harus 0–100%." />}
        {(settings.calculation_method === "FIXED" || settings.calculation_method === "COMBINED") && <>
          <TextInput label="Nominal tetap" type="number" min="0" step="100" value={settings.fixed_amount}
            onChange={(v) => onUpdate("fixed_amount", v)} prefix="Rp" className="text-right tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none" placeholder="Contoh: 1.250" />
          <CheckboxFilterItem label="Kenakan nominal tetap per toko"
            description="Mengatur apakah nominal tetap berlaku untuk tiap toko dalam checkout."
            icon={<ShoppingBag size={18} />} checked={settings.charge_per_seller_order}
            onChange={(v) => onUpdate("charge_per_seller_order", v)} variant="card" fullWidth />
        </>}
      </section>
      {(settings.calculation_method === "PERCENTAGE" || settings.calculation_method === "COMBINED") &&
        <section className="space-y-3 border-t border-[var(--border-soft)] pt-5">
          <Step number="4 · Opsional" title="Tarif berbeda per kategori"
            description="Tarif kategori menggantikan persentase umum. Jika tidak ditambahkan, tarif umum berlaku untuk semua produk." />
          <ActionButton type="button" variant="outline" size="sm" icon={<Plus size={15} />} disabled={!categories.length}
            onClick={() => onUpdate("category_rates", [...settings.category_rates, { category_id: "", percentage_rate: rate }])}>Tambah kategori</ActionButton>
          {!categories.length ? <p className="text-xs text-amber-700 dark:text-amber-300">Daftar kategori belum dapat dimuat.</p>
            : settings.category_rates.length === 0
              ? <div className="rounded-xl border border-dashed border-[var(--border-soft)] px-4 py-5 text-center text-sm text-[var(--text-soft)]">Belum ada tarif khusus kategori.</div>
              : <div className="space-y-3">{settings.category_rates.map((rule, index) => <div key={index} className="space-y-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-4">
                <SearchableSelect
                  label="Kategori produk"
                  placeholder="Pilih kategori"
                  searchPlaceholder="Cari kategori..."
                  emptyMessage="Kategori tidak ditemukan"
                  options={categories.map((category) => ({
                    value: category.id,
                    label: category.name,
                    disabled: settings.category_rates.some((item, i) => i !== index && item.category_id === category.id),
                  }))}
                  value={rule.category_id}
                  onChange={(value) => updateCategory(index, { category_id: value })}
                />
                <div className="flex items-end gap-3">
                  <TextInput label="Komisi kategori" type="text" inputMode="decimal" format="decimal2" value={rule.percentage_rate}
                    onChange={(value) => updateCategory(index, { percentage_rate: value })} suffix="%" className="text-right tabular-nums" size="sm"
                    helperText="Gunakan 2 angka desimal; tarif harus 0–100%." />
                  <button type="button" aria-label="Hapus tarif kategori" onClick={() => onUpdate("category_rates", settings.category_rates.filter((_, i) => i !== index))}
                    className="mb-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[var(--text-soft)] hover:bg-rose-500/10 hover:text-rose-600"><Trash2 size={16} /></button>
                </div>
              </div>)}</div>}
        </section>}
      <section className="space-y-3 border-t border-[var(--border-soft)] pt-5">
        <Step number="5" title="Contoh potongan" description="Simulasi menggunakan subtotal produk Rp250.000 per toko." />
        <div className="rounded-2xl border border-[var(--brand-primary)]/20 bg-[var(--brand-primary-soft)]/40 p-5">
          <p className="text-sm text-[var(--text-soft)]">
            {settings.calculation_method === "PERCENTAGE" ? rate + "% dari Rp250.000"
              : settings.calculation_method === "FIXED" ? formatMoney(Number(settings.fixed_amount) || 0) + " biaya tetap"
                : rate + "% dari Rp250.000 + " + formatMoney(Number(settings.fixed_amount) || 0) + " biaya tetap"}
          </p>
          <p className="mt-2 text-2xl font-black tabular-nums">{formatMoney(estimate)}</p>
          {!settings.is_enabled && <p className="mt-2 text-xs text-[var(--text-soft)]">Simulasi Rp0 karena kebijakan nonaktif.</p>}
        </div>
      </section>
    </div>
  </Drawer>;
}

function Step({ number, title, description }: { number: string; title: string; description?: string }) {
  return <div><p className="text-xs font-semibold uppercase tracking-wide text-[var(--brand-primary)]">Langkah {number}</p>
    <h3 className="font-bold">{title}</h3>{description && <p className="mt-1 text-sm leading-6 text-[var(--text-soft)]">{description}</p>}</div>;
}
