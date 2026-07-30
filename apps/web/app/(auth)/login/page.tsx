//==============================================
// D:\aruna\apps\web\app\(public)\login\page.tsx
//==============================================

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import TextInput from "@/components/ui/forms/TextInput";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import PageHeader from "@/components/ui/common/PageHeader";
import BrandBackground from "@/components/public/layout/BrandBackground";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export default function LoginPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    identifier: "",
    password: "",
  });

  const handleChange = (value: string | number, e?: any) => {
    if (!e?.target?.name) return;
    setForm((prev) => ({ ...prev, [e.target.name]: value as string }));
  };

  const handleLogin = async (e: any) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const payload = {
        identifier: form.identifier,
        email: form.identifier, // kompatibilitas backend lama
        password: form.password,
      };

      /**
       * ============================
       * 1️⃣ LOGIN ADMIN / SUPER ADMIN
       * ============================
       */
      let res = await fetch(`${API_URL}/auth/admin/login`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const data = await res.json();
        return router.replace("/admin/dashboard");
      }


      /**
       * ============================
       * 2️⃣ LOGIN USER
       * ============================
       */
      res = await fetch(`${API_URL}/auth/user/login`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Login gagal");
      }

      // ✅ TAMBAHAN
      localStorage.setItem("user_token", data.token);

      const user = data.user;

    /**
     * ============================
     * 3️⃣ FLOW USER (UPDATED)
     * ============================
     */

    // 🏢 OWNER (pemilik usaha)
    if (user.role === "owner") {

      if (user.status_setup === "waiting_approval") {
        return router.replace("/setup-awal/waiting-approval");
      }

      if (!user.status_setup || user.status_setup === "draft") {
        return router.replace("/setup-awal/step1-company");
      }

      if (user.status_setup === "waiting_payment" && user.has_paid !== true) {
        return router.replace("/setup-awal/step5-payment/method");
      }

      if (user.is_approved !== true) {
        return router.replace("/setup-awal/waiting-approval");
      }

      return router.replace("/dashboard");
    }

    // 🛒 SELLER (staff penjual toko)
    if (user.role === "seller") {
      return router.replace("/products");
    }

    // 👤 USER BIASA / BUYER
    return router.replace("/products");
      
    } catch (err: any) {
      setError(err.message || "Terjadi kesalahan saat login");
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
            Bangun Usaha.<br />
            <span className="text-emerald-200">
              Tumbuh Bersama Aruna.
            </span>
          </h1>

          <p className="mt-4 text-lg text-white/80">
            Platform marketplace dan manajemen usaha
            untuk pelaku bisnis lokal hingga enterprise.
          </p>

          <ul className="mt-6 space-y-3 text-sm text-white/70">
            <li>✔️ Buka toko & kelola produk</li>
            <li>✔️ Sistem usaha rapi & terintegrasi</li>
            <li>✔️ Siap scale jangka panjang</li>
          </ul>
        </div>

        {/* RIGHT : LOGIN */}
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

              <div className="text-center mb-4">
                <img
                  src="/company/logo-app.png"
                  alt="Logo Aruna"
                  className="w-16 mx-auto"
                />
                <p className="mt-2 text-sm font-bold tracking-wide text-[var(--brand-primary)]">
                  PT. Aruna Nokenix Global
                </p>
              </div>

              <PageHeader
                title="Welcome Back"
                subtitle="Login dengan email, nomor HP, atau nama akun"
                centered
                className="mb-8"
              />

              {error && (
                <p className="bg-red-500/20 text-red-400 text-center p-3 rounded-xl text-sm mb-5">
                  {error}
                </p>
              )}

              <form className="space-y-6" onSubmit={handleLogin}>
                <TextInput
                  name="identifier"
                  placeholder="Email / No. HP / Nama Akun"
                  value={form.identifier}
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

                <ActionButton
                  type="submit"
                  loading={loading}
                  className="w-full"
                >
                  SIGN IN
                </ActionButton>
              </form>

              <div className="mt-6 text-center text-sm text-muted-foreground">
                Belum punya akun?{" "}
                <button
                  type="button"
                  onClick={() => router.push("/register")}
                  className="text-[var(--brand-primary)] hover:underline font-semibold"
                >
                  Daftar sekarang
                </button>
              </div>

            </GlassCard>
          </div>
        </div>

      </div>
    </BrandBackground>
  );
}
