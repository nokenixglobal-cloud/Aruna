//====================================================================
// D:\aruna\apps\web\app\(public)\profile\verification\submit\page.tsx
//====================================================================

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ShieldCheck, UploadCloud, User } from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import UploadField from "@/components/ui/forms/UploadField";

export default function VerificationSubmitPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    full_name: "",
    nik: "",
    birth_date: "",
    address: "",
    ktp_photo: "",
    selfie_photo: "",
  });

  const update = (key: string, value: any) =>
    setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = async () => {
    setSaving(true);

    await fetch("/api/user/verification/submit", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    setSaving(false);
    router.push("/profile/verification"); // kembali ke halaman status
  };

  return (
    <div className="space-y-10">

      {/* ================= HEADER ================= */}
      <div className="flex items-center justify-between">
        <PageHeader
          title="Verifikasi Akun"
          subtitle="Lengkapi data identitas untuk meningkatkan keamanan dan kepercayaan akun"
          className="!mb-0"
        />

        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold
                     bg-white/70 backdrop-blur-xl border border-black/5
                     hover:bg-white hover:border-black/10
                     dark:bg-slate-900/40 dark:text-gray-200 dark:border-white/10"
        >
          <ArrowLeft size={18} />
          Kembali
        </button>
      </div>

      {/* ================= INFO ================= */}
      <GlassCard className="p-6 flex gap-4 items-start">
        <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-500/10 flex items-center justify-center">
          <ShieldCheck size={22} />
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Data ini hanya digunakan untuk proses verifikasi identitas dan tidak dibagikan ke pihak lain.
        </p>
      </GlassCard>

      {/* ================= FORM ================= */}
      <GlassCard className="p-8 space-y-8">

        <div className="grid md:grid-cols-2 gap-6">

          <TextInput
            label="Nama Lengkap Sesuai KTP"
            value={form.full_name}
            onChange={(v) => update("full_name", String(v))}
            required
          />

          <TextInput
            label="Nomor Induk Kependudukan (NIK)"
            value={form.nik}
            onChange={(v) => update("nik", String(v))}
            required
          />

          <TextInput
            label="Tanggal Lahir"
            type="date"
            value={form.birth_date}
            onChange={(v) => update("birth_date", String(v))}
            required
          />

          <TextInput
            label="Alamat Sesuai KTP"
            value={form.address}
            onChange={(v) => update("address", String(v))}
            required
          />

        </div>

        {/* ================= UPLOAD ================= */}
        <div className="grid md:grid-cols-2 gap-6 pt-6 border-t border-neutral-200 dark:border-neutral-800">

          <div className="space-y-2">
            <p className="text-sm font-semibold flex items-center gap-2">
              <UploadCloud size={16} /> Foto KTP
            </p>
            <UploadField
              value={form.ktp_photo}
              uploadPath="/user/verification/ktp"
              fieldName="ktp"
              accept="image/*"
              onUploaded={(url) => update("ktp_photo", url)}
            />
          </div>

          <div className="space-y-2">
            <p className="text-sm font-semibold flex items-center gap-2">
              <User size={16} /> Selfie dengan KTP
            </p>
            <UploadField
              value={form.selfie_photo}
              uploadPath="/user/verification/selfie"
              fieldName="selfie"
              accept="image/*"
              onUploaded={(url) => update("selfie_photo", url)}
            />
          </div>

        </div>

        {/* ================= ACTION ================= */}
        <div className="flex justify-end pt-6 border-t border-neutral-200 dark:border-neutral-800">
          <ActionButton variant="primary" loading={saving} onClick={handleSubmit}>
            Kirim Pengajuan Verifikasi
          </ActionButton>
        </div>

      </GlassCard>

    </div>
  );
}
