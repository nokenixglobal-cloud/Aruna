import { CalendarDays, Layers3, PackagePlus, ReceiptText } from "lucide-react";
import { asRecord, firstValue } from "../utils/approval-detail.utils";

type Props = {
  pricing: Record<string, any>;
  unitsByBusiness: Record<string, any>;
  businessAreas: Record<string, any>;
};

const amount = (value: unknown) => {
  const numeric = Number(value);
  return Number.isFinite(numeric)
    ? `Rp ${Math.round(numeric).toLocaleString("id-ID")}`
    : "—";
};

const numeric = (value: unknown, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

function SectionTitle({ icon: Icon, title, caption }: { icon: typeof Layers3; title: string; caption?: string }) {
  return (
    <div className="mb-2 flex items-start gap-2.5">
      <span className="mt-0.5 text-[var(--brand-primary)]"><Icon size={16} /></span>
      <div>
        <h3 className="text-xs font-bold text-[var(--fg)]">{title}</h3>
        {caption && <p className="mt-0.5 text-[10px] leading-4 text-[var(--text-soft)]">{caption}</p>}
      </div>
    </div>
  );
}

function PriceLine({ label, value, subdued = false }: { label: string; value: string; subdued?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-4 py-1.5">
      <span className={`min-w-0 text-xs ${subdued ? "text-[var(--text-soft)]" : "text-[var(--fg)]"}`}>{label}</span>
      <span className={`shrink-0 text-right text-xs font-semibold tabular-nums ${subdued ? "text-[var(--text-soft)]" : "text-[var(--fg)]"}`}>{value}</span>
    </div>
  );
}

export default function PricingBreakdown({ pricing, unitsByBusiness, businessAreas }: Props) {
  const detail = Array.isArray(pricing.detail)
    ? pricing.detail
    : Array.isArray(pricing.details)
      ? pricing.details
      : [];
  const addons = Array.isArray(pricing.addons) ? pricing.addons : [];
  const typeRecord = asRecord(pricing.company_type);
  const companyTypeName = firstValue(typeRecord, ["name", "nama", "company_type_name"])
    || (typeof pricing.company_type === "string" ? pricing.company_type : null);
  const companyTypeSubtotal = numeric(pricing.company_type_subtotal ?? typeRecord.price ?? typeRecord.subtotal);
  const period = String(pricing.billing_period ?? pricing.billing_cycle ?? "").toLowerCase();
  const periodLabel = period === "yearly" || period === "annual" || period === "year" ? "Tahunan" : period ? "Bulanan" : "Tidak dicatat";

  const businessLines = detail.map((raw: unknown, index: number) => {
    const row = asRecord(raw);
    const id = String(row.id ?? row.bidang_usaha_id ?? index);
    const units = Array.isArray(unitsByBusiness[id]) ? unitsByBusiness[id] : [];
    const count = Math.max(0, Math.floor(numeric(row.unitCount ?? row.unit_count ?? row.unit_count_total, units.length)));
    const unitPrice = numeric(row.price_per_unit ?? row.pricePerUnit ?? row.price, count > 0 ? numeric(row.subtotal) / count : 0);
    const subtotal = numeric(row.subtotal, unitPrice * count);
    const name = String(businessAreas[id] ?? row.nama ?? row.name ?? row.business_name ?? `Bidang Usaha ${index + 1}`);
    const discountAmount = numeric(row.discount_rp ?? row.discount_amount);
    const discountPercent = numeric(row.discount_pct ?? row.discount_percent);
    return { id, units, count, unitPrice, subtotal, name, discountAmount, discountPercent };
  });

  const addonLines = addons.map((raw: unknown) => {
    const addon = asRecord(raw);
    return {
      id: String(addon.module_id ?? addon.id ?? addon.module_code ?? addon.module_name),
      name: String(addon.module_name ?? addon.name ?? addon.module_code ?? "Add-on"),
      price: numeric(addon.price ?? addon.amount),
    };
  });
  const calculatedSubtotal = companyTypeSubtotal
    + businessLines.reduce((sum: number, row: { subtotal: number }) => sum + row.subtotal, 0)
    + addonLines.reduce((sum: number, row: { price: number }) => sum + row.price, 0);
  const subtotal = numeric(pricing.subtotal, calculatedSubtotal);
  const taxes = Array.isArray(pricing.taxes) ? pricing.taxes : [];
  const taxAmount = numeric(pricing.tax_amount ?? pricing.taxAmount, taxes.reduce((sum: number, tax: unknown) => sum + numeric(asRecord(tax).amount), 0));
  const grandTotal = numeric(pricing.total ?? pricing.grand_total ?? pricing.grandTotal, subtotal + taxAmount);

  return (
    <div className="divide-y divide-[var(--border-soft)]">
      <div className="flex items-center justify-between gap-3 pb-3">
        <p className="text-xs text-[var(--text-soft)]">Periode berlangganan</p>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-primary-soft)] px-2.5 py-1 text-[10px] font-bold text-[var(--brand-primary)]"><CalendarDays size={12} />{periodLabel}</span>
      </div>

      {companyTypeName && (
        <section className="py-3">
          <SectionTitle icon={ReceiptText} title="Company Type" caption="Biaya paket untuk bentuk badan usaha." />
          <PriceLine label={String(companyTypeName)} value={amount(companyTypeSubtotal)} />
        </section>
      )}

      <section className="py-3">
        <SectionTitle icon={Layers3} title="Bidang Usaha & Unit" caption="Biaya bidang dihitung untuk setiap unit yang didaftarkan." />
        {businessLines.length ? businessLines.map((line: typeof businessLines[number]) => (
          <div key={line.id} className="py-1">
            <div className="flex items-start justify-between gap-4">
              <p className="text-xs font-semibold text-[var(--fg)]">{line.name}<span className="ml-1.5 font-normal text-[var(--text-soft)]">· {line.count} unit</span></p>
              <span className="shrink-0 text-xs font-bold tabular-nums text-[var(--fg)]">{amount(line.subtotal)}</span>
            </div>
            <div className="ml-2 mt-1 border-l border-[var(--border-soft)] pl-3">
              {Array.from({ length: line.count }, (_, index) => {
                const unit = asRecord(line.units[index]);
                const unitName = firstValue(unit, ["nama_unit", "unit_name", "nama"]) || `Unit Usaha ${index + 1}`;
                return <PriceLine key={`${line.id}-${index}`} label={String(unitName)} value={amount(line.unitPrice)} subdued />;
              })}
              {line.discountAmount > 0 && <PriceLine label="Potongan harga" value={`− ${amount(line.discountAmount)}`} subdued />}
              {line.discountPercent > 0 && <PriceLine label="Diskon" value={`${line.discountPercent}%`} subdued />}
            </div>
          </div>
        )) : <p className="py-1 text-xs text-[var(--text-soft)]">Belum ada rincian bidang usaha.</p>}
      </section>

      <section className="py-3">
        <SectionTitle icon={PackagePlus} title="Add-on Menu" caption="Fitur tambahan untuk dashboard perusahaan." />
        {addonLines.length ? addonLines.map((addon: typeof addonLines[number]) => <PriceLine key={addon.id} label={addon.name} value={amount(addon.price)} />) : <p className="py-1 text-xs text-[var(--text-soft)]">Tidak ada add-on yang dipilih.</p>}
      </section>

      <section className="space-y-1 pt-3">
        <PriceLine label="Subtotal paket" value={amount(subtotal)} subdued />
        {taxes.length ? taxes.map((raw: unknown, index: number) => {
          const tax = asRecord(raw);
          return <PriceLine key={String(tax.id ?? tax.code ?? index)} label={`${tax.name ?? tax.code ?? "Pajak"}${tax.rate != null ? ` (${tax.rate}%)` : ""}`} value={amount(tax.amount)} subdued />;
        }) : <PriceLine label="PPN" value="Belum diterapkan" subdued />}
        <div className="mt-2 flex items-center justify-between gap-4 border-t border-[var(--border-soft)] pt-3">
          <span className="text-sm font-bold text-[var(--fg)]">Grand Total</span>
          <span className="text-base font-extrabold tabular-nums text-[var(--brand-primary)]">{amount(grandTotal)}</span>
        </div>
      </section>
    </div>
  );
}
