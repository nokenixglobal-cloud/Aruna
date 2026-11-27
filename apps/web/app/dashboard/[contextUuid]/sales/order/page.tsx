//=======================================================
// apps\web\app\dashboard\[unitUuid]\sales\order\page.tsx
//=======================================================

"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ClipboardList,
  PackageCheck,
  ShoppingCart,
  Truck,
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

export default function PenjualanOrderPage() {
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
      kode: "SO-24001",
      customer: "PT Segar Jaya",
      item: "Ayam Panen",
      qty: "320 Ekor",
      nilai: "Rp 28.4 Jt",
      status: "Diproses",
    },
    {
      kode: "SO-24002",
      customer: "CV Pangan Makmur",
      item: "Telur Grade A",
      qty: "500 Tray",
      nilai: "Rp 19.8 Jt",
      status: "Siap Kirim",
    },
    {
      kode: "SO-24003",
      customer: "UD Nusantara",
      item: "Susu Segar",
      qty: "800 L",
      nilai: "Rp 6.4 Jt",
      status: "Pending",
    },
  ];

  const statusColor = (status: string) => {
    if (status === "Siap Kirim") return "green";
    if (status === "Diproses") return "yellow";
    return "gray";
  };

  return (
    <div className="space-y-6 px-2 pb-28">
      {/* ============================================================
          HEADER
      ============================================================ */}

      <PageHeader
        title="Sales Order"
        subtitle="Kelola pesanan customer, pengiriman, dan proses fulfillment"
        icon={<ClipboardList size={24} />}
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
          icon={ShoppingCart}
          label="Order Aktif"
          value="14"
        />

        <SummaryCard
          icon={Wallet}
          label="Nilai Order"
          value="Rp 126 Jt"
        />

        <SummaryCard
          icon={Truck}
          label="Siap Kirim"
          value="5"
        />

        <SummaryCard
          icon={PackageCheck}
          label="Selesai Bulan Ini"
          value="27"
        />
      </div>

      {/* ============================================================
          FORM + INSIGHT
      ============================================================ */}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* ==========================================================
            CREATE ORDER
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
                  Buat Sales Order
                </h3>

                <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
                  Masukkan detail pesanan customer dan kebutuhan
                  pengirimannya.
                </p>
              </div>

              <StatusPill label="Ready" color="green" />
            </div>

            {/* BASIC INFORMATION */}

            <div>
              <div className="mb-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-soft)]">
                  Informasi Order
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <TextInput
                  label="Kode Order"
                  placeholder="SO-24004"
                />

                <DatePicker label="Tanggal Order" />

                <TextInput
                  label="Customer"
                  placeholder="PT Segar Jaya"
                />

                <SelectInput
                  label="Produk"
                  options={[
                    {
                      label: "Ayam Panen",
                      value: "ayam",
                    },
                    {
                      label: "Telur",
                      value: "telur",
                    },
                    {
                      label: "Susu",
                      value: "susu",
                    },
                    {
                      label: "Ternak Hidup",
                      value: "hidup",
                    },
                  ]}
                />
              </div>
            </div>

            {/* ORDER VALUE */}

            <div
              className="
                border-t
                border-[var(--border-soft)]
                pt-6
              "
            >
              <div className="mb-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-soft)]">
                  Detail Pesanan
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <TextInput
                  label="Jumlah"
                  placeholder="300 Ekor"
                />

                <TextInput
                  label="Harga Total"
                  placeholder="Rp 27.000.000"
                />

                <DatePicker label="Tanggal Kirim" />

                <SelectInput
                  label="Status"
                  options={[
                    {
                      label: "Pending",
                      value: "pending",
                    },
                    {
                      label: "Diproses",
                      value: "proses",
                    },
                    {
                      label: "Siap Kirim",
                      value: "kirim",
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
                placeholder="Pengiriman pagi hari, kendaraan box..."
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
                label={saving ? "Menyimpan..." : "Simpan Order"}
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
              Insight Order
            </h3>

            <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
              Ringkasan aktivitas order yang perlu diperhatikan.
            </p>
          </div>

          <div className="mt-6 space-y-4">
            {/* BEST PRODUCT */}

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
                Produk Terlaris
              </p>

              <p className="mt-2 text-lg font-semibold tracking-tight text-[var(--fg)]">
                Ayam Panen
              </p>

              <p className="mt-1 text-xs text-[var(--text-soft)]">
                Produk dengan volume order tertinggi.
              </p>
            </div>

            {/* TOP CUSTOMER */}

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
                Top Customer
              </p>

              <p className="mt-2 text-lg font-semibold tracking-tight text-[var(--fg)]">
                PT Segar Jaya
              </p>

              <p className="mt-1 text-xs text-[var(--text-soft)]">
                Customer dengan kontribusi order terbesar.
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
                    Periksa stok sebelum konfirmasi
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
                    Pastikan stok produksi cukup sebelum
                    order dikonfirmasi dan masuk proses
                    fulfillment.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* ============================================================
          ORDER TABLE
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
              Daftar Sales Order
            </h3>

            <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
              Daftar order customer yang sedang berjalan.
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
            <table className="w-full min-w-[980px] text-sm">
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
                    Kode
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
                    Item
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
                    Qty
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

                    <td className="px-5 py-4 text-[var(--text-soft)]">
                      {row.item}
                    </td>

                    <td className="px-5 py-4 text-[var(--text-soft)]">
                      {row.qty}
                    </td>

                    <td className="px-5 py-4 font-medium text-[var(--fg)]">
                      {row.nilai}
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
          FOOTER INFO
      ============================================================ */}

      <GlassCard
        className="
          relative
          overflow-hidden
          rounded-3xl
          p-6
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
            <ClipboardList size={18} />
          </div>

          <div>
            <p className="text-sm font-semibold text-[var(--fg)]">
              Sales Order & Fulfillment
            </p>

            <p className="mt-1 max-w-3xl text-sm leading-6 text-[var(--text-soft)]">
              Sales order menjadi dasar proses fulfillment dan
              terhubung dengan stok, produksi, pengiriman,
              invoice, pembayaran, serta laporan penjualan.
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
              Sales Order
            </p>

            <p className="text-xs text-[var(--text-soft)]">
              Simpan order untuk melanjutkan proses fulfillment.
            </p>
          </div>

          <ActionButton
            className="min-w-[190px] sm:min-w-[220px]"
            label={saving ? "Menyimpan..." : "Simpan Order"}
            onClick={handleSave}
            disabled={saving}
          />
        </div>
      </div>
    </div>
  );
}