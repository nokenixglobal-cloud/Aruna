//===========================================================
// apps\web\app\dashboard\(company)\keuangan\anggaran\page.tsx
//===========================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Wallet,
  PieChart,
  AlertTriangle,
  Plus,
  Calendar,
  ChevronDown,
  ChevronRight,
  DollarSignIcon,
} from "lucide-react";
import Link from "next/link";

import PageHeader from "@/components/ui/common/PageHeader";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import EmptyState from "@/components/ui/common/EmptyState";
import ActionButton from "@/components/ui/buttons/ActionButton";
import axios from "@/lib/axios";

/* ================= TYPES ================= */
type BudgetItem = {
  id: string;
  expense_category_name: string;
  expense_type_name?: string;
  budget_amount: number;
  realization_total?: number;
};

type Allocation = {
  id: string;
  name: string;
  company_unit_uuid?: string;
  items: BudgetItem[];
};

type Budget = {
  id: string;
  name: string;
  period_month: number;
  period_year: number;
  status: "draft" | "active" | "closed";
  allocations: Allocation[];
};

export default function AnggaranPage() {
  const router = useRouter();

  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);

  /* ================= UI STATE ================= */
  const [openBudget, setOpenBudget] = useState<Record<string, boolean>>({});
  const [openCategory, setOpenCategory] =
    useState<Record<string, Record<string, boolean>>>({});
  const [openAllocation, setOpenAllocation] =
    useState<Record<string, boolean>>({});    

  /* ================= FETCH ================= */
  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const res = await axios.get("/company/accounting/budgets");
        if (mounted) {
          setBudgets(res.data);
          setLoading(false);
        }
      } catch {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  /* ================= SORTING (FIX TOTAL) ================= */
  const statusPriority: Record<string, number> = {
    active: 0, // PALING ATAS
    draft: 1,  // PREPARED
    closed: 2, // PALING BAWAH
  };

  const sortedBudgets = useMemo(() => {
    return [...budgets].sort((a, b) => {
      const pa = statusPriority[a.status] ?? 99;
      const pb = statusPriority[b.status] ?? 99;
      return pa - pb;
    });
  }, [budgets]);

/* ================= SUMMARY ================= */

  const totalAnggaran = budgets.reduce((sum, b) => {
    const allocationTotal = (b.allocations || []).reduce((aSum, alloc) => {
      const itemsTotal = (alloc.items || []).reduce(
        (iSum, i) => iSum + Number(i.budget_amount || 0),
        0
      );
      return aSum + itemsTotal;
    }, 0);

    return sum + allocationTotal;
  }, 0);

  const totalRealisasi = budgets.reduce((sum, b) => {
    const allocationTotal = (b.allocations || []).reduce((aSum, alloc) => {
      const itemsTotal = (alloc.items || []).reduce(
        (iSum, i) => iSum + Number(i.realization_total || 0),
        0
      );
      return aSum + itemsTotal;
    }, 0);

    return sum + allocationTotal;
  }, 0);

  const sisa = totalAnggaran - totalRealisasi;

  /* ================= UI ================= */
  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Anggaran"
        subtitle="Perencanaan, kontrol, dan realisasi anggaran perusahaan"
        icon={<DollarSignIcon size={24} />}
        className="mt-8"
        actions={
          <Link href="/dashboard/keuangan/anggaran/tambah">
            <ActionButton
              label="Tambah Anggaran"
							icon={<Plus size={20} />}
              variant="secondary"
            />
          </Link>
        }
      />

      {/* SUMMARY */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <SummaryCard
          title="Total Anggaran"
          value={`Rp ${totalAnggaran.toLocaleString("id-ID")}`}
          icon={Wallet}
        />
        <SummaryCard
          title="Realisasi"
          value={`Rp ${totalRealisasi.toLocaleString("id-ID")}`}
          icon={PieChart}
        />
        <SummaryCard
          title={sisa >= 0 ? "Sisa Anggaran" : "Over Budget"}
          value={`Rp ${Math.abs(sisa).toLocaleString("id-ID")}`}
          icon={AlertTriangle}
        />
      </div>

      {loading && (
        <p className="text-sm text-gray-500 dark:text-slate-400">
          Memuat data anggaran...
        </p>
      )}

      {!loading && sortedBudgets.length === 0 && (
        <EmptyState
          title="Belum ada anggaran"
          description="Anggaran akan muncul setelah dibuat."
        />
      )}

      {/* ================= LIST ================= */}
      <div className="space-y-4">
        {sortedBudgets.map((b) => {
const total = (b.allocations || []).reduce(
  (sumAlloc, alloc) =>
    sumAlloc +
    (alloc.items || []).reduce(
      (s, i) => s + Number(i.budget_amount),
      0
    ),
  0
);

          const isOpen = Boolean(openBudget[b.id]);

          return (
            <GlassCard key={b.id} className="space-y-4">
              {/* HEADER */}
              <div className="flex items-center justify-between select-none">

                {/* KIRI (klik buka tutup + info) */}
                <div
                  onClick={() =>
                    setOpenBudget((prev) => ({
                      ...prev,
                      [b.id]: !prev[b.id],
                    }))
                  }
                  className="cursor-pointer"
                >
                  <h3 className="text-lg font-bold flex items-center gap-2">
                    {isOpen ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                    {b.name}
                  </h3>

                  <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-slate-400 mt-1">
                    <span className="flex items-center gap-1">
                      <Calendar size={14} />
                      {b.period_month}/{b.period_year}
                    </span>

                    {/* STATUS + TOMBOL REVISI SEKALIGUS */}
                    <div className="flex items-center gap-2">
                      <span className="capitalize">{b.status}</span>

                      {b.status === "active" && (
                        <ActionButton
                          size="sm"
                          variant="secondary"
                          onClick={(e) => {
                            e.stopPropagation(); // supaya tidak ikut toggle buka/tutup
                            router.push(`/dashboard/keuangan/anggaran/periode/${b.id}/revisi`);
                          }}
                        >
                          Revisi Anggaran
                        </ActionButton>
                      )}
                    </div>
                  </div>
                </div>

                {/* KANAN (hanya total) */}
                <div className="font-semibold">
                  Rp {total.toLocaleString("id-ID")}
                </div>
              </div>


{/* UNIT USAHA → KATEGORI → ITEM */}
{isOpen && (
  <div className="space-y-3 pt-2">

    {(() => {

      const groupedUnit = b.allocations || [];

      return groupedUnit.map((alloc) => {

        const unit = alloc.name;
        const unitItems = alloc.items || [];

        const groupedCategory = Object.groupBy(
          unitItems,
          (i) => i.expense_category_name
        );

        const isUnitOpen = openAllocation[b.id + "_" + alloc.id];

        return (
          <div key={unit} className="border rounded-xl overflow-hidden">

            {/* HEADER UNIT USAHA */}
            <div
              onClick={() =>
              setOpenAllocation((prev) => ({
                ...prev,
                [b.id + "_" + alloc.id]: !prev[b.id + "_" + alloc.id],
              }))
              }
              className="flex items-center gap-2 px-4 py-3 cursor-pointer font-semibold bg-blue-50 dark:bg-blue-900/20"
            >
              {isUnitOpen ? (
                <ChevronDown size={16} />
              ) : (
                <ChevronRight size={16} />
              )}

              {unit}
            </div>

            {/* CATEGORY */}
            {isUnitOpen && (
               <div className="space-y-2 pl-2 border-l border-gray-200 dark:border-slate-700 pl-4 pb-2">

                {Object.entries(groupedCategory).map(([category, items]) => {

                  const isCatOpen =
                    Boolean(openCategory[b.id]?.[category]);

                  const catTotal = items!.reduce(
                    (s, i) => s + Number(i.budget_amount),
                    0
                  );

                  return (
                    <div
                      key={category}
                      className={`ml-6 my-2 rounded-xl overflow-hidden transition
                        ${
                          isCatOpen
                            ? "border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900/40"
                            : "border border-gray-200 dark:border-slate-700"
                        }
                      `}
                    >

                      {/* CATEGORY HEADER */}
                      <div
                        onClick={() =>
                          setOpenCategory((prev) => ({
                            ...prev,
                            [b.id]: {
                              ...(prev[b.id] || {}),
                              [category]: !prev[b.id]?.[category],
                            },
                          }))
                        }
                        className="grid grid-cols-[1.5fr_1fr] px-4 py-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-slate-800 transition"
                      >
                        <div className="flex items-center gap-2 font-medium">
                          {isCatOpen ? (
                            <ChevronDown size={16} />
                          ) : (
                            <ChevronRight size={16} />
                          )}

                          {category}
                        </div>

                        <div className="text-right font-semibold">
                          Rp {catTotal.toLocaleString("id-ID")}
                        </div>
                      </div>

                      {/* ITEMS */}
                      {isCatOpen &&
                        items!.map((i, idx) => {

                          const real = Number(
                            i.realization_total ?? 0
                          );

                          const sisaItem =
                            Number(i.budget_amount) - real;

                          return (
                            <div
                              key={i.id}
                              className="grid grid-cols-[40px_70px_1.5fr_1fr_1fr] px-6 py-1.5 text-sm items-center bg-white dark:bg-slate-900 hover:bg-gray-50 dark:hover:bg-slate-800 transition"
                            >

                              {/* No */}
                              <div className="text-xs text-gray-400 dark:text-slate-500 text-center">
                                {idx + 1}
                              </div>

                              {/* Aksi */}
                              <div className="flex justify-center">
                                <RowActionMenu
                                  actions={[
                                    {
                                      label: "Lihat Detail",
                                      onClick: () =>
                                        router.push(
                                          `/dashboard/keuangan/anggaran/${b.id}?item=${i.id}`
                                        ),
                                    },
                                    {
                                      label: "Ajukan Permintaan Dana",
                                      onClick: () =>
                                        router.push(
                                          `/dashboard/keuangan/anggaran/permintaan-dana?budget=${b.id}&item=${i.id}`
                                        ),
                                    },
                                  ]}
                                />
                              </div>

                              {/* Jenis */}
                              <div>{i.expense_type_name ?? "-"}</div>

                              {/* Realisasi */}
                              <div className="text-right">
                                Rp {real.toLocaleString("id-ID")}
                              </div>

                              {/* Sisa */}
                              <div
                                className={`text-right font-semibold ${
                                  sisaItem >= 0
                                    ? "text-green-600"
                                    : "text-red-600"
                                }`}
                              >
                                Rp {Math.abs(sisaItem).toLocaleString("id-ID")}
                              </div>

                            </div>
                          );
                        })}

                    </div>
                  );
                })}

              </div>
            )}

          </div>
        );

      });

    })()}

  </div>
)}
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
}
