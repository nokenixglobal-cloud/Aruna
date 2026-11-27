//============================================================
// apps\web\app\dashboard\[unitUuid]\sales\pembayaran\page.tsx
//============================================================

"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  BadgeCheck,
  CalendarCheck,
  Landmark,
  ReceiptText,
  Wallet,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import SelectInput from "@/components/ui/forms/SelectInput";
import DatePicker from "@/components/ui/forms/DatePicker";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import StatusPill from "@/components/ui/common/StatusPill";

export default function PenjualanPembayaranPage() {
  const router = useRouter();
  const params = useParams();

  const unitUuid = params?.unitUuid as string;

  /* ================= STATE ================= */

  const [saving, setSaving] = useState(false);

  /* ================= GUARD ================= */

  if (!unitUuid) return null;

  /* ================= HANDLER ================= */

  async function handleSave() {
    if (saving) return;

    setSaving(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
    } finally {
      setSaving(false);
    }
  }

  /* ================= DATA ================= */

  const rows = [
    {
      kode: "PAY-24001",
      invoice: "INV-24001",
      customer: "PT Segar Jaya",
      nominal: "Rp 10.000.000",
      metode: "Transfer",
      status: "Terkonfirmasi",
    },
    {
      kode: "PAY-24002",
      invoice: "INV-24003",
      customer: "UD Nusantara",
      nominal: "Rp 3.000.000",
      metode: "Tunai",
      status: "Pending",
    },
    {
      kode: "PAY-24003",
      invoice: "INV-24002",
      customer: "CV Pangan Makmur",
      nominal: "Rp 19.800.000",
      metode: "Transfer",
      status: "Terkonfirmasi",
    },
  ];

  const getStatusColor = (status: string) => {
    if (status === "Terkonfirmasi") return "green";
    if (status === "Pending") return "yellow";
    return "red";
  };

  return (
    <div className="space-y-6 px-2 pb-28">
      {/* ============================================================
          HEADER
      ============================================================ */}

      <PageHeader
        title="Pembayaran Penjualan"
        subtitle="Catat penerimaan pembayaran, verifikasi transaksi, dan cashflow"
        icon={<Wallet size={24} />}
        gradient
        className="mt-3"
        actions={
          <ActionButton
            variant="outline"
            icon={<ArrowLeft size={18} />}
            onClick={() => router.back()}
            disabled={saving}
          >
            Kembali
          </ActionButton>
        }
      />

      {/* ============================================================
          SUMMARY
      ============================================================ */}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          icon={Wallet}
          label="Masuk Bulan Ini"
          value="Rp 414 Jt"
        />

        <SummaryCard
          icon={ReceiptText}
          label="Transaksi"
          value="31"
        />

        <SummaryCard
          icon={BadgeCheck}
          label="Terkonfirmasi"
          value="28"
        />

        <SummaryCard
          icon={CalendarCheck}
          label="Pending"
          value="3"
        />
      </div>

      {/* ============================================================
          INPUT + INSIGHT
      ============================================================ */}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* ==========================================================
            PAYMENT FORM
        ========================================================== */}

        <GlassCard
          className="
            overflow-hidden
            rounded-3xl
            p-6
            xl:col-span-2
          "
        >
          <div className="space-y-7">
            {/* FORM HEADER */}

            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold text-[var(--fg)]">
                  Input Pembayaran
                </h3>

                <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
                  Catat penerimaan pembayaran dari customer dan
                  hubungkan dengan invoice terkait.
                </p>
              </div>

              <StatusPill label="Ready" color="green" />
            </div>

            {/* FORM GRID */}

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <TextInput
                label="Kode Pembayaran"
                placeholder="PAY-24004"
              />

              <DatePicker label="Tanggal Bayar" />

              <TextInput
                label="Nomor Invoice"
                placeholder="INV-24004"
              />

              <TextInput
                label="Customer"
                placeholder="PT Segar Jaya"
              />

              <TextInput
                label="Nominal"
                placeholder="Rp 12.500.000"
              />

              <SelectInput
                label="Metode"
                options={[
                  {
                    label: "Transfer",
                    value: "tf",
                  },
                  {
                    label: "Tunai",
                    value: "cash",
                  },
                  {
                    label: "QRIS",
                    value: "qris",
                  },
                  {
                    label: "Giro",
                    value: "giro",
                  },
                ]}
              />

              <TextInput
                label="Bank / Sumber Dana"
                placeholder="BCA"
              />

              <SelectInput
                label="Status"
                options={[
                  {
                    label: "Pending",
                    value: "pending",
                  },
                  {
                    label: "Terkonfirmasi",
                    value: "ok",
                  },
                  {
                    label: "Ditolak",
                    value: "reject",
                  },
                ]}
              />
            </div>

            {/* NOTE */}

            <TextAreaInput
              label="Catatan"
              placeholder="Pembayaran termin pertama..."
            />
          </div>
        </GlassCard>

        {/* ==========================================================
            CASHFLOW INSIGHT
        ========================================================== */}

        <GlassCard
          className="
            overflow-hidden
            rounded-3xl
            p-6
          "
        >
          <div className="flex items-start gap-3">
            <div
              className="
                flex
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                rounded-xl
                border
                border-[var(--brand-primary-soft)]
                bg-[var(--brand-primary-soft)]
                text-[var(--brand-primary)]
              "
            >
              <Wallet size={18} />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[var(--fg)]">
                Insight Cashflow
              </h3>

              <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
                Ringkasan pola penerimaan pembayaran.
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            {/* DOMINANT METHOD */}

            <div
              className="
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                p-4
              "
            >
              <div className="flex items-center gap-2">
                <Landmark
                  size={15}
                  className="text-[var(--text-soft)]"
                />

                <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--text-soft)]">
                  Metode Dominan
                </span>
              </div>

              <p className="mt-2 text-lg font-semibold text-[var(--fg)]">
                Transfer
              </p>
            </div>

            {/* TOP PAYER */}

            <div
              className="
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                p-4
              "
            >
              <div className="flex items-center gap-2">
                <BadgeCheck
                  size={15}
                  className="text-[var(--brand-primary)]"
                />

                <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--text-soft)]">
                  Top Payer
                </span>
              </div>

              <p className="mt-2 text-lg font-semibold text-[var(--fg)]">
                PT Segar Jaya
              </p>
            </div>

            {/* WARNING */}

            <div
              className="
                flex
                items-start
                gap-3
                rounded-2xl
                border
                border-amber-200/60
                bg-amber-50/60
                p-4
                dark:border-amber-900/50
                dark:bg-amber-950/20
              "
            >
              <div
                className="
                  flex
                  h-8
                  w-8
                  shrink-0
                  items-center
                  justify-center
                  rounded-xl
                  bg-amber-100
                  text-amber-600
                  dark:bg-amber-900/30
                  dark:text-amber-400
                "
              >
                <AlertTriangle size={16} />
              </div>

              <p
                className="
                  text-sm
                  leading-5
                  text-amber-800
                  dark:text-amber-300
                "
              >
                Segera follow-up pembayaran pending untuk
                menjaga arus kas tetap sehat.
              </p>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* ============================================================
          PAYMENT HISTORY
      ============================================================ */}

      <GlassCard
        className="
          overflow-hidden
          rounded-3xl
          p-6
        "
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-[var(--fg)]">
              Riwayat Pembayaran
            </h3>

            <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
              Daftar penerimaan pembayaran yang tercatat pada
              unit usaha.
            </p>
          </div>

          <StatusPill label="Realtime" color="blue" />
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[1000px] text-sm">
            <thead>
              <tr
                className="
                  border-b
                  border-[var(--border-soft)]
                  text-[11px]
                  uppercase
                  tracking-[0.06em]
                  text-[var(--text-soft)]
                "
              >
                <th className="px-4 py-3 text-left font-medium">
                  Kode
                </th>

                <th className="px-4 py-3 text-left font-medium">
                  Invoice
                </th>

                <th className="px-4 py-3 text-left font-medium">
                  Customer
                </th>

                <th className="px-4 py-3 text-right font-medium">
                  Nominal
                </th>

                <th className="px-4 py-3 text-left font-medium">
                  Metode
                </th>

                <th className="px-4 py-3 text-left font-medium">
                  Status
                </th>
              </tr>
            </thead>

            <tbody>
              {rows.map((row, index) => (
                <tr
                  key={row.kode}
                  className="
                    border-b
                    border-[var(--border-soft)]
                    transition-colors
                    last:border-0
                    hover:bg-[var(--surface-soft)]
                  "
                >
                  <td className="px-4 py-4 font-semibold text-[var(--fg)]">
                    {row.kode}
                  </td>

                  <td className="px-4 py-4 text-[var(--text-soft)]">
                    {row.invoice}
                  </td>

                  <td className="px-4 py-4 font-medium text-[var(--fg)]">
                    {row.customer}
                  </td>

                  <td className="px-4 py-4 text-right font-semibold text-[var(--fg)]">
                    {row.nominal}
                  </td>

                  <td className="px-4 py-4 text-[var(--text-soft)]">
                    {row.metode}
                  </td>

                  <td className="px-4 py-4">
                    <StatusPill
                      label={row.status}
                      color={getStatusColor(row.status)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* ============================================================
          STICKY ACTION
      ============================================================ */}

      <div
        className="
          sticky
          bottom-4
          z-20
          flex
          justify-center
          px-2
        "
      >
        <div
          className="
            flex
            w-full
            max-w-2xl
            items-center
            justify-between
            gap-4
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface)]
            p-3
            shadow-[0_16px_45px_rgba(15,23,42,0.12)]
            backdrop-blur-xl
          "
        >
          <div className="hidden min-w-0 sm:block">
            <p className="text-sm font-medium text-[var(--fg)]">
              Pembayaran Penjualan
            </p>

            <p className="text-xs text-[var(--text-soft)]">
              Simpan penerimaan pembayaran baru.
            </p>
          </div>

          <div className="flex w-full gap-2 sm:w-auto">
            <ActionButton
              variant="secondary"
              className="flex-1 sm:min-w-[100px] sm:flex-none"
              disabled={saving}
            >
              Reset
            </ActionButton>

            <ActionButton
              className="flex-1 sm:min-w-[190px] sm:flex-none"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? "Menyimpan..." : "Simpan Pembayaran"}
            </ActionButton>
          </div>
        </div>
      </div>
    </div>
  );
}