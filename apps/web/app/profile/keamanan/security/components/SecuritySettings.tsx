//======================================================================
//apps\web\app\profile\keamanan\security\components\SecuritySettings.tsx 
//======================================================================

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  KeyRound,
  ArrowLeft,
  Monitor,
  LockKeyhole,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
} from "lucide-react";

import FormSection from "@/components/ui/forms/FormSection";
import TextInput from "@/components/ui/forms/TextInput";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import SecuritySectionHeader from "../../components/SecuritySectionHeader";

export default function SecuritySettings({ embedded = false }: { embedded?: boolean }) {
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
        const data = await res.json().catch(() => null);
        throw new Error(data?.message || "Gagal mengganti password.");
      }

      setSuccess("Password berhasil diperbarui.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (e: unknown) {
      setError(
        e instanceof Error ? e.message : "Terjadi kesalahan. Silakan coba lagi."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <SecuritySectionHeader
        icon={<ShieldCheck size={21} strokeWidth={1.8} />}
        title="Keamanan Akun"
        description="Jaga akun tetap aman dengan menggunakan password yang kuat dan unik. Hindari menggunakan password yang sama pada layanan lain."
      />

      {/* Form password */}
      <GlassCard className="p-5 sm:p-6">
        <div className="mb-6 flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] text-[var(--fg)]">
            <LockKeyhole size={20} strokeWidth={1.8} />
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="text-base font-semibold tracking-tight text-[var(--fg)]">
              Ubah Password
            </h2>
            <p className="mt-1 text-sm leading-6 text-[var(--text-soft)]">
              Perbarui kredensial login Anda secara berkala untuk membantu
              menjaga keamanan akun.
            </p>
          </div>
        </div>

        <div className="mb-6 h-px bg-[var(--border-soft)]" />

        <FormSection title="Informasi Password">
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
              placeholder="Minimal 8 karakter"
              value={newPassword}
              onChange={(value) => setNewPassword(String(value))}
            />

            <TextInput
              label="Konfirmasi Password Baru"
              type="password"
              placeholder="Masukkan kembali password baru"
              value={confirmPassword}
              onChange={(value) => setConfirmPassword(String(value))}
            />
          </div>
        </FormSection>

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-600 dark:text-red-400"
          >
            <AlertCircle size={17} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mt-5 flex items-start gap-2.5 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] px-4 py-3 text-sm text-[var(--fg)]"
          >
            <CheckCircle2
              size={17}
              className="mt-0.5 shrink-0 text-[var(--brand-primary)]"
            />
            <p>{success}</p>
          </div>
        )}

      </GlassCard>

      {/* Akses dan sesi */}
      <GlassCard className="p-5 sm:p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] text-[var(--fg)]">
            <Monitor size={20} strokeWidth={1.8} />
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-semibold text-[var(--fg)]">
              Sesi dan Akses
            </h3>
            <p className="mt-1 text-sm leading-6 text-[var(--text-soft)]">
              Kelola perangkat yang digunakan untuk mengakses akun Anda.
            </p>
          </div>

          <ChevronRight
            size={18}
            className="shrink-0 text-[var(--text-soft)]"
          />
        </div>

        <div className="mt-5 border-t border-[var(--border-soft)] pt-4">
          <p className="text-sm text-[var(--text-soft)]">
            Untuk melihat sesi login aktif, buka menu Sesi Login pada bagian
            Keamanan.
          </p>
        </div>
      </GlassCard>

      <StickyActionCard
        icon={<LockKeyhole size={17} />}
        title="Perbarui keamanan akun"
        description="Simpan password baru setelah mengisi dan memeriksa semua kolom."
        className="w-full"
        actionsClassName="flex-col-reverse sm:flex-row [&>button]:w-full sm:[&>button]:w-auto"
        actions={
          <>
            {!embedded && (
              <ActionButton
                variant="outline"
                disabled={saving}
                icon={ArrowLeft}
                onClick={() => router.push("/profile/keamanan")}
              >
                Batal
              </ActionButton>
            )}
            <ActionButton
              variant="primary"
              loading={saving}
              icon={KeyRound}
              onClick={updatePassword}
            >
              Simpan Password
            </ActionButton>
          </>
        }
      />
    </div>
  );
}
