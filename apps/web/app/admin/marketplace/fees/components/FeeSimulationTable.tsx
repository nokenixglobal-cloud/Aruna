"use client";

import { BadgePercent } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import IconWrapper from "@/components/ui/common/IconWrapper";
import type { FeeSettings } from "../types/marketplace-fees.types";
import { formatMoney } from "../types/marketplace-fees.types";

const SAMPLE_SUBTOTAL = 250000;

export default function FeeSimulationTable({ settings }: { settings: FeeSettings }) {
  const rate = Number(settings.percentage_rate) || 0;
  const fixed = Number(settings.fixed_amount) || 0;

  const rows = [
    {
      method: "PERCENTAGE" as const,
      label: "Persentase",
      formula: rate + "% × " + formatMoney(SAMPLE_SUBTOTAL),
      amount: Math.round(SAMPLE_SUBTOTAL * rate / 100),
    },
    {
      method: "FIXED" as const,
      label: "Nominal tetap",
      formula: formatMoney(fixed) + " per pesanan penjual",
      amount: fixed,
    },
    {
      method: "COMBINED" as const,
      label: "Gabungan",
      formula: rate + "% × " + formatMoney(SAMPLE_SUBTOTAL) + " + " + formatMoney(fixed),
      amount: Math.round(SAMPLE_SUBTOTAL * rate / 100 + fixed),
    },
  ];

  return (
    <GlassCard className="overflow-hidden p-0">
      <div className="flex items-start gap-3 px-5 py-5 sm:px-6">
        <IconWrapper icon={BadgePercent} variant="primary" size={18} />
        <div>
          <h3 className="font-bold">Simulasi potongan</h3>
          <p className="mt-1 text-sm text-[var(--text-soft)]">
            Perbandingan tiga metode dengan subtotal produk {formatMoney(SAMPLE_SUBTOTAL)}.
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[620px] border-collapse text-left">
          <thead>
            <tr className="border-y border-[var(--border-soft)] bg-[var(--surface-soft)] text-xs uppercase tracking-wide text-[var(--text-soft)]">
              <th className="px-5 py-3 font-semibold sm:px-6">Metode</th>
              <th className="px-5 py-3 font-semibold">Perhitungan</th>
              <th className="px-5 py-3 text-right font-semibold sm:px-6">Estimasi biaya</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const selected = row.method === settings.calculation_method;
              return (
                <tr
                  key={row.method}
                  className={selected
                    ? "border-b border-[var(--border-soft)] bg-[var(--brand-primary-soft)]/55 last:border-b-0"
                    : "border-b border-[var(--border-soft)] last:border-b-0"}
                >
                  <td className="px-5 py-4 sm:px-6">
                    <span className="font-semibold">{row.label}</span>
                    {selected && (
                      <span className="ml-2 inline-flex rounded-full bg-[var(--primary)]/10 px-2 py-0.5 text-[10px] font-semibold text-[var(--primary)]">
                        Dipilih
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-sm text-[var(--text-soft)]">{row.formula}</td>
                  <td className="px-5 py-4 text-right font-bold tabular-nums sm:px-6">
                    {formatMoney(row.amount)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="px-5 py-4 text-xs leading-5 text-[var(--text-soft)] sm:px-6">
        {settings.is_enabled
          ? "Metode bertanda Dipilih adalah kebijakan yang tersimpan dan digunakan saat checkout. Biaya ditanggung penjual."
          : "Simulasi ini hanya untuk perbandingan. Kebijakan nonaktif, sehingga biaya aktual saat ini Rp0."}
        {" "}Ongkos kirim tidak termasuk.
      </p>
    </GlassCard>
  );
}
