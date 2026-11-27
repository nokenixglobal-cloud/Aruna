//===================================================================
// apps\web\app\dashboard\(company)\keuangan\permintaan-dana\page.tsx
//===================================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  WalletCards,
  Clock3,
  CheckCircle2,
  Banknote,
  Filter,
  RotateCcw,
} from "lucide-react";
import {
  useRouter,
} from "next/navigation";

import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import EmptyState from "@/components/ui/common/EmptyState";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import DatePicker from "@/components/ui/forms/DatePicker";
import RowActionMenu from "@/components/ui/common/RowActionMenu";

import FundRequestStatus from "./components/FundRequestStatus";

/* =====================================================
   TYPES
===================================================== */

type FundRequestStatusType =
  | "draft"
  | "submitted"
  | "pending"
  | "approved"
  | "rejected"
  | "paid"
  | "cancelled";

type FundRequest = {
  id: string;

  request_number?: string | null;

  amount: number;
  tax_amount?: number | string | null;
  total_amount?: number | string | null;

  description?: string | null;

  needed_date?: string | null;

  payment_method?: string | null;

  receiver_name?: string | null;

  status: FundRequestStatusType;

  created_at?: string | null;

  budget_id?: string | null;

  budget_item_id?: string | null;

  budget_name?: string | null;

  expense_category_name?: string | null;

  expense_type_name?: string | null;
};

/* =====================================================
   HELPERS
===================================================== */

const formatRupiah = (
  value: number,
) =>
  `Rp ${(Number(value) || 0).toLocaleString(
    "id-ID",
  )}`;

const formatDate = (
  value?: string | null,
) => {
  if (!value) {
    return "-";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return date.toLocaleDateString(
    "id-ID",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    },
  );
};

const toLocalDateKey = (value?: string | null) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value.slice(0, 10);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const STATUS_LABEL: Record<
  FundRequestStatusType,
  string
> = {
  draft: "Draft",
  submitted: "Diajukan",
  pending: "Menunggu",
  approved: "Disetujui",
  rejected: "Ditolak",
  paid: "Dibayar",
  cancelled: "Dibatalkan",
};

/* =====================================================
   PAGE
===================================================== */

export default function PermintaanDanaPage() {
  const router = useRouter();
  const [requests, setRequests] =
    useState<FundRequest[]>([]);

  const [loading, setLoading] =
    useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] =
    useState<
      "all" | FundRequestStatusType
    >("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  /* ===================================================
     FETCH
  =================================================== */

  useEffect(() => {
    let mounted = true;

    const loadRequests =
      async () => {
        try {
          if (mounted) setLoadError(null);
          const response =
            await axios.get(
              "/company/accounting/fund-requests",
            );

          const data =
            Array.isArray(
              response.data,
            )
              ? response.data
              : response.data?.data ??
                [];

          if (mounted) {
            setRequests(data);
          }
        } catch (error) {
          console.error(
            "LOAD FUND REQUESTS ERROR",
            error,
          );

          if (mounted) {
            setRequests([]);
            setLoadError("Permintaan dana gagal dimuat. Periksa koneksi lalu muat ulang halaman.");
          }
        } finally {
          if (mounted) {
            setLoading(false);
          }
        }
      };

    loadRequests();

    return () => {
      mounted = false;
    };
  }, []);

  /* ===================================================
     SUMMARY
  =================================================== */

  const summary = useMemo(() => {
    const total = requests.length;

    const pending =
      requests.filter(
        (item) =>
          item.status ===
            "submitted" ||
          item.status === "pending",
      ).length;

    const approved =
      requests.filter(
        (item) =>
          item.status ===
          "approved",
      ).length;

    const paid =
      requests.filter(
        (item) =>
          item.status === "paid",
      ).length;

    const totalAmount =
      requests.reduce(
        (sum, item) =>
          sum +
          Number(item.total_amount ?? (Number(item.amount || 0) + Number(item.tax_amount || 0))),
        0,
      );

    return {
      total,
      pending,
      approved,
      paid,
      totalAmount,
    };
  }, [requests]);

  /* ===================================================
     FILTER
  =================================================== */

  const filteredRequests =
    useMemo(() => {
      return requests.filter((item) => {
        const matchesStatus = statusFilter === "all" || item.status === statusFilter;
        const requestDate = toLocalDateKey(item.created_at);
        const matchesFrom = !dateFrom || (Boolean(requestDate) && requestDate >= dateFrom);
        const matchesTo = !dateTo || (Boolean(requestDate) && requestDate <= dateTo);
        return matchesStatus && matchesFrom && matchesTo;
      });
    }, [requests, statusFilter, dateFrom, dateTo]);

  const hasActiveFilters = statusFilter !== "all" || Boolean(dateFrom || dateTo);

  /* ===================================================
     RENDER
  =================================================== */

  return (
    <div
      className="
        space-y-6
        px-2
        pb-24
        text-[var(--fg)]
      "
    >
      {/* =================================================
          HEADER
      ================================================= */}

      <PageHeader
        title="Permintaan Dana"
        subtitle="Kelola pengajuan, persetujuan, dan pembayaran dana perusahaan"
        icon={
          <WalletCards size={24} />
        }
        className="mt-6"
      />

      {/* =================================================
          SUMMARY
      ================================================= */}

      <div
        className="
          grid
          grid-cols-1
          gap-4
          md:grid-cols-2
          xl:grid-cols-4
        "
      >
        <SummaryCard
          title="Total Pengajuan"
          value={String(summary.total)}
          icon={WalletCards}
          accent="cyan"
        />

        <SummaryCard
          title="Menunggu"
          value={String(summary.pending)}
          icon={Clock3}
          accent="amber"
        />

        <SummaryCard
          title="Disetujui"
          value={String(summary.approved)}
          icon={CheckCircle2}
          accent="emerald"
        />

        <SummaryCard
          title="Total Nilai"
          value={formatRupiah(
            summary.totalAmount,
          )}
          icon={Banknote}
          accent="blue"
        />
      </div>

      {/* =================================================
          FILTER
      ================================================= */}

      <GlassCard className="space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)]">
              <Filter size={17} />
            </span>
            <div>
              <h2 className="text-sm font-bold text-[var(--fg)]">Filter Pengajuan</h2>
              <p className="mt-0.5 text-[10px] text-[var(--text-soft)]">Saring berdasarkan status dan tanggal pengajuan.</p>
            </div>
          </div>
          <ActionButton
            variant="ghost"
            size="sm"
            icon={RotateCcw}
            disabled={!hasActiveFilters}
            onClick={() => {
              setStatusFilter("all");
              setDateFrom("");
              setDateTo("");
            }}
          >
            Reset Filter
          </ActionButton>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:items-end">
          <SearchableSelect
            label="Status Pengajuan"
            value={statusFilter}
            onChange={(value) => setStatusFilter(value as "all" | FundRequestStatusType)}
            options={[
              { label: "Semua Status", value: "all" },
              ...Object.entries(STATUS_LABEL).map(([value, label]) => ({ label, value })),
            ]}
            placeholder="Pilih status"
          />
          <DatePicker
            label="Tanggal Pengajuan Dari"
            value={dateFrom}
            onChange={(value) => setDateFrom(value ?? "")}
            maxDate={dateTo ? new Date(`${dateTo}T00:00:00`) : undefined}
            placeholder="Pilih tanggal awal"
          />
          <DatePicker
            label="Tanggal Pengajuan Sampai"
            value={dateTo}
            onChange={(value) => setDateTo(value ?? "")}
            minDate={dateFrom ? new Date(`${dateFrom}T00:00:00`) : undefined}
            placeholder="Pilih tanggal akhir"
          />
        </div>
      </GlassCard>

      {/* =================================================
          LIST
      ================================================= */}

      <GlassCard className="overflow-hidden p-0">

        {/* =================================================
            LOADING
        ================================================= */}

        {loading && (
          <div
            className="
              flex
              min-h-[220px]
              items-center
              justify-center
            "
          >
            <div className="flex items-center gap-3">
              <span
                className="
                  h-5
                  w-5
                  animate-spin
                  rounded-full
                  border-2
                  border-[var(--border-soft)]
                  border-t-[var(--primary)]
                "
              />

              <span
                className="
                  text-sm
                  text-[var(--text-soft)]
                "
              >
                Memuat permintaan dana...
              </span>
            </div>
          </div>
        )}

        {/* =================================================
            EMPTY
        ================================================= */}

        {!loading && loadError && (
          <div className="p-5">
            <EmptyState title="Data belum dapat dimuat" description={loadError} />
          </div>
        )}

        {!loading && !loadError &&
          filteredRequests.length ===
            0 && (
            <div className="p-5">
              <EmptyState
                title={
                  !hasActiveFilters
                    ? "Belum ada permintaan dana"
                    : "Tidak ada data"
                }
                description={
                  !hasActiveFilters
                    ? "Permintaan dana akan muncul setelah pengajuan dibuat."
                    : "Tidak ditemukan permintaan dana yang sesuai dengan filter status atau tanggal."
                }
              />
            </div>
          )}

        {/* =================================================
            LIST
        ================================================= */}

        {!loading && !loadError &&
          filteredRequests.length >
            0 && (
            <div className="divide-y divide-[var(--border-soft)]">
              {filteredRequests.map(
                (request) => {
                  const statusLabel =
                    STATUS_LABEL[
                      request.status
                    ] ??
                    request.status;

                  return (
                    <div
                      key={request.id}
                      className="
                        group
                        p-4
                        transition
                        hover:bg-[var(--surface-soft)]
                        sm:p-5
                      "
                    >
                      <div
                        className="
                          flex
                          flex-col
                          gap-4
                          lg:flex-row
                          lg:items-center
                          lg:justify-between
                        "
                      >
                        {/* LEFT */}

                        <div
                          className="
                            flex
                            min-w-0
                            flex-1
                            items-start
                            gap-3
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
                              bg-[var(--brand-primary-soft)]
                              text-[var(--primary)]
                            "
                          >
                            <WalletCards
                              size={18}
                            />
                          </div>

                          <div className="min-w-0">
                            <div
                              className="
                                flex
                                flex-wrap
                                items-center
                                gap-2
                              "
                            >
                              <h3
                                className="
                                  truncate
                                  text-sm
                                  font-bold
                                  text-[var(--fg)]
                                "
                              >
                                {request.request_number ??
                                  `Pengajuan #${request.id}`}
                              </h3>

                              <FundRequestStatus
                                status={
                                  request.status
                                }
                              />
                            </div>

                            <p
                              className="
                                mt-1
                                truncate
                                text-xs
                                font-medium
                                text-[var(--text-soft)]
                              "
                            >
                              {request.expense_type_name ??
                                request.description ??
                                "Permintaan dana"}
                            </p>

                            {request.expense_category_name && (
                              <p
                                className="
                                  mt-1
                                  text-[10px]
                                  text-[var(--text-soft)]
                                "
                              >
                                {
                                  request.expense_category_name
                                }
                              </p>
                            )}

                            <div
                              className="
                                mt-2
                                flex
                                flex-wrap
                                items-center
                                gap-2
                                text-[10px]
                                text-[var(--text-soft)]
                              "
                            >
                              <span>
                                Kebutuhan{" "}
                                {formatDate(
                                  request.needed_date,
                                )}
                              </span>

                              <span
                                className="
                                  h-1
                                  w-1
                                  rounded-full
                                  bg-[var(--border-soft)]
                                "
                              />

                              <span>
                                Dibuat{" "}
                                {formatDate(
                                  request.created_at,
                                )}
                              </span>

                              {request.receiver_name && (
                                <>
                                  <span
                                    className="
                                      h-1
                                      w-1
                                      rounded-full
                                      bg-[var(--border-soft)]
                                    "
                                  />

                                  <span>
                                    {
                                      request.receiver_name
                                    }
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* RIGHT */}

                        <div
                          className="
                            flex
                            items-center
                            justify-between
                            gap-5
                            lg:justify-end
                          "
                        >
                          <div className="text-left lg:text-right">
                            <p
                              className="
                                text-[9px]
                                font-semibold
                                uppercase
                                tracking-[0.12em]
                                text-[var(--text-soft)]
                              "
                            >
                              Nilai Pengajuan
                            </p>

                            <p
                              className="
                                mt-1
                                text-sm
                                font-bold
                                text-[var(--primary)]
                                sm:text-base
                              "
                            >
                              {formatRupiah(Number(request.total_amount ?? (Number(request.amount) + Number(request.tax_amount ?? 0))))}
                            </p>

                            {request.payment_method && (
                              <p
                                className="
                                  mt-0.5
                                  text-[9px]
                                  capitalize
                                  text-[var(--text-soft)]
                                "
                              >
                                {
                                  request.payment_method
                                }
                              </p>
                            )}
                          </div>

                          <RowActionMenu
                            actions={[
                              {
                                label: "Lihat Detail",
                                onClick: () =>
                                  router.push(
                                    `/dashboard/keuangan/permintaan-dana/${request.id}`,
                                  ),
                              },
                            ]}
                          />
                        </div>
                      </div>
                    </div>
                  );
                },
              )}
            </div>
          )}
      </GlassCard>

      <StickyActionCard
        icon={<Banknote size={18} />}
        title="Permintaan Dana"
        description="Ajukan kebutuhan dana berdasarkan alokasi anggaran perusahaan."
        action={
          <ActionButton
            icon={Plus}
            onClick={() => router.push("/dashboard/keuangan/permintaan-dana/tambah")}
          >
            Ajukan Dana
          </ActionButton>
        }
      />
    </div>
  );
}
