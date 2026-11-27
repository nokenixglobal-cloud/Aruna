//============================================================================================
// apps\web\app\dashboard\(company)\keuangan\permintaan-dana\components\FundRequestSummary.tsx
//============================================================================================

"use client";

import {
  Banknote,
  CalendarDays,
  WalletCards,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";

import type { FundRequest } from "../[id]/page";

/* =====================================================
   HELPERS
===================================================== */

const formatRupiah = (value: number) =>
  `Rp ${(Number(value) || 0).toLocaleString(
    "id-ID",
  )}`;

/* =====================================================
   PROPS
===================================================== */

type Props = {
  request: FundRequest;
};

/* =====================================================
   COMPONENT
===================================================== */

export default function FundRequestSummary({
  request,
}: Props) {
  const amount = Number(
    request.total_amount ?? (Number(request.amount ?? 0) + Number(request.tax_amount ?? 0)),
  );

  const budgetAmount = Number(
    request.budget_amount ?? 0,
  );

  const realization = Number(
    request.realization_total ?? 0,
  );

  const remainingBudget =
    Math.max(
      budgetAmount - realization,
      0,
    );

  return (
    <div className="space-y-4">
      {/* =================================================
          SUMMARY CARDS
      ================================================= */}

      <div
        className="
          grid
          grid-cols-1
          gap-4
          sm:grid-cols-2
          lg:grid-cols-4
        "
      >
        <SummaryCard
          title="Nominal Pengajuan"
          value={formatRupiah(amount)}
          icon={Banknote}
          accent="blue"
        />

        <SummaryCard
          title="Pagu Anggaran"
          value={formatRupiah(
            budgetAmount,
          )}
          icon={WalletCards}
          accent="cyan"
        />

        <SummaryCard
          title="Realisasi"
          value={formatRupiah(
            realization,
          )}
          icon={Banknote}
          accent="emerald"
        />

        <SummaryCard
          title="Sisa Pagu"
          value={formatRupiah(
            remainingBudget,
          )}
          icon={WalletCards}
          accent={
            remainingBudget > 0
              ? "emerald"
              : "red"
          }
        />
      </div>

      {/* =================================================
          REQUEST INFORMATION
      ================================================= */}

      <GlassCard
        className="
          overflow-hidden
          p-0
        "
      >
        <div
          className="
            grid
            grid-cols-1
            divide-y
            divide-[var(--border-soft)]
            md:grid-cols-3
            md:divide-x
            md:divide-y-0
          "
        >
          {/* DATE */}

          <div className="p-4">
            <div className="flex items-center gap-3">
              <div
                className="
                  flex
                  h-9
                  w-9
                  shrink-0
                  items-center
                  justify-center
                  rounded-xl
                  bg-[var(--brand-primary-soft)]
                  text-[var(--primary)]
                "
              >
                <CalendarDays size={17} />
              </div>

              <div className="min-w-0">
                <p
                  className="
                    text-[10px]
                    font-semibold
                    uppercase
                    tracking-[0.14em]
                    text-[var(--text-soft)]
                  "
                >
                  Tanggal Kebutuhan
                </p>

                <p
                  className="
                    mt-1
                    truncate
                    text-sm
                    font-semibold
                    text-[var(--fg)]
                  "
                >
                  {request.needed_date ||
                    "-"}
                </p>
              </div>
            </div>
          </div>

          {/* PAYMENT */}

          <div className="p-4">
            <div className="flex items-center gap-3">
              <div
                className="
                  flex
                  h-9
                  w-9
                  shrink-0
                  items-center
                  justify-center
                  rounded-xl
                  bg-[var(--success)]/10
                  text-[var(--success)]
                "
              >
                <Banknote size={17} />
              </div>

              <div className="min-w-0">
                <p
                  className="
                    text-[10px]
                    font-semibold
                    uppercase
                    tracking-[0.14em]
                    text-[var(--text-soft)]
                  "
                >
                  Metode Pembayaran
                </p>

                <p
                  className="
                    mt-1
                    truncate
                    text-sm
                    font-semibold
                    capitalize
                    text-[var(--fg)]
                  "
                >
                  {request.payment_method ||
                    "-"}
                </p>
              </div>
            </div>
          </div>

          {/* RECEIVER */}

          <div className="p-4">
            <div className="flex items-center gap-3">
              <div
                className="
                  flex
                  h-9
                  w-9
                  shrink-0
                  items-center
                  justify-center
                  rounded-xl
                  bg-[var(--surface-soft)]
                  text-[var(--text-soft)]
                "
              >
                <WalletCards size={17} />
              </div>

              <div className="min-w-0">
                <p
                  className="
                    text-[10px]
                    font-semibold
                    uppercase
                    tracking-[0.14em]
                    text-[var(--text-soft)]
                  "
                >
                  Penerima Dana
                </p>

                <p
                  className="
                    mt-1
                    truncate
                    text-sm
                    font-semibold
                    text-[var(--fg)]
                  "
                >
                  {request.receiver_name ||
                    "-"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
