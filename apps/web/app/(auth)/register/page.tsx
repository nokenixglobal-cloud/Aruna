//========================================
// D:\aruna\apps\web\app\(public)\register\page.tsx
//========================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import TextInput from "@/components/ui/forms/TextInput";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import PageHeader from "@/components/ui/common/PageHeader";
import BrandBackground from "@/components/public/layout/BrandBackground";
import { AlertCircle, CheckCircle } from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

const FORM_KEY = "registerFormDraft";

export default function RegisterPage() {
  const router = useRouter();

  const [termsAccepted, setTermsAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    nama: "",
    email: "",
    no_hp: "",
    password: "",
    confirmPassword: "",
  });

  useEffect(() => {
    const saved = sessionStorage.getItem(FORM_KEY);
    if (saved) {
      setForm(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    const raw = sessionStorage.getItem("termsMeta");
    if (!raw) {
      setTermsAccepted(false);
      return;
    }

    try {
      const meta = JSON.parse(raw);

      // hanya anggap setuju jika berasal dari aksi FINAL
      if (meta?.accepted === true && meta?.confirmed === true) {
        setTermsAccepted(true);
      } else {
        setTermsAccepted(false);
      }
    } catch {
      setTermsAccepted(false);
    }
  }, []);

  const handleChange = (value: string | number, e?: any) => {
    if (!e?.target?.name) return;

    setForm((prev) => {
      const updated = { ...prev, [e.target.name]: value as string };
      sessionStorage.setItem(FORM_KEY, JSON.stringify(updated));
      return updated;
    });
  };


  const goToUserTerms = () => {
    router.push("/user-terms");
  };

  const handleRegister = async (e: any) => {
    e.preventDefault();

    if (!termsAccepted) {
      goToUserTerms();
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Password dan konfirmasi password tidak sama");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama: form.nama,
          email: form.email,
          no_hp: form.no_hp || undefined,
          password: form.password,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Registrasi gagal");
      }

      sessionStorage.removeItem(FORM_KEY); // hapus draft form
      router.replace("/login");

    } catch (err: any) {
      setError(err.message || "Terjadi kesalahan saat registrasi");
    } finally {
      setLoading(false);
    }
  };

return (
  <BrandBackground>
    <div className="grid grid-cols-1 lg:grid-cols-2 px-16">

      {/* LEFT : BRAND */}
      <div className="hidden lg:flex flex-col justify-center max-w-xl">
        <img
          src="/company/logo-app.png"
          alt="PT. Aruna Nokenix Global"
          className="w-20 mb-6"
        />

        <h1 className="text-4xl font-extrabold leading-tight">
          Mulai Perjalanan.<br />
          <span className="text-emerald-200">
            Bersama Aruna.
          </span>
        </h1>

        <p className="mt-4 text-lg text-white/80">
          Satu akun untuk masuk ke seluruh ekosistem
          usaha dan marketplace Aruna.
        </p>
      </div>

      {/* RIGHT : REGISTER */}
      <div className="grid place-items-center">
        <div className="w-full max-w-xl">

          <GlassCard
            className="
              relative w-full
              p-8 rounded-3xl shadow-2xl
              min-h-[600px]
              flex flex-col
            "
          >

            {/* HEADER (NON-SCROLL) — TANPA LOGO */}
            <PageHeader
              title="Buat Akun Baru"
              subtitle="Satu akun untuk memulai semua kemungkinan"
              centered
              className="mb-8"
            />

            {/* SCROLLABLE CONTENT */}
            <div className="flex-1 overflow-y-auto">

              {error && (
                <p className="bg-red-500/20 text-red-400 text-center p-3 rounded-xl text-sm mb-5">
                  {error}
                </p>
              )}

              <form className="space-y-5" onSubmit={handleRegister}>
                <TextInput
                  name="nama"
                  placeholder="Nama Lengkap"
                  value={form.nama}
                  onChange={handleChange}
                  required
                />

                <TextInput
                  name="email"
                  type="email"
                  placeholder="Email"
                  value={form.email}
                  onChange={handleChange}
                  required
                />

                <TextInput
                  name="no_hp"
                  placeholder="Nomor HP"
                  value={form.no_hp}
                  onChange={handleChange}
                  required
                />

                <TextInput
                  type="password"
                  name="password"
                  placeholder="Password"
                  value={form.password}
                  onChange={handleChange}
                  required
                />

                <TextInput
                  type="password"
                  name="confirmPassword"
                  placeholder="Konfirmasi Password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  required
                />

                <ActionButton
                  type="submit"
                  loading={loading}
                  className="w-full"
                  disabled={!termsAccepted}
                >
                  DAFTAR
                </ActionButton>
              </form>

              <div className="mt-6 text-center text-sm text-muted-foreground">
                Sudah punya akun?{" "}
                <button
                  type="button"
                  onClick={() => router.push("/login")}
                  className="text-[var(--brand-primary)] hover:underline font-semibold"
                >
                  Masuk
                </button>
              </div>

              <div className="mt-4 text-center text-sm">
                {!termsAccepted ? (
                  <button
                    type="button"
                    onClick={goToUserTerms}
                    className="inline-flex items-center gap-2 text-orange-400 hover:underline"
                  >
                    <AlertCircle size={16} />
                    Baca terlebih dahulu syarat & ketentuan
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={goToUserTerms}
                    className="inline-flex items-center gap-2 text-emerald-400 hover:underline"
                  >
                    <CheckCircle size={16} />
                    Anda telah menyetujui syarat & ketentuan
                  </button>
                )}
              </div>

            </div>
          </GlassCard>
        </div>
      </div>

    </div>
  </BrandBackground>
);

}
