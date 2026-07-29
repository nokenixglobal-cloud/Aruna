//======================================================================
// ARUNA TITAN
// D:\aruna\apps\web\app\dashboard\bidang-usaha\finance\anggota\tambah\page.tsx
//======================================================================

"use client";

import { useRouter } from "next/navigation";
import {
  User,
  IdCard,
  Phone,
  MapPin,
  Calendar,
  Home,
  Map,
  Building2,
  Globe,
  ArrowLeft,
  UserPlus,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import ActionButton from "@/components/ui/buttons/ActionButton";

export default function TambahAnggotaPage() {
  const router = useRouter();

  return (
    <div className="px-2 pb-24 space-y-6">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Tambah Anggota"
        subtitle="Form pendaftaran anggota koperasi"
        icon={<UserPlus size={16} />}
        gradient
        className="mt-3"
        actions={
          <ActionButton
            label="Kembali"
            variant="secondary"
            icon={<ArrowLeft size={14} />}
            onClick={() => router.back()}
          />
        }
      />

      {/* ================= FORM ================= */}
      <GlassCard>
        <div className="space-y-6">

          {/* NAMA */}
          <TextInput
            label="Nama Lengkap"
            placeholder="Nama sesuai KTP"
            iconLeft={<User size={14} />}
            className="max-w-xl"
          />

          {/* NIK & HP */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-xl">
            <TextInput
              label="NIK"
              placeholder="16 digit NIK"
              iconLeft={<IdCard size={14} />}
            />
            <TextInput
              label="No. HP"
              placeholder="08xxxxxxxxxx"
              iconLeft={<Phone size={14} />}
            />
          </div>

          {/* LAHIR */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-xl">
            <TextInput
              label="Tempat Lahir"
              iconLeft={<MapPin size={14} />}
            />
            <TextInput
              label="Tanggal Lahir"
              type="date"
              iconLeft={<Calendar size={14} />}
            />
          </div>

          {/* ALAMAT */}
          <TextAreaInput
            label="Alamat"
            rows={3}
            iconLeft={<Home size={14} />}
            className="max-w-xl"
          />

          {/* DESA & KEC */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-xl">
            <TextInput
              label="Desa / Kelurahan"
              iconLeft={<Map size={14} />}
            />
            <TextInput
              label="Kecamatan / Distrik"
              iconLeft={<Map size={14} />}
            />
          </div>

          {/* KAB & PROV */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-xl">
            <TextInput
              label="Kabupaten / Kota"
              iconLeft={<Building2 size={14} />}
            />
            <TextInput
              label="Provinsi"
              iconLeft={<Globe size={14} />}
            />
          </div>

        </div>
      </GlassCard>

      {/* ================= ACTION ================= */}
      <div className="flex justify-end gap-2">
        <ActionButton
          label="Batal"
          variant="secondary"
          onClick={() => router.back()}
        />
        <ActionButton
          label="Simpan Anggota"
          onClick={() => {
            // submit logic here
            router.back();
          }}
        />
      </div>

    </div>
  );
}
