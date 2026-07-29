//=============================================================
// D:\aruna\apps\web\app\(public)\profile\verification\page.tsx
//=============================================================

"use client";

import { useEffect, useState } from "react";
import { ShieldCheck, AlertTriangle, Clock, X } from "lucide-react";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import QuickAction from "@/components/ui/buttons/QuickAction";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import UploadField from "@/components/ui/forms/UploadField";

type Status = "not_verified" | "editing" | "pending" | "verified" | "rejected";

export default function VerificationPage() {
  const router = useRouter();
  const [status, setStatus] = useState<Status>("not_verified");
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    full_name: "",
    nik: "",
    birth_date: "",
    address: "",
    ktp_photo: "",
    selfie_photo: "",
  });

  useEffect(() => {
    // nanti ambil status dari API
    // setStatus("pending");
  }, []);

  const update = (k: string, v: any) => setForm((f) => ({ ...f, [k]: v }));

  const submitVerification = async () => {
    setSaving(true);

    await fetch("/api/user/verification/submit", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    setSaving(false);
    setStatus("pending");
  };

  const statusUI = {
    not_verified: {
      icon: <AlertTriangle size={28} />,
      color: "bg-amber-100 text-amber-600 dark:bg-amber-500/10",
      title: "Akun Belum Diverifikasi",
      desc: "Lengkapi verifikasi identitas untuk keamanan dan kepercayaan transaksi.",
    },
    pending: {
      icon: <Clock size={28} />,
      color: "bg-blue-100 text-blue-600 dark:bg-blue-500/10",
      title: "Dalam Peninjauan",
      desc: "Pengajuan verifikasi Anda sedang diperiksa oleh tim kami.",
    },
    verified: {
      icon: <ShieldCheck size={28} />,
      color: "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/10",
      title: "Akun Terverifikasi",
      desc: "Identitas Anda telah terverifikasi. Akses penuh tersedia.",
    },
    rejected: {
      icon: <AlertTriangle size={28} />,
      color: "bg-red-100 text-red-600 dark:bg-red-500/10",
      title: "Verifikasi Ditolak",
      desc: "Dokumen tidak valid. Silakan ajukan ulang.",
    },
    editing: {} as any,
  }[status];

  return (
    <div className="space-y-10">
      <div className="-mt-4 flex items-center justify-between">
        <PageHeader
          title="Verifikasi Identitas"
          subtitle="Pastikan akun Anda terverifikasi untuk keamanan & kepercayaan transaksi"
          className="!mb-0"
        />
        <QuickAction
          icon={ArrowLeft}
          label="Kembali"
          onClick={() => router.push("/profile/data-diri")}
        />
      </div>

      {/* STATUS CARD */}
      {status !== "editing" && (
        <GlassCard className="p-8">
          <div className="flex items-start gap-6">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${statusUI.color}`}>
              {statusUI.icon}
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold mb-1">{statusUI.title}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">{statusUI.desc}</p>

              {status === "not_verified" || status === "rejected" ? (
                <div className="mt-6">
                  <ActionButton variant="primary" onClick={() => setStatus("editing")}>
                    Mulai Verifikasi
                  </ActionButton>
                </div>
              ) : null}
            </div>
          </div>
        </GlassCard>
      )}

      {/* FORM CARD */}
      {status === "editing" && (
        <GlassCard className="p-8 space-y-8">
          <h3 className="-mt-2 font-semibold">Form Verifikasi Identitas</h3>

          <div className="grid md:grid-cols-2 gap-6">
            <TextInput
              label="Nama Sesuai KTP"
              value={form.full_name}
              onChange={(v) => update("full_name", String(v))}
            />
            <TextInput
              label="NIK"
              value={form.nik}
              onChange={(v) => update("nik", String(v))}
            />
            <TextInput
              label="Tanggal Lahir"
              type="date"
              value={form.birth_date}
              onChange={(v) => update("birth_date", String(v))}
            />
            <TextInput
              label="Alamat"
              value={form.address}
              onChange={(v) => update("address", String(v))}
            />
          </div>

          <div className="grid md:grid-cols-2 gap-6 pt-6 border-t border-neutral-200 dark:border-neutral-800">
            <UploadField
              value={form.ktp_photo}
              uploadPath="/user/verification/ktp"
              fieldName="ktp"
              accept="image/*"
              onUploaded={(u) => update("ktp_photo", u)}
            />
            <UploadField
              value={form.selfie_photo}
              uploadPath="/user/verification/selfie"
              fieldName="selfie"
              accept="image/*"
              onUploaded={(u) => update("selfie_photo", u)}
            />
          </div>

          {/* ACTION BUTTONS */}
          <div className="flex justify-end gap-3 pt-6 border-t border-neutral-200 dark:border-neutral-800">
            <ActionButton
              variant="outline"
              onClick={() => setStatus("not_verified")}
            >
              Batal
            </ActionButton>

            <ActionButton
              variant="primary"
              loading={saving}
              onClick={submitVerification}
            >
              Ajukan Verifikasi
            </ActionButton>
          </div>
        </GlassCard>
      )}


      {/* INFO */}
      <GlassCard className="p-6 space-y-3">
        <h4 className="font-semibold text-sm">Kenapa verifikasi penting?</h4>
        <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1 list-disc pl-5">
          <li>Meningkatkan kepercayaan pembeli & penjual</li>
          <li>Melindungi akun dari penyalahgunaan</li>
          <li>Akses fitur finansial lebih aman</li>
          <li>Memenuhi standar keamanan platform</li>
        </ul>
      </GlassCard>
    </div>
  );
}
