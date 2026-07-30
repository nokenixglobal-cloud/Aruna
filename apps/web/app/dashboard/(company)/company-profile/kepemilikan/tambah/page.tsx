//============================================================================
// apps\web\app\dashboard\(company)\company-profile\kepemilikan\tambah\page.tsx
//============================================================================

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Users, ArrowLeft } from "lucide-react";
import { useDashboardData } from "@/app/dashboard/DashboardDataContext";

import axios from "@/lib/axios";

import dayjs from "dayjs";
import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import DatePicker from "@/components/ui/forms/DatePicker";

/* ================= PAGE ================= */
export default function TambahPemilikPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const { company } = useDashboardData();
  const companyId = company?.id;

  /* ================= FORM STATE ================= */
  const [name, setName] = useState("");
  const [identityNumber, setIdentityNumber] = useState("");
  const [birthPlace, setBirthPlace] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [address, setAddress] = useState("");
  const [npwp, setNpwp] = useState("");
  const [position, setPosition] = useState("");
  const [notes, setNotes] = useState("");

  const isValid =
    name.length > 2 &&
    identityNumber.length > 5 &&
    birthDate !== "" &&
    position !== "";

  /* ================= SAVE ================= */
  const handleSave = async () => {
    if (!isValid || !companyId) return;

    setLoading(true);
    try {
      await axios.post(`/company/owners/${companyId}`, {
        full_name: name,
        nik: identityNumber || undefined,
        npwp: npwp || undefined,
        birth_place: birthPlace || undefined,
        birth_date: birthDate || undefined,
        address: address || undefined,
        ownership_role: position, // PEMEGANG_SAHAM | PENDIRI
      });

      router.push("/dashboard/company-profile/kepemilikan");
    } finally {
      setLoading(false);
    }
  };

  /* ================= UI ================= */
  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Tambah Pemilik Perusahaan"
        subtitle="Data identitas pemilik saham (orang)"
        icon={<Users size={24} />}
        className="mt-8"
        actions={
          <ActionButton
            variant="secondary"
            icon={ArrowLeft}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }
      />

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-6 bg-white dark:bg-black/20">


{/* ================= FORM ================= */}
<div className="grid md:grid-cols-2 gap-6">

  {/* ===== KOLOM 1 : IDENTITAS ===== */}
  <div className="space-y-4">
    <TextInput
      label="Nama Lengkap"
      value={name}
      onChange={(v) => setName(String(v))}
      required
    />

    <TextInput
      label="No. NIK"
      value={identityNumber}
      onChange={(v) => setIdentityNumber(String(v))}
      required
    />

    <TextInput
      label="Tempat Lahir"
      value={birthPlace}
      onChange={(v) => setBirthPlace(String(v))}
    />

<DatePicker
  label="Tanggal Lahir"
  value={birthDate}
  onChange={(val: any) => {
    if (!val) return setBirthDate("");
    setBirthDate(dayjs(val).format("YYYY-MM-DD")); // paksa ISO
  }}
/>



  </div>

  {/* ===== KOLOM 2 : PERAN & LEGAL ===== */}
  <div className="space-y-4">
<SelectDropdown
  label="Peran Kepemilikan"
  value={position}
  options={[
    { label: "Pemegang Saham", value: "PEMEGANG_SAHAM" },
    { label: "Pendiri", value: "PENDIRI" },
  ]}
  onChange={(v) => setPosition(String(v))}
/>

    <TextInput
      label="NPWP"
      value={npwp}
      onChange={(v) => setNpwp(String(v))}
    />

    <TextAreaInput
      label="Alamat"
      value={address}
      onChange={(v) => setAddress(String(v))}
      required
    />
  </div>
</div>


        {/* ================= ACTION ================= */}
        <div className="flex gap-2 pt-4">
          <ActionButton variant="outline" onClick={() => router.back()}>
            Batal
          </ActionButton>

          <ActionButton
            variant="primary"
            loading={loading}
            disabled={!isValid}
            onClick={handleSave}
          >
            Simpan Data Pemilik
          </ActionButton>
        </div>
      </div>
    </div>
  );
}
