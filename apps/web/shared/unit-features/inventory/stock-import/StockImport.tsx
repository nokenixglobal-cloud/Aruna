//=========================================================================
// apps\web\components\company\units\inventory\stock-import\StockImport.tsx
//=========================================================================

"use client";

import {
  AlertCircle,
  ArrowDownToLine,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileSpreadsheet,
  PackageSearch,
  Upload,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SectionTitle from "@/components/ui/common/SectionTitle";
import FormSection from "@/components/ui/forms/FormSection";
import UploadField from "@/components/ui/forms/UploadField";
import SelectInput from "@/components/ui/forms/SelectInput";
import CartTable from "@/shared/unit-features/penjualan/components/CartTable";
import ActionBar from "@/components/ui/common/ActionBar";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StatusPill from "@/components/ui/common/StatusPill";

export default function StockImport() {
  return (
    <div className="space-y-6 pb-24">
      {/* ============================================================
          HEADER
      ============================================================ */}

      <PageHeader
        title="Stock Import"
        subtitle="Import data stok secara massal menggunakan file CSV atau Excel."
        icon={<FileSpreadsheet size={24} />}
        gradient
        className="mt-3"
      />

      {/* ============================================================
          SUMMARY
      ============================================================ */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <GlassCard className="rounded-2xl p-5">
          <div className="flex items-center gap-3">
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
              <Upload size={18} />
            </div>

            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--text-soft)]">
                File
              </p>

              <p className="mt-1 text-sm font-semibold text-[var(--fg)]">
                Belum dipilih
              </p>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="rounded-2xl p-5">
          <div className="flex items-center gap-3">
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
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                text-[var(--text-soft)]
              "
            >
              <ClipboardCheck size={18} />
            </div>

            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--text-soft)]">
                Preview
              </p>

              <p className="mt-1 text-xl font-semibold text-[var(--fg)]">
                0
              </p>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="rounded-2xl p-5">
          <div className="flex items-center gap-3">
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
                border-amber-200/60
                bg-amber-50
                text-amber-600
                dark:border-amber-900/50
                dark:bg-amber-950/20
                dark:text-amber-400
              "
            >
              <AlertCircle size={18} />
            </div>

            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--text-soft)]">
                Validasi
              </p>

              <p className="mt-1 text-sm font-semibold text-[var(--fg)]">
                Belum tersedia
              </p>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* ============================================================
          IMPORT CONFIGURATION
      ============================================================ */}

      <GlassCard
        className="
          overflow-hidden
          rounded-3xl
          p-6
          md:p-8
        "
      >
        <FormSection title="Upload & Konfigurasi">
          <div className="space-y-7">
            {/* INTRO */}

            <div
              className="
                flex
                items-start
                gap-4
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                p-4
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
                  border
                  border-[var(--brand-primary-soft)]
                  bg-[var(--brand-primary-soft)]
                  text-[var(--brand-primary)]
                "
              >
                <FileSpreadsheet size={18} />
              </div>

              <div>
                <p className="text-sm font-semibold text-[var(--fg)]">
                  Import persediaan secara massal
                </p>

                <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
                  Upload file sesuai template kemudian tentukan
                  gudang dan jenis transaksi yang akan diproses.
                </p>
              </div>
            </div>

            {/* UPLOAD */}

            <UploadField
              label="File Stok"
              description="Gunakan file CSV atau XLSX sesuai template import."
            />

            {/* CONFIG */}

            <div className="grid gap-5 md:grid-cols-2">
              <SelectInput
                label="Gudang"
                options={[]}
              />

              <SelectInput
                label="Tipe Import"
                options={[
                  {
                    label: "Stock In",
                    value: "IN",
                  },
                  {
                    label: "Stock Out",
                    value: "OUT",
                  },
                  {
                    label: "Adjustment",
                    value: "ADJUSTMENT",
                  },
                ]}
              />
            </div>
          </div>
        </FormSection>
      </GlassCard>

      {/* ============================================================
          IMPORT GUIDE
      ============================================================ */}

      <GlassCard
        className="
          overflow-hidden
          rounded-3xl
          p-6
          md:p-7
        "
      >
        <SectionTitle
          title="Alur Import"
          subtitle="Pastikan data telah sesuai sebelum diproses."
        />

        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {/* STEP 1 */}

          <div
            className="
              rounded-2xl
              border
              border-[var(--brand-primary-soft)]
              bg-[var(--brand-primary-soft)]
              p-5
            "
          >
            <div className="flex items-center gap-3">
              <span
                className="
                  flex
                  h-8
                  w-8
                  items-center
                  justify-center
                  rounded-xl
                  bg-[var(--brand-primary)]
                  text-xs
                  font-bold
                  text-white
                "
              >
                1
              </span>

              <p className="text-sm font-semibold text-[var(--fg)]">
                Upload File
              </p>
            </div>

            <p className="mt-3 text-xs leading-5 text-[var(--text-soft)]">
              Gunakan template resmi dengan struktur kolom
              yang sesuai.
            </p>
          </div>

          {/* STEP 2 */}

          <div
            className="
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              p-5
            "
          >
            <div className="flex items-center gap-3">
              <span
                className="
                  flex
                  h-8
                  w-8
                  items-center
                  justify-center
                  rounded-xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface)]
                  text-xs
                  font-bold
                  text-[var(--text-soft)]
                "
              >
                2
              </span>

              <p className="text-sm font-semibold text-[var(--fg)]">
                Validasi
              </p>
            </div>

            <p className="mt-3 text-xs leading-5 text-[var(--text-soft)]">
              Periksa produk, varian, gudang, jumlah, dan
              status setiap baris.
            </p>
          </div>

          {/* STEP 3 */}

          <div
            className="
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              p-5
            "
          >
            <div className="flex items-center gap-3">
              <span
                className="
                  flex
                  h-8
                  w-8
                  items-center
                  justify-center
                  rounded-xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface)]
                  text-xs
                  font-bold
                  text-[var(--text-soft)]
                "
              >
                3
              </span>

              <p className="text-sm font-semibold text-[var(--fg)]">
                Proses Import
              </p>
            </div>

            <p className="mt-3 text-xs leading-5 text-[var(--text-soft)]">
              Data valid akan diproses sebagai transaksi
              persediaan.
            </p>
          </div>
        </div>
      </GlassCard>

      {/* ============================================================
          PREVIEW
      ============================================================ */}

      <GlassCard
        className="
          overflow-hidden
          rounded-3xl
          p-0
        "
      >
        <div
          className="
            flex
            flex-col
            gap-3
            border-b
            border-[var(--border-soft)]
            px-6
            py-5
            sm:flex-row
            sm:items-center
            sm:justify-between
          "
        >
          <SectionTitle
            title="Preview Data"
            subtitle="Validasi data sebelum import diproses."
          />

          <div className="flex items-center gap-2">
            <StatusPill
              label="Belum diproses"
              status="warning"
            />

            <span
              className="
                rounded-full
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                px-3
                py-1.5
                text-xs
                font-medium
                text-[var(--text-soft)]
              "
            >
              0 baris
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <CartTable
            columns={[
              {
                key: "row",
                label: "#",
              },
              {
                key: "product",
                label: "Produk",
              },
              {
                key: "variant",
                label: "Varian",
              },
              {
                key: "warehouse",
                label: "Gudang",
              },
              {
                key: "qty",
                label: "Qty",
              },
              {
                key: "status",
                label: "Status",
              },
            ]}
            renderCell={{
              status: (value: string) => (
                <StatusPill
                  label={value}
                  status={
                    value === "Valid"
                      ? "success"
                      : "danger"
                  }
                />
              ),
            }}
            data={[]}
          />
        </div>

        {/* EMPTY STATE */}

        <div className="border-t border-[var(--border-soft)] px-6 py-14 text-center">
          <div
            className="
              mx-auto
              flex
              h-14
              w-14
              items-center
              justify-center
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              text-[var(--text-soft)]
            "
          >
            <PackageSearch size={25} />
          </div>

          <h3 className="mt-4 text-sm font-semibold text-[var(--fg)]">
            Belum ada data untuk ditampilkan
          </h3>

          <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-[var(--text-soft)]">
            Upload file stok terlebih dahulu untuk melihat
            preview dan hasil validasi data import.
          </p>
        </div>
      </GlassCard>

      {/* ============================================================
          INFORMATION
      ============================================================ */}

      <div
        className="
          flex
          items-start
          gap-3
          rounded-2xl
          border
          border-blue-200/60
          bg-blue-50/50
          p-4
          dark:border-blue-900/50
          dark:bg-blue-950/20
        "
      >
        <CheckCircle2
          size={18}
          className="
            mt-0.5
            shrink-0
            text-blue-600
            dark:text-blue-400
          "
        />

        <div>
          <p className="text-xs font-semibold text-blue-800 dark:text-blue-300">
            Validasi sebelum import
          </p>

          <p className="mt-1 text-xs leading-5 text-blue-900/70 dark:text-blue-200/70">
            Hanya data yang valid yang sebaiknya diproses.
            Pastikan kode produk, gudang, dan quantity sudah
            sesuai dengan data persediaan.
          </p>
        </div>
      </div>

      {/* ============================================================
          ACTION BAR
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
            w-full
            max-w-3xl
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface)]
            p-3
            shadow-[0_16px_45px_rgba(15,23,42,0.12)]
            backdrop-blur-xl
          "
        >
          <ActionBar align="right">
            <ActionButton
              variant="secondary"
              icon={<Download size={17} />}
            >
              Download Template
            </ActionButton>

            <ActionButton
              variant="primary"
              icon={<ArrowDownToLine size={17} />}
            >
              Proses Import
            </ActionButton>
          </ActionBar>
        </div>
      </div>
    </div>
  );
}