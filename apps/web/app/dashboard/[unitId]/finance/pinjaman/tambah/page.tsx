//=======================================================================
// ARUNA TITAN – Ajukan Pinjaman (FORM • SUPER TITAN • FINAL)
// Path: D:\aruna\apps\web\app\dashboard\bidang-usaha\finance\pinjaman\tambah\page.tsx
//=======================================================================

"use client";

import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  User,
  IdCard,
  HandCoins,
  Wallet,
  CalendarClock,
  FileText,
  ShieldCheck,
  CreditCard,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";

export default function AjukanPinjamanPage() {
  const router = useRouter();

  return (
    <div className="px-2 pb-24 space-y-6">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Ajukan Pinjaman"
        subtitle="Form pengajuan pinjaman anggota"
        gradient
        className="mt-3"
        actions={
          <ActionButton
            variant="secondary"
            icon={<ArrowLeft size={14} />}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }
      />

      {/* ================= DATA ANGGOTA ================= */}
      <GlassCard>
        <h3 className="font-semibold text-gray-700 dark:text-gray-200 mb-4">
          Data Anggota
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl">
          <TextInput
            label="ID Anggota"
            placeholder="AGT-0001"
            iconLeft={<IdCard size={14} />}
            required
          />
          <TextInput
            label="Nama Anggota"
            placeholder="Nama lengkap anggota"
            iconLeft={<User size={14} />}
            required
          />
        </div>
      </GlassCard>

      {/* ================= DETAIL PINJAMAN ================= */}
      <GlassCard>
        <h3 className="font-semibold text-gray-700 dark:text-gray-200 mb-4">
          Detail Pinjaman
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl">
          <SelectDropdown
            label="Jenis Pinjaman"
            placeholder="Pilih jenis pinjaman"
            icon={<HandCoins size={14} />}
            options={[
              { label: "Modal Usaha", value: "modal_usaha" },
              { label: "Konsumtif", value: "konsumtif" },
              { label: "Darurat", value: "darurat" },
            ]}
            required
          />

          <TextInput
            label="Nominal Pinjaman"
            placeholder="Rp 10.000.000"
            iconLeft={<Wallet size={14} />}
            required
          />

          <SelectDropdown
            label="Tenor Pinjaman"
            placeholder="Pilih tenor"
            icon={<CalendarClock size={14} />}
            options={[
              { label: "6 Bulan", value: "6" },
              { label: "10 Bulan", value: "10" },
              { label: "12 Bulan", value: "12" },
              { label: "24 Bulan", value: "24" },
            ]}
            required
          />

          <SelectDropdown
            label="Skema Angsuran"
            placeholder="Pilih skema"
            icon={<ShieldCheck size={14} />}
            options={[
              { label: "Flat", value: "flat" },
              { label: "Menurun", value: "menurun" },
            ]}
            required
          />
        </div>
      </GlassCard>

      {/* ================= PENCAIRAN ================= */}
      <GlassCard>
        <h3 className="font-semibold text-gray-700 dark:text-gray-200 mb-4">
          Pencairan Dana
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl">
          <SelectDropdown
            label="Metode Pencairan"
            placeholder="Pilih metode"
            icon={<CreditCard size={14} />}
            options={[
              { label: "Transfer Bank", value: "transfer" },
              { label: "Tunai", value: "cash" },
            ]}
            required
          />

          <TextInput
            label="Tanggal Pencairan"
            type="date"
            iconLeft={<CalendarClock size={14} />}
            required
          />
        </div>
      </GlassCard>

      {/* ================= CATATAN ================= */}
      <GlassCard>
        <h3 className="font-semibold text-gray-700 dark:text-gray-200 mb-4">
          Catatan & Keterangan
        </h3>

        <div className="max-w-3xl">
          <TextAreaInput
            label="Catatan"
            placeholder="Tujuan pinjaman, keterangan tambahan, atau catatan penting lainnya"
            rows={4}
            iconLeft={<FileText size={14} />}
          />
        </div>
      </GlassCard>

      {/* ================= ACTION ================= */}
      <div className="flex justify-end gap-2">
        <ActionButton
          variant="secondary"
          onClick={() => router.back()}
        >
          Batal
        </ActionButton>

        <ActionButton
          icon={<HandCoins size={14} />}
          onClick={() => {
            // submit & approval logic nanti
            router.push("/dashboard/bidang-usaha/finance/pinjaman");
          }}
        >
          Ajukan Pinjaman
        </ActionButton>
      </div>

    </div>
  );
}
