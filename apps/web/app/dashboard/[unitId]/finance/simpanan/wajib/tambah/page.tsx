//=======================================================================
// ARUNA TITAN – Tambah Simpanan Wajib
// D:\aruna\apps\web\app\dashboard\bidang-usaha\finance\simpanan\wajib\tambah\page.tsx
//=======================================================================

"use client";

import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  User,
  IdCard,
  PiggyBank,
  CalendarClock,
  Wallet,
  FileText,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";

export default function TambahSimpananWajibPage() {
  const router = useRouter();

  return (
    <div className="px-2 pb-24 space-y-6">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Tambah Simpanan Wajib"
        subtitle="Input setoran simpanan wajib bulanan anggota"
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

      {/* ================= PERIODE SIMPANAN ================= */}
      <GlassCard>
        <h3 className="font-semibold text-gray-700 dark:text-gray-200 mb-4">
          Periode Simpanan Wajib
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl">
          <SelectDropdown
            label="Bulan"
            placeholder="Pilih bulan"
            icon={<CalendarClock size={14} />}
            options={[
              { label: "Januari", value: "01" },
              { label: "Februari", value: "02" },
              { label: "Maret", value: "03" },
              { label: "April", value: "04" },
              { label: "Mei", value: "05" },
              { label: "Juni", value: "06" },
              { label: "Juli", value: "07" },
              { label: "Agustus", value: "08" },
              { label: "September", value: "09" },
              { label: "Oktober", value: "10" },
              { label: "November", value: "11" },
              { label: "Desember", value: "12" },
            ]}
            required
          />

          <TextInput
            label="Tahun"
            placeholder="2025"
            iconLeft={<CalendarClock size={14} />}
            required
          />
        </div>
      </GlassCard>

      {/* ================= DETAIL SETORAN ================= */}
      <GlassCard>
        <h3 className="font-semibold text-gray-700 dark:text-gray-200 mb-4">
          Detail Setoran
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl">
          <TextInput
            label="Nominal Simpanan"
            placeholder="Rp 50.000"
            iconLeft={<Wallet size={14} />}
            required
          />

          <TextInput
            label="Tanggal Setor"
            type="date"
            iconLeft={<CalendarClock size={14} />}
          />

          <SelectDropdown
            label="Metode Pembayaran"
            placeholder="Pilih metode"
            options={[
              { label: "Tunai", value: "cash" },
              { label: "Transfer Bank", value: "transfer" },
              { label: "Potong Gaji", value: "payroll" },
            ]}
            required
          />

          <SelectDropdown
            label="Status Setoran"
            placeholder="Status"
            icon={<ShieldCheck size={14} />}
            options={[
              { label: "Lunas", value: "lunas" },
              { label: "Menunggak", value: "menunggak" },
            ]}
            required
          />
        </div>
      </GlassCard>

      {/* ================= KETERANGAN / TUNGGAKAN ================= */}
      <GlassCard>
        <h3 className="font-semibold text-gray-700 dark:text-gray-200 mb-4">
          Catatan & Tunggakan
        </h3>

        <div className="max-w-3xl">
          <TextAreaInput
            label="Catatan"
            placeholder="Catatan jika ada tunggakan, dispensasi, atau keterangan lainnya"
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
          icon={<PiggyBank size={14} />}
          onClick={() => {
            // submit logic here
            router.push("/dashboard/bidang-usaha/finance/simpanan/wajib");
          }}
        >
          Simpan Setoran
        </ActionButton>
      </div>

    </div>
  );
}
