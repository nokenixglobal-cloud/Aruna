//=========================================================
// apps\web\app\dashboard\[unitUuid]\sales\invoice\page.tsx
//=========================================================

"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  FileCheck,
  Receipt,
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

export default function PenjualanInvoicePage() {
  const router = useRouter();
  const params = useParams();
  const unitUuid = params?.unitUuid as string;

  const [saving, setSaving] = useState(false);

  if (!unitUuid) return null;

  /* ================= HANDLERS ================= */

  async function handleSave() {
    if (saving) return;

    setSaving(true);

    setTimeout(() => {
      setSaving(false);
    }, 1000);
  }

  /* ================= DATA ================= */

  const rows = [
    {
      kode: "INV-24001",
      customer: "PT Segar Jaya",
      nilai: "Rp 28.400.000",
      jatuhTempo: "25 Apr 2026",
      status: "Belum Bayar",
    },
    {
      kode: "INV-24002",
      customer: "CV Pangan Makmur",
      nilai: "Rp 19.800.000",
      jatuhTempo: "22 Apr 2026",
      status: "Lunas",
    },
    {
      kode: "INV-24003",
      customer: "UD Nusantara",
      nilai: "Rp 6.400.000",
      jatuhTempo: "28 Apr 2026",
      status: "Sebagian",
    },
  ];

  const statusColor = (status: string) => {
    if (status === "Lunas") return "green";
    if (status === "Sebagian") return "yellow";
    return "red";
  };

  return (
    <div className="space-y-6 px-2 pb-28">
      {/* ============================================================
          HEADER
      ============================================================ */}

      <PageHeader
        title="Invoice Penjualan"
        subtitle="Kelola tagihan customer, jatuh tempo, dan status invoice"
        icon={<Receipt size={24} />}
        gradient
        className="mt-3"
        actions={
          <ActionButton
            variant="outline"
            icon={<ArrowLeft size={18} />}
            onClick={() => router.back()}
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
          icon={Receipt}
          label="Invoice Aktif"
          value="17"
        />

        <SummaryCard
          icon={Wallet}
          label="Total Tagihan"
          value="Rp 72 Jt"
        />

        <SummaryCard
          icon={FileCheck}
          label="Lunas Bulan Ini"
          value="21"
        />

        <SummaryCard
          icon={CalendarDays}
          label="Jatuh Tempo"
          value="3"
        />
      </div>

      {/* ============================================================
          FORM + INSIGHT
      ============================================================ */}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* ==========================================================
            CREATE INVOICE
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
                  Buat Invoice
                </h3>

                <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
                  Buat tagihan berdasarkan order customer dan
                  tentukan detail pembayaran.
                </p>
              </div>

              <StatusPill label="Ready" color="green" />
            </div>

            {/* INVOICE INFORMATION */}

            <div>
              <div className="mb-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-soft)]">
                  Informasi Invoice
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <TextInput
                  label="Nomor Invoice"
                  placeholder="INV-24004"
                />

                <DatePicker label="Tanggal Invoice" />

                <TextInput
                  label="Customer"
                  placeholder="PT Segar Jaya"
                />

                <TextInput
                  label="Referensi Order"
                  placeholder="SO-24004"
                />
              </div>
            </div>

            {/* BILLING */}

            <div
              className="
                border-t
                border-[var(--border-soft)]
                pt-6
              "
            >
              <div className="mb-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-soft)]">
                  Detail Tagihan
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <TextInput
                  label="Nilai Tagihan"
                  placeholder="Rp 24.500.000"
                />

                <DatePicker label="Jatuh Tempo" />

                <SelectInput
                  label="Metode Pembayaran"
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
                      label: "Tempo",
                      value: "tempo",
                    },
                  ]}
                />

                <SelectInput
                  label="Status"
                  options={[
                    {
                      label: "Belum Bayar",
                      value: "unpaid",
                    },
                    {
                      label: "Sebagian",
                      value: "partial",
                    },
                    {
                      label: "Lunas",
                      value: "paid",
                    },
                  ]}
                />
              </div>
            </div>

            {/* NOTES */}

            <div
              className="
                border-t
                border-[var(--border-soft)]
                pt-6
              "
            >
              <TextAreaInput
                label="Catatan"
                placeholder="Invoice terkait pengiriman batch BR-24008..."
              />
            </div>

            {/* FORM ACTION */}

            <div
              className="
                flex
                flex-wrap
                gap-3
                border-t
                border-[var(--border-soft)]
                pt-6
              "
            >
              <ActionButton
                label={
                  saving
                    ? "Menyimpan..."
                    : "Simpan Invoice"
                }
                onClick={handleSave}
                disabled={saving}
              />

              <ActionButton
                label="Reset"
                variant="secondary"
                disabled={saving}
              />
            </div>
          </div>
        </GlassCard>

        {/* ==========================================================
            INSIGHT
        ========================================================== */}

        <GlassCard
          className="
            overflow-hidden
            rounded-3xl
            p-6
          "
        >
          <div>
            <h3 className="text-sm font-semibold text-[var(--fg)]">
              Insight Tagihan
            </h3>

            <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
              Ringkasan kondisi piutang dan pembayaran customer.
            </p>
          </div>

          <div className="mt-6 space-y-4">
            {/* HIGHEST RECEIVABLE */}

            <div
              className="
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                p-5
              "
            >
              <p className="text-[11px] font-medium uppercase tracking-[0.07em] text-[var(--text-soft)]">
                Piutang Tertinggi
              </p>

              <p className="mt-2 text-lg font-semibold tracking-tight text-[var(--fg)]">
                PT Segar Jaya
              </p>

              <p className="mt-1 text-xs text-[var(--text-soft)]">
                Customer dengan saldo tagihan terbesar.
              </p>
            </div>

            {/* AVERAGE PAYMENT TERM */}

            <div
              className="
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                p-5
              "
            >
              <p className="text-[11px] font-medium uppercase tracking-[0.07em] text-[var(--text-soft)]">
                Rata-rata Tempo
              </p>

              <p className="mt-2 text-lg font-semibold tracking-tight text-[var(--fg)]">
                14 Hari
              </p>

              <p className="mt-1 text-xs text-[var(--text-soft)]">
                Rata-rata periode pembayaran customer.
              </p>
            </div>

            {/* WARNING */}

            <div
              className="
                rounded-2xl
                border
                border-amber-200/60
                bg-amber-50/60
                p-5
                dark:border-amber-900/50
                dark:bg-amber-950/20
              "
            >
              <div className="flex items-start gap-3">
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

                <div>
                  <p
                    className="
                      text-sm
                      font-medium
                      text-amber-800
                      dark:text-amber-300
                    "
                  >
                    Perhatikan jatuh tempo
                  </p>

                  <p
                    className="
                      mt-1
                      text-xs
                      leading-5
                      text-amber-900/70
                      dark:text-amber-200/70
                    "
                  >
                    Follow-up invoice yang mendekati jatuh
                    tempo untuk menjaga cashflow tetap sehat.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* ============================================================
          INVOICE TABLE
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
              Daftar Invoice
            </h3>

            <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
              Daftar tagihan customer dan status pembayarannya.
            </p>
          </div>

          <StatusPill label="Realtime" color="blue" />
        </div>

        <div
          className="
            mt-6
            overflow-hidden
            rounded-2xl
            border
            border-[var(--border-soft)]
          "
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-sm">
              <thead>
                <tr className="bg-[var(--surface-soft)]">
                  <th
                    className="
                      px-5
                      py-3.5
                      text-left
                      text-[11px]
                      font-semibold
                      uppercase
                      tracking-[0.06em]
                      text-[var(--text-soft)]
                    "
                  >
                    Invoice
                  </th>

                  <th
                    className="
                      px-5
                      py-3.5
                      text-left
                      text-[11px]
                      font-semibold
                      uppercase
                      tracking-[0.06em]
                      text-[var(--text-soft)]
                    "
                  >
                    Customer
                  </th>

                  <th
                    className="
                      px-5
                      py-3.5
                      text-left
                      text-[11px]
                      font-semibold
                      uppercase
                      tracking-[0.06em]
                      text-[var(--text-soft)]
                    "
                  >
                    Nilai
                  </th>

                  <th
                    className="
                      px-5
                      py-3.5
                      text-left
                      text-[11px]
                      font-semibold
                      uppercase
                      tracking-[0.06em]
                      text-[var(--text-soft)]
                    "
                  >
                    Jatuh Tempo
                  </th>

                  <th
                    className="
                      px-5
                      py-3.5
                      text-left
                      text-[11px]
                      font-semibold
                      uppercase
                      tracking-[0.06em]
                      text-[var(--text-soft)]
                    "
                  >
                    Status
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[var(--border-soft)]">
                {rows.map((row) => (
                  <tr
                    key={row.kode}
                    className="
                      transition-colors
                      hover:bg-[var(--surface-soft)]
                    "
                  >
                    <td className="px-5 py-4">
                      <span className="font-semibold text-[var(--fg)]">
                        {row.kode}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span className="font-medium text-[var(--fg)]">
                        {row.customer}
                      </span>
                    </td>

                    <td className="px-5 py-4 font-medium text-[var(--fg)]">
                      {row.nilai}
                    </td>

                    <td className="px-5 py-4 text-[var(--text-soft)]">
                      {row.jatuhTempo}
                    </td>

                    <td className="px-5 py-4">
                      <StatusPill
                        label={row.status}
                        color={statusColor(row.status)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </GlassCard>

      {/* ============================================================
          SYSTEM INFO
      ============================================================ */}

      <GlassCard
        className="
          relative
          overflow-hidden
          rounded-3xl
          p-6
          md:p-7
        "
      >
        <div
          className="
            pointer-events-none
            absolute
            -right-16
            -top-20
            h-40
            w-40
            rounded-full
            bg-[var(--brand-primary-soft)]
            opacity-40
            blur-3xl
          "
        />

        <div className="relative flex items-start gap-4">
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
            <CheckCircle2 size={18} />
          </div>

          <div>
            <p className="text-sm font-semibold text-[var(--fg)]">
              Invoice & Cashflow
            </p>

            <p className="mt-1 max-w-3xl text-sm leading-6 text-[var(--text-soft)]">
              Invoice menjadi dasar pencatatan piutang dan
              terhubung dengan order, pembayaran, laporan
              penjualan, serta monitoring cashflow usaha.
            </p>
          </div>
        </div>
      </GlassCard>

      {/* ============================================================
          STICKY SAVE ACTION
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
              Invoice Penjualan
            </p>

            <p className="text-xs text-[var(--text-soft)]">
              Simpan invoice untuk mencatat tagihan customer.
            </p>
          </div>

          <ActionButton
            className="min-w-[190px] sm:min-w-[220px]"
            label={
              saving
                ? "Menyimpan..."
                : "Simpan Invoice"
            }
            onClick={handleSave}
            disabled={saving}
          />
        </div>
      </div>
    </div>
  );
}