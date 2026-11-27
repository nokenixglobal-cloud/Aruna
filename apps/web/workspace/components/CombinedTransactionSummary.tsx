//============================================================
//apps\web\workspace\components\CombinedTransactionSummary.tsx
//============================================================
"use client";

import { CircleDollarSign, ReceiptText } from "lucide-react";

import SummaryCard from "@/components/ui/cards/SummaryCard";

type Props = {
  offlineCount: number | string;
  onlineCount: number | string;
  offlineAmount: number | string;
  onlineAmount: number | string;
  loading?: boolean;
};

const countFormat = new Intl.NumberFormat("id-ID");
const currencyFormat = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

function numeric(value: number | string) {
  return Number(value) || 0;
}

function ChannelBreakdown({
  offline,
  online,
  loading,
}: {
  offline: string;
  online: string;
  loading?: boolean;
}) {
  return (
    <span className="flex flex-wrap gap-x-3 gap-y-0.5">
      <span>
        Offline <strong className="font-semibold text-[var(--fg)]">{loading ? "—" : offline}</strong>
      </span>
      <span>
        Online <strong className="font-semibold text-[var(--fg)]">{loading ? "—" : online}</strong>
      </span>
    </span>
  );
}

export default function CombinedTransactionSummary({
  offlineCount,
  onlineCount,
  offlineAmount,
  onlineAmount,
  loading,
}: Props) {
  const offlineTransactions = numeric(offlineCount);
  const onlineTransactions = numeric(onlineCount);
  const offlinePaid = numeric(offlineAmount);
  const onlinePaid = numeric(onlineAmount);

  return (
    <section aria-labelledby="combined-transactions-heading" className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--primary)]">
            Ringkasan keseluruhan
          </p>
          <h2 id="combined-transactions-heading" className="mt-0.5 text-lg font-black tracking-tight text-[var(--fg)]">
            Data Transaksi Gabungan
          </h2>
        </div>
        <p className="text-xs text-[var(--text-soft)]">
          Total transaksi Offline dan Online.
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <SummaryCard
          icon={ReceiptText}
          title="Jumlah seluruh transaksi"
          value={loading ? "—" : countFormat.format(offlineTransactions + onlineTransactions)}
          description={(
            <ChannelBreakdown
              offline={countFormat.format(offlineTransactions)}
              online={countFormat.format(onlineTransactions)}
              loading={loading}
            />
          )}
          tone="info"
          variant="glass"
        />
        <SummaryCard
          icon={CircleDollarSign}
          title="Nilai transaksi dibayar"
          value={loading ? "—" : currencyFormat.format(offlinePaid + onlinePaid)}
          description={(
            <ChannelBreakdown
              offline={currencyFormat.format(offlinePaid)}
              online={currencyFormat.format(onlinePaid)}
              loading={loading}
            />
          )}
          tone="success"
          variant="glass"
        />
      </div>
    </section>
  );
}
