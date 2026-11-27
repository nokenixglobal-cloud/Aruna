"use client";

import { Building2, Layers3, PackagePlus, ReceiptText } from "lucide-react";
import type { BillingPeriod, PricingRow, UnitForm } from "../types/pricing.types";
import type { AddonModule, SelectedAddonModule } from "../types/addon-module.types";
import type { SetupSystemTax } from "../services/system-tax.service";

type PricingSummaryProps = {
  billingPeriod: BillingPeriod;
  companyTypeName?: string;
  companyTypeSubtotal?: number;
  rows: PricingRow[];
  unitMap: Record<string, UnitForm[]>;
  fallbackUnitMap?: Record<string, UnitForm[]>;
  addonModules: AddonModule[];
  selectedAddons: SelectedAddonModule[];
  subtotal: number;
  taxes: Array<SetupSystemTax & { amount: number }>;
  taxAmount: number;
  grandTotal: number;
};

const rupiah = (value: number) => `Rp ${Number(value || 0).toLocaleString("id-ID")}`;

function SectionHeading({ icon: Icon, title, description }: {
  icon: typeof Building2;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-2">
      <div className="flex items-center gap-2 text-sm font-bold text-[var(--fg)]">
        <Icon size={16} className="text-[var(--brand-primary)]" />
        {title}
      </div>
      <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">{description}</p>
    </div>
  );
}

function AmountRow({ label, amount, muted = false }: { label: string; amount: string; muted?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2">
      <span className={`min-w-0 text-sm ${muted ? "text-[var(--text-soft)]" : "text-[var(--fg)]"}`}>{label}</span>
      <span className={`shrink-0 text-right text-sm font-semibold tabular-nums ${muted ? "text-[var(--text-soft)]" : "text-[var(--fg)]"}`}>{amount}</span>
    </div>
  );
}

export default function PricingSummary({
  billingPeriod,
  companyTypeName,
  companyTypeSubtotal = 0,
  rows,
  unitMap,
  fallbackUnitMap = {},
  addonModules,
  selectedAddons,
  subtotal,
  taxes,
  taxAmount,
  grandTotal,
}: PricingSummaryProps) {
  const periodLabel = billingPeriod === "yearly" ? "tahun" : "bulan";
  const unitLines = rows.map((row) => {
    const current = Array.isArray(unitMap[row.id]) ? unitMap[row.id] : [];
    const stored = Array.isArray(fallbackUnitMap[row.id]) ? fallbackUnitMap[row.id] : [];
    const units = current.length ? current : stored;
    const count = units.length || row.unitCount;
    const unitPrice = Number(row.price_per_unit || (row.unitCount ? row.subtotal / row.unitCount : 0));
    return { row, units, count, unitPrice, subtotal: unitPrice * count };
  });
  const unitSubtotal = unitLines.reduce((sum, line) => sum + line.subtotal, 0);
  const addonLines = selectedAddons.map((addon) => {
    const module = addonModules.find((item) => item.id === addon.module_id);
    const currentPrice = Number(billingPeriod === "yearly" ? module?.yearly_price : module?.monthly_price);
    const price = Number.isFinite(currentPrice) && currentPrice > 0
      ? currentPrice
      : addon.billing_period === billingPeriod ? Number(addon.price || 0) : 0;
    return { ...addon, price };
  });
  const addonSubtotal = addonLines.reduce((sum, addon) => sum + addon.price, 0);
  const invoiceTotal = Number.isFinite(grandTotal) && grandTotal >= 0
    ? grandTotal
    : subtotal + taxAmount;
  const displayedSubtotal = Number.isFinite(subtotal)
    ? subtotal
    : companyTypeSubtotal + unitSubtotal + addonSubtotal;

  return (
    <div>
      <header className="flex items-center gap-3 border-t border-[var(--border-soft)] px-5 py-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]">
          <ReceiptText size={19} />
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-bold text-[var(--fg)]">Ringkasan Langganan</h2>
          <p className="mt-0.5 text-xs text-[var(--text-soft)]">Rincian biaya paket {billingPeriod === "yearly" ? "tahunan" : "bulanan"} Anda.</p>
        </div>
        <div className="ml-auto shrink-0 text-right">
          <p className="text-[10px] text-[var(--text-soft)]">Periode</p>
          <p className="text-xs font-bold capitalize text-[var(--fg)]">{billingPeriod === "yearly" ? "Tahunan" : "Bulanan"}</p>
        </div>
      </header>

      {companyTypeName && (
        <section className="mx-5 my-3 rounded-xl border border-[var(--border-soft)] px-4 py-3">
          <SectionHeading icon={Building2} title="Company Type" description="Biaya langganan untuk bentuk badan usaha perusahaan." />
          <AmountRow label={companyTypeName} amount={rupiah(companyTypeSubtotal)} />
        </section>
      )}

      <section className="mx-5 my-3 rounded-xl border border-[var(--border-soft)] px-4 py-3">
        <SectionHeading icon={Layers3} title="Company Units (Unit Usaha)" description="Harga bidang usaha dihitung untuk setiap unit yang dibuat pada bidang tersebut." />
        {unitLines.length ? unitLines.map(({ row, units, count, unitPrice }) => (
          <div key={row.id} className="py-1">
            <div className="flex items-center gap-2 py-2 text-sm font-semibold text-[var(--brand-primary)]">
              <span aria-hidden="true">›</span><span>{row.nama}</span>
            </div>
            <div className="ml-5 border-l border-[var(--border-soft)] pl-3">
              {Array.from({ length: count }, (_, index) => (
                <AmountRow key={`${row.id}-${index}`} muted label={`– ${units[index]?.nama_unit?.trim() || `Unit Usaha ${index + 1}`}`} amount={rupiah(unitPrice)} />
              ))}
            </div>
          </div>
        )) : <p className="py-2 text-sm text-[var(--text-soft)]">Belum ada unit usaha yang dipilih.</p>}
      </section>

      <section className="mx-5 my-3 rounded-xl border border-[var(--border-soft)] px-4 py-3">
        <SectionHeading icon={PackagePlus} title="Add-on Menu" description="Fitur tambahan yang dipilih untuk melengkapi dashboard perusahaan." />
        {addonLines.length ? addonLines.map((addon) => (
          <AmountRow key={addon.module_id} label={addon.module_name} amount={rupiah(addon.price)} />
        )) : <p className="py-2 text-sm text-[var(--text-soft)]">Tidak ada add-on yang dipilih.</p>}
      </section>

      <section className="mx-5 my-3 rounded-xl border border-[var(--border-soft)] px-4 py-3">
        <div className="ml-auto w-full max-w-sm space-y-1">
          <AmountRow label="Total" amount={rupiah(displayedSubtotal)} muted />
          {taxes.length > 0 ? taxes.map((tax) => (
            <AmountRow key={tax.id} label={`${tax.name} (${tax.rate}%)`} amount={rupiah(tax.amount)} muted />
          )) : <AmountRow label="PPN" amount="—" muted />}
          <div className="mt-2 flex items-center justify-between gap-4 border-t border-[var(--border-soft)] pt-3">
            <div>
              <p className="text-sm font-bold text-[var(--fg)]">Grand Total</p>
              <p className="mt-0.5 text-[10px] text-[var(--text-soft)]">Tagihan per {periodLabel}</p>
            </div>
            <p className="text-lg font-extrabold tabular-nums text-[var(--brand-primary)]">{rupiah(invoiceTotal)}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
