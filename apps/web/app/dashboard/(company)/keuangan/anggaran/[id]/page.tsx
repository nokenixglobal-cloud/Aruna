//================================================================
// apps\web\app\dashboard\(company)\keuangan\anggaran\[id]\page.tsx
//================================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useSearchParams } from "next/navigation";

import {
  ArrowLeft,
  Edit3,
  Lock,
  AlertTriangle,
  Wallet,
  TrendingUp,
  Activity,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StatusPill from "@/components/ui/common/StatusPill";
import CartTable from "@/components/ui/tables/CartTable";
import axios from "@/lib/axios";

/* ================= TYPES ================= */
type BudgetItemDetail = {
  id: string;
  expense_category_name: string;
  expense_type_name?: string | null;
  budget_amount: number;
  realization_total?: number | null;
  status?: "active" | "closed";
  note?: string | null;
};

type Transaksi = {
  tanggal: string;
  bukti: string;
  keterangan: string;
  nominal: number;
  status: "approved" | "pending";
};

export default function DetailJenisAnggaranPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();

  const budgetId = params.id;
  const [budgetStatus, setBudgetStatus] =
    useState<"prepared" | "active" | "closed" | null>(null);

  const itemId = searchParams.get("item");

  const [loading, setLoading] = useState(true);
  const [item, setItem] = useState<BudgetItemDetail | null>(null);

  /* ================= FETCH ITEM ================= */
  useEffect(() => {
    if (!budgetId || !itemId) return;

    (async () => {
      try {
        const res = await axios.get(
          `/company/accounting/budgets/${budgetId}`
        );

        setBudgetStatus(res.data?.status ?? null);

        const foundItem =
          res.data?.items?.find((i: any) => i.id === itemId) ?? null;

        setItem(foundItem);
      } catch (e) {
        console.error("FETCH ITEM ERROR", e);
        setItem(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [budgetId, itemId]);


  const totalAnggaran = Number(item?.budget_amount ?? 0);
  const totalRealisasi = Number(item?.realization_total ?? 0);
  const sisa = totalAnggaran - totalRealisasi;
  const over = sisa < 0;
  const isRevised = Boolean(item?.note);
  const transaksi: Transaksi[] = [];

  return (
    <div className="w-full px-4 pb-24 space-y-6">
      <PageHeader
        title={item?.expense_type_name ?? "Detail Jenis Anggaran"}
        subtitle={
          item
            ? `Kategori: ${item.expense_category_name}`
            : "Memuat…"
        }
        actions={
          <div className="flex gap-2">
            <ActionButton
              variant="outline"
              icon={ArrowLeft}
              onClick={() => router.back()}
            >
              Kembali
            </ActionButton>
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <SummaryCard
          title="Total Anggaran"
          value={`Rp ${totalAnggaran.toLocaleString("id-ID")}`}
          icon={Wallet}
          accent="blue"
        />
        <SummaryCard
          title="Realisasi"
          value={`Rp ${totalRealisasi.toLocaleString("id-ID")}`}
          icon={TrendingUp}
          accent="emerald"
        />
        <SummaryCard
          title={over ? "Over Budget" : "Sisa Anggaran"}
          value={`Rp ${Math.abs(sisa).toLocaleString("id-ID")}`}
          icon={AlertTriangle}
          accent={over ? "red" : "blue"}
        />
        <SummaryCard
          title="Status"
          value={
            budgetStatus === "prepared"
              ? "Prepared"
              : budgetStatus === "closed"
              ? "Tertutup"
              : "Aktif"
          }
          icon={Activity}
          accent={
            budgetStatus === "prepared"
              ? "yellow"
              : budgetStatus === "closed"
              ? "red"
              : "emerald"
          }
        />
      </div>

      <GlassCard className="space-y-4">
        <div className="flex items-start justify-between">
          <h3 className="font-semibold text-lg">
            Informasi Jenis Anggaran
          </h3>

          <ActionButton
            variant="secondary"
            icon={Edit3}
            onClick={() =>
              router.push(
                `/dashboard/keuangan/anggaran/edit?budget=${budgetId}&item=${item?.id}`
              )
            }
            disabled={!item}
          >
            Edit / Revisi
          </ActionButton>
        </div>
        {loading && (
          <p className="text-sm text-gray-500 dark:text-slate-400">
            Memuat detail…
          </p>
        )}

        {!loading && item && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">

            <div>
              <div className="text-gray-500">Kategori</div>
              <div className="font-medium">
                {item.expense_category_name}
              </div>
            </div>

            <div>
              <div className="text-gray-500">Anggaran</div>
              <div className="font-medium">
                Rp {totalAnggaran.toLocaleString("id-ID")}
              </div>
            </div>

            <div>
              <div className="text-gray-500">Jenis</div>
              <div className="font-medium">
                {item.expense_type_name ?? "-"}
              </div>
            </div>

            <div>
              <div className="text-gray-500">Realisasi</div>
              <div className="font-medium">
                Rp {totalRealisasi.toLocaleString("id-ID")}
              </div>
            </div>

            <div>
              <div className="text-gray-500">Status</div>
              <StatusPill
                active={budgetStatus === "active"}
                status={
                  budgetStatus === "prepared"
                    ? "Prepared"
                    : budgetStatus === "closed"
                    ? "Tertutup"
                    : "Aktif"
                }
              />
            </div>

            <div>
              <div className="text-gray-500">Sisa</div>
              <div
                className={`font-semibold ${
                  sisa >= 0 ? "text-green-600" : "text-red-600"
                }`}
              >
                Rp {Math.abs(sisa).toLocaleString("id-ID")}
              </div>
            </div>
            
            <div>
              <div className="text-gray-500">Keterangan Anggaran</div>
              {isRevised ? (
                <div className="font-semibold text-amber-600">
                  Anggaran Revisi
                  {item?.note && (
                    <div className="text-xs text-gray-500 mt-1">
                      Catatan: {item.note}
                    </div>
                  )}
                </div>
              ) : (
                <div className="font-medium text-slate-600">
                  Anggaran Induk
                </div>
              )}
            </div>

          </div>
        )}
      </GlassCard>

      <GlassCard>
        <h3 className="font-semibold text-lg mb-4">
          Transaksi Terkait
        </h3>

        <CartTable
          columns={[
            { key: "tanggal", label: "Tanggal" },
            { key: "bukti", label: "No Bukti" },
            { key: "keterangan", label: "Keterangan" },
            {
              key: "nominal",
              label: "Nominal",
              align: "right",
              render: (row) => `Rp ${row.nominal.toLocaleString("id-ID")}`,
            },
            {
              key: "status",
              label: "Status",
              render: (row) => (
                <StatusPill
                  active={row.status === "approved"}
                  status={row.status}
                />
              ),
            },
          ]}
          data={transaksi}
        />
      </GlassCard>
    </div>
  );
}
