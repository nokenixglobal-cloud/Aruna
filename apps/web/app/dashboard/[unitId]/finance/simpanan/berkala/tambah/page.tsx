//=======================================================================
// ARUNA TITAN – Tambah Simpanan Berkala
// D:\aruna\apps\web\app\dashboard\bidang-usaha\finance\simpanan\berkala\tambah\page.tsx
//=======================================================================

"use client";

import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  User,
  IdCard,
  Wallet,
  Calendar,
  Timer,
  FileText,
  ShieldCheck,
  PiggyBank,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";

export default function TambahSimpananBerkalaPage() {
  const router = useRouter();

  return (
    <div className="px-2 pb-24 space-y-6">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Tambah Simpanan Berkala"
        subtitle="Pendaftaran simpanan berjangka anggota"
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

      {/* ================= KONTRAK SIMPANAN ================= */}
      <GlassCard>
        <h3 className="font-semibold text-gray-700 dark:text-gray-200 mb-4">
          Kontrak Simpanan Berkala
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl">
          <SelectDropdown
            label="Tenor"
            placeholder="Pilih tenor"
            icon={<Timer size={14} />}
            options={[
              { label: "6 Bulan", value: "6" },
              { label: "12 Bulan", value: "12" },
              { label: "18 Bulan", value: "18" },
              { label: "24 Bulan", value: "24" },
            ]}
            required
          />

          <TextInput
            label="Setoran per Bulan"
            placeholder="Rp 0"
            iconLeft={<Wallet size={14} />}
            required
          />

          <TextInput
            label="Tanggal Mulai"
            type="date"
            iconLeft={<Calendar size={14} />}
            required
          />

          <TextInput
            label="Tanggal Jatuh Tempo"
            type="date"
            iconLeft={<Calendar size={14} />}
            helperText="Otomatis sesuai tenor (dapat disesuaikan)"
          />

          <SelectDropdown
            label="Metode Pembayaran"
            placeholder="Pilih metode"
            options={[
              { label: "Tunai", value: "cash" },
              { label: "Transfer Bank", value: "transfer" },
              { label: "Autodebet", value: "autodebet" },
            ]}
            required
          />

          <SelectDropdown
            label="Status Kontrak"
            placeholder="Status"
            icon={<ShieldCheck size={14} />}
            options={[
              { label: "Aktif", value: "aktif" },
              { label: "Pending", value: "pending" },
              { label: "Selesai", value: "selesai" },
            ]}
            required
          />
        </div>
      </GlassCard>

      {/* ================= KETERANGAN ================= */}
      <GlassCard>
        <h3 className="font-semibold text-gray-700 dark:text-gray-200 mb-4">
          Catatan Kontrak
        </h3>

        <div className="max-w-3xl">
          <TextAreaInput
            label="Catatan"
            placeholder="Keterangan tambahan kontrak simpanan berkala"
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
            router.push("/dashboard/bidang-usaha/finance/simpanan/berkala");
          }}
        >
          Simpan Kontrak
        </ActionButton>
      </div>

    </div>
  );
}
