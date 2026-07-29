//=======================================================================
// ARUNA TITAN – Tambah Simpanan Anggota
// D:\aruna\apps\web\app\dashboard\bidang-usaha\finance\simpanan\pokok\tambah\page.tsx
// (pola sama untuk wajib / sukarela / berkala)
//=======================================================================

"use client";

import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  User,
  IdCard,
  PiggyBank,
  Calendar,
  Wallet,
  FileText,
  ShieldCheck,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";

export default function TambahSimpananPokokPage() {
  const router = useRouter();

  return (
    <div className="px-2 pb-24 space-y-6">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Tambah Simpanan Pokok"
        subtitle="Input data simpanan anggota secara lengkap"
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

      {/* ================= DATA SIMPANAN ================= */}
      <GlassCard>
        <h3 className="font-semibold text-gray-700 dark:text-gray-200 mb-4">
          Detail Simpanan
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl">
          <SelectDropdown
            label="Jenis Simpanan"
            placeholder="Pilih jenis simpanan"
            icon={<PiggyBank size={14} />}
            options={[
              { label: "Simpanan Pokok", value: "pokok" },
              { label: "Simpanan Wajib", value: "wajib" },
              { label: "Simpanan Sukarela", value: "sukarela" },
              { label: "Simpanan Berkala", value: "berkala" },
            ]}
          />

          <TextInput
            label="Nominal Simpanan"
            placeholder="Rp 0"
            iconLeft={<Wallet size={14} />}
            required
          />

          <TextInput
            label="Tanggal Setoran"
            type="date"
            iconLeft={<Calendar size={14} />}
            required
          />

          <SelectDropdown
            label="Metode Pembayaran"
            placeholder="Pilih metode"
            options={[
              { label: "Tunai", value: "cash" },
              { label: "Transfer Bank", value: "transfer" },
              { label: "Potong Gaji", value: "payroll" },
            ]}
          />

          <SelectDropdown
            label="Status Simpanan"
            placeholder="Status"
            icon={<ShieldCheck size={14} />}
            options={[
              { label: "Aktif", value: "aktif" },
              { label: "Pending", value: "pending" },
              { label: "Dibatalkan", value: "cancel" },
            ]}
          />
        </div>
      </GlassCard>

      {/* ================= KETERANGAN ================= */}
      <GlassCard>
        <h3 className="font-semibold text-gray-700 dark:text-gray-200 mb-4">
          Keterangan Tambahan
        </h3>

        <div className="max-w-3xl">
          <TextAreaInput
            label="Catatan"
            placeholder="Catatan tambahan terkait simpanan"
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
            router.push("/dashboard/bidang-usaha/finance/simpanan");
          }}
        >
          Simpan Simpanan
        </ActionButton>
      </div>

    </div>
  );
}
