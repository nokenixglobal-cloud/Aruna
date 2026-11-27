"use client";

import { useState } from "react";

type Props = { product?: any };

export default function ProductTabs({ product }: Props) {
  const [tab, setTab] = useState<"description" | "specification">("description");
  const brand = product?.brand_name || product?.brand?.name || product?.brand_configuration?.name;
  const specificationCandidates: Array<[string, unknown]> = [
    ["Kategori", product?.category_name || product?.category?.name],
    ["Merek", brand],
    ["Kode produk", product?.sku || product?.product_code],
    ["Berat", product?.weight ? `${product.weight} kg` : null],
    ["Satuan", product?.unit_name || product?.unit || product?.base_unit?.symbol],
    ["Kondisi", product?.condition],
  ];
  const specifications = specificationCandidates.filter(
    ([, value]) => value !== null && value !== undefined && String(value).trim() !== "",
  );

  return (
    <section className="overflow-hidden rounded-3xl border border-[var(--border-soft)] bg-[var(--card)] text-[var(--fg)] shadow-sm">
      <div className="flex border-b border-[var(--border-soft)] bg-[var(--surface-soft)]">
        {([
          ["description", "Deskripsi"],
          ["specification", "Spesifikasi"],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            aria-selected={tab === key}
            className={`relative px-5 py-4 text-sm font-semibold transition-colors ${tab === key ? "text-[var(--brand-primary)]" : "text-[var(--text-soft)] hover:text-[var(--fg)]"}`}
          >
            {label}
            {tab === key && <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[var(--brand-primary)]" />}
          </button>
        ))}
      </div>

      <div className="p-5 text-sm leading-7 text-[var(--text-soft)] sm:p-6">
        {tab === "description" ? (
          <div className="whitespace-pre-line">
            {product?.description || product?.short_description || "Deskripsi produk belum tersedia."}
          </div>
        ) : specifications.length ? (
          <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
            {specifications.map(([label, value]) => (
              <div key={label} className="flex items-start justify-between gap-4 border-b border-[var(--border-soft)] pb-3">
                <dt className="text-[var(--text-soft)]">{label}</dt>
                <dd className="text-right font-medium text-[var(--fg)]">{String(value)}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p>Spesifikasi produk belum tersedia.</p>
        )}
      </div>
    </section>
  );
}
