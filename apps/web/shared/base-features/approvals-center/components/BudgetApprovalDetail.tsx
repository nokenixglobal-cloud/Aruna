"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Layers3, Wallet } from "lucide-react";

import axios from "@/lib/axios";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import EmptyState from "@/components/ui/common/EmptyState";

type BudgetItem = {
  expense_category_name?: string | null;
  expense_type_name?: string | null;
  budget_amount?: number | string | null;
  note?: string | null;
};

type BudgetAllocation = {
  id: string;
  name?: string | null;
  items?: BudgetItem[];
};

type BudgetDetail = {
  id: string;
  name?: string | null;
  period_year?: number | string | null;
  period_month?: number | string | null;
  status?: string | null;
  total_budget?: number | string | null;
  is_revision?: boolean;
  allocations?: BudgetAllocation[];
};

const currency = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const monthNames = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

function money(value: BudgetItem["budget_amount"] | BudgetDetail["total_budget"]) {
  return currency.format(Number(value ?? 0));
}

export default function BudgetApprovalDetail({
  budgetId,
}: {
  budgetId: string;
}) {
  const [budget, setBudget] = useState<BudgetDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    axios
      .get(`/company/accounting/budgets/${encodeURIComponent(budgetId)}`, {
        withCredentials: true,
      })
      .then((response) => {
        const result = response.data?.budget ?? response.data?.data ?? response.data;
        if (mounted) setBudget(result ?? null);
      })
      .catch((requestError) => {
        if (mounted) {
          setError(
            requestError?.response?.data?.message ||
              "Rincian anggaran belum dapat dimuat.",
          );
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [budgetId]);

  if (loading) {
    return (
      <GlassCard className="animate-pulse space-y-4 p-5 sm:p-6">
        <div className="h-5 w-48 rounded bg-[var(--surface-soft)]" />
        <div className="h-20 rounded-xl bg-[var(--surface-soft)]" />
        <div className="h-24 rounded-xl bg-[var(--surface-soft)]" />
      </GlassCard>
    );
  }

  if (error || !budget) {
    return (
      <GlassCard className="p-5 sm:p-6">
        <EmptyState
          variant="dashed"
          icon={<Wallet size={26} />}
          title="Rincian anggaran belum tersedia"
          description={error || "Data anggaran tidak ditemukan."}
        />
      </GlassCard>
    );
  }

  const period = budget.period_month && budget.period_year
    ? `${monthNames[Number(budget.period_month) - 1] ?? "Periode"} ${budget.period_year}`
    : "Periode tidak tersedia";
  const allocations = budget.allocations ?? [];

  return (
    <section className="space-y-3" aria-label="Rincian anggaran untuk approval">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <SummaryCard
          icon={CalendarDays}
          title="Periode Anggaran"
          value={period}
          tone="info"
          variant="glass"
          iconStyle="soft"
        />
        <SummaryCard
          icon={Wallet}
          title="Total Anggaran"
          value={money(budget.total_budget)}
          tone="success"
          variant="glass"
          iconStyle="soft"
        />
        <SummaryCard
          icon={Layers3}
          title="Alokasi"
          value={`${allocations.length} alokasi`}
          tone="warning"
          variant="glass"
          iconStyle="soft"
        />
      </div>

      <GlassCard className="space-y-4 p-5 sm:p-6">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-soft)]">
            {budget.is_revision ? "Revisi Anggaran" : "Anggaran"}
          </p>
          <h3 className="mt-1 text-base font-bold text-[var(--fg)]">
            {budget.name || "Rincian Anggaran"}
          </h3>
          <p className="mt-1 text-xs text-[var(--text-soft)]">
            Periksa alokasi, kategori, jenis pengeluaran, dan nominal sebelum memberi keputusan.
          </p>
        </div>

        {allocations.length === 0 ? (
          <EmptyState
            variant="dashed"
            icon={<Layers3 size={24} />}
            title="Belum ada alokasi"
            description="Draft ini belum memiliki rincian alokasi anggaran."
          />
        ) : (
          <div className="divide-y divide-[var(--border-soft)]">
            {allocations.map((allocation, allocationIndex) => {
              const categories = new Map<string, BudgetItem[]>();
              for (const item of allocation.items ?? []) {
                const category = item.expense_category_name || "Kategori lainnya";
                categories.set(category, [...(categories.get(category) ?? []), item]);
              }

              const allocationTotal = (allocation.items ?? []).reduce(
                (sum, item) => sum + Number(item.budget_amount ?? 0),
                0,
              );

              return (
                <div key={allocation.id || `${allocation.name}-${allocationIndex}`} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-2.5">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-primary-soft)] text-[10px] font-bold text-[var(--brand-primary)]">
                        {allocationIndex + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[var(--brand-primary)]">
                          {allocation.name || "Alokasi Anggaran"}
                        </p>
                        <p className="mt-0.5 text-[10px] text-[var(--text-soft)]">
                          {(allocation.items ?? []).length} jenis pengeluaran
                        </p>
                      </div>
                    </div>
                    <p className="shrink-0 text-xs font-bold text-[var(--fg)]">
                      {money(allocationTotal)}
                    </p>
                  </div>

                  <div className="mt-3 space-y-3 pl-8">
                    {Array.from(categories.entries()).map(([category, items]) => (
                      <div key={category}>
                        <p className="text-xs font-semibold text-[var(--fg)]">{category}</p>
                        <div className="mt-1.5 space-y-1.5 border-l border-[var(--border-soft)] pl-3">
                          {items.map((item, itemIndex) => (
                            <div key={`${item.expense_type_name}-${itemIndex}`} className="flex items-start justify-between gap-3 text-[11px]">
                              <div className="min-w-0">
                                <p className="font-medium text-[var(--text-soft)]">
                                  {item.expense_type_name || "Jenis pengeluaran"}
                                </p>
                                {item.note && (
                                  <p className="mt-0.5 break-words text-[10px] text-[var(--text-soft)]">
                                    {item.note}
                                  </p>
                                )}
                              </div>
                              <p className="shrink-0 font-semibold text-[var(--fg)]">
                                {money(item.budget_amount)}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </GlassCard>
    </section>
  );
}
