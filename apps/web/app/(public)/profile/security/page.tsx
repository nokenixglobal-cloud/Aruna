//=================================================
// apps\web\app\(public)\profile\security\page.tsx
//=================================================

"use client";

import { useState } from "react";
import { ArrowLeft, ShieldCheck, KeyRound } from "lucide-react";
import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import QuickAction from "@/components/ui/buttons/QuickAction";
import FormSection from "@/components/ui/forms/FormSection";
import TextInput from "@/components/ui/forms/TextInput";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";

export default function SecurityPage() {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const updatePassword = async () => {
    setError(null);
    setSuccess(null);

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError("Semua field wajib diisi.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Password baru dan konfirmasi tidak sama.");
      return;
    }

    if (newPassword.length < 8) {
      setError("Password baru minimal 8 karakter.");
      return;
    }

    setSaving(true);

    try {
      const res = await fetch("/api/user/change-password", {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data?.message || "Gagal mengganti password");
      }

      setSuccess("Password berhasil diperbarui.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="-mt-4 flex items-center justify-between">
        <PageHeader
          title="Keamanan Akun"
          subtitle="Kelola keamanan dan akses akun Anda"
          className="!mb-0"
        />
        <QuickAction
          icon={ArrowLeft}
          label="Kembali"
         onClick={() => router.push("/profile/keamanan")}
       />
     </div>

      <GlassCard className="p-6 space-y-6">
        <div className="flex items-start gap-3 text-emerald-600 dark:text-emerald-400">
          <ShieldCheck size={20} />
          <p className="text-sm leading-relaxed text-gray-700 dark:text-gray-300">
            Lindungi akun Anda dengan password yang kuat dan unik.
            Hindari menggunakan password yang sama di layanan lain.
          </p>
        </div>

        <FormSection title="Ubah Password">
          <div className="space-y-4">
            <TextInput
              label="Password Lama"
              type="password"
              value={currentPassword}
              onChange={(value) => setCurrentPassword(String(value))}
            />

            <TextInput
              label="Password Baru"
              type="password"
              placeholder="••••••••"
              value={newPassword}
              onChange={(value) => setNewPassword(String(value))}
            />

            <TextInput
              label="Konfirmasi Password Baru"
              type="password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(value) => setConfirmPassword(String(value))}
            />
          </div>

          {error && (
            <div className="text-sm text-red-600 bg-red-50 dark:bg-red-500/10 px-3 py-2 rounded-lg mt-3">
              {error}
            </div>
          )}

          {success && (
            <div className="text-sm text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10 px-3 py-2 rounded-lg mt-3">
              {success}
            </div>
          )}

          <div className="flex justify-end pt-4">
            <ActionButton
              variant="primary"
              loading={saving}
              icon={KeyRound}
              onClick={updatePassword}
            >
              Update Password
            </ActionButton>
          </div>
        </FormSection>
      </GlassCard>

      <GlassCard className="p-6">
        <h3 className="font-semibold mb-2">Sesi & Akses</h3>
        <p className="text-sm text-gray-500 dark:text-neutral-400">
          Di masa depan, halaman ini akan menampilkan daftar perangkat & sesi login aktif.
        </p>
      </GlassCard>

    </div>
  );
}
