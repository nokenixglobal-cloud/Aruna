//==================================================
// apps\web\app\dashboard\(company)\keuangan\page.tsx
//==================================================

"use client";

import {
  Wallet,
  TrendingUp,
  TrendingDown,
  ArrowDownUp,
  CreditCard,
  Layers,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import GlassCard from "@/components/ui/cards/GlassCard";

export default function DashboardKeuangan() {
  return (
    <div
      className="
        space-y-6
        px-2
        pb-24
        text-[var(--fg)]
      "
    >
      {/* ================= HEADER ================= */}

      <PageHeader
        title="Keuangan"
        subtitle="Ringkasan kondisi keuangan, arus kas, kewajiban, dan performa perusahaan"
        icon={<CreditCard size={24} />}
        gradient
        className="mt-6"
      />

      {/* ================= SUMMARY ================= */}

      <div
        className="
          grid
          grid-cols-2
          gap-4
          md:grid-cols-3
          xl:grid-cols-3
        "
      >
        <SummaryCard
          icon={Wallet}
          label="Saldo Kas"
          value="Rp 3,2 M"
          accent="emerald"
        />

        <SummaryCard
          icon={TrendingUp}
          label="Pendapatan"
          value="Rp 5,6 M"
          accent="blue"
        />

        <SummaryCard
          icon={TrendingDown}
          label="Beban Biaya"
          value="Rp 3,9 M"
          accent="red"
        />

        <SummaryCard
          icon={ArrowDownUp}
          label="Cashflow Bersih"
          value="+ Rp 1,7 M"
          accent="teal"
        />

        <SummaryCard
          icon={CreditCard}
          label="Hutang"
          value="Rp 1,1 M"
          accent="yellow"
        />

        <SummaryCard
          icon={Layers}
          label="Piutang"
          value="Rp 860 Jt"
          accent="indigo"
        />
      </div>

      {/* ================= INSIGHT ================= */}

      <GlassCard
        className="
          relative
          overflow-hidden
          border
          border-[var(--border-soft)]
          bg-[var(--card)]
          text-[var(--fg)]
          shadow-sm
        "
      >
        {/* Theme accent */}

        <div
          className="
            absolute
            bottom-0
            left-0
            top-0
            w-1
            rounded-r-full
          "
          style={{
            background: `
              linear-gradient(
                180deg,
                var(--warning),
                var(--accent)
              )
            `,
          }}
        />

        {/* Subtle theme glow */}

        <div
          className="
            pointer-events-none
            absolute
            -right-16
            -top-16
            h-36
            w-36
            rounded-full
            opacity-[0.06]
            blur-3xl
          "
          style={{
            background: "var(--primary)",
          }}
        />

        <div className="relative pl-3">
          {/* HEADER */}

          <div className="mb-4 flex items-center gap-3">
            <div
              className="
                flex
                h-9
                w-9
                shrink-0
                items-center
                justify-center
                rounded-xl
                border
                border-[var(--warning)]/20
                bg-[var(--warning)]/10
                text-[var(--warning)]
              "
            >
              <TrendingUp
                size={16}
                strokeWidth={2.2}
              />
            </div>

            <div>
              <h2
                className="
                  text-sm
                  font-semibold
                  text-[var(--fg)]
                "
              >
                Insight Keuangan
              </h2>

              <p
                className="
                  mt-0.5
                  text-[10px]
                  text-[var(--text-soft)]
                "
              >
                Ringkasan perkembangan kondisi keuangan
              </p>
            </div>
          </div>

          {/* INSIGHTS */}

          <ul
            className="
              space-y-2.5
              text-sm
              text-[var(--text-soft)]
            "
          >
            <li
              className="
                flex
                items-start
                gap-3
                rounded-xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                px-3
                py-2.5
              "
            >
              <span
                className="
                  mt-1.5
                  h-1.5
                  w-1.5
                  shrink-0
                  rounded-full
                "
                style={{
                  background:
                    "var(--success)",
                }}
              />

              <span>
                Cashflow positif selama 3 bulan
                berturut-turut
              </span>
            </li>

            <li
              className="
                flex
                items-start
                gap-3
                rounded-xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                px-3
                py-2.5
              "
            >
              <span
                className="
                  mt-1.5
                  h-1.5
                  w-1.5
                  shrink-0
                  rounded-full
                "
                style={{
                  background:
                    "var(--primary)",
                }}
              />

              <span>
                Rasio hutang terhadap pendapatan
                berada di level aman
              </span>
            </li>

            <li
              className="
                flex
                items-start
                gap-3
                rounded-xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                px-3
                py-2.5
              "
            >
              <span
                className="
                  mt-1.5
                  h-1.5
                  w-1.5
                  shrink-0
                  rounded-full
                "
                style={{
                  background:
                    "var(--warning)",
                }}
              />

              <span>
                Beban operasional meningkat 6%
                dibanding periode lalu
              </span>
            </li>
          </ul>
        </div>
      </GlassCard>
    </div>
  );
}