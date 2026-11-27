//===================================
// apps/web/app/(auth)/login/page.tsx
//===================================
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import TextInput from "@/components/ui/forms/TextInput";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import AuthHeader from "@/components/auth/AuthHeader";
import LoginAside from "@/components/auth/LoginAside";
import PublicFooter from "@/components/public/footer/PublicFooter";

import { useLoginForm } from "@/hooks/auth/useLoginForm";
import { requestPasswordReset } from "@/lib/api/auth";

export default function LoginPage() {
  const router = useRouter();
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotMessage, setForgotMessage] = useState("");
  const [forgotError, setForgotError] = useState("");

  const {
    form,
    loading,
    error,
    handleChange,
    handleLogin,
  } = useLoginForm();

  async function handleForgotPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setForgotLoading(true);
    setForgotError("");
    setForgotMessage("");
    try {
      const result = await requestPasswordReset(forgotEmail);
      setForgotMessage(result.message);
    } catch (error) {
      setForgotError(error instanceof Error ? error.message : "Permintaan tautan gagal.");
    } finally {
      setForgotLoading(false);
    }
  }

  return (
    <div
      className="
        min-h-screen
        bg-[var(--bg)]
        text-[var(--fg)]
        transition-colors
        duration-300
      "
    >
      {/* =================================================
          HEADER
      ================================================= */}

      <header className="relative">
        <AuthHeader />
      </header>

      {/* =================================================
          MAIN
      ================================================= */}

      <main
        className="
          relative
          min-h-[calc(100vh-180px)]
          overflow-hidden
          bg-[var(--bg)]
          transition-colors
          duration-300
        "
      >
        {/* PRIMARY GLOW */}

        <div
          className="
            pointer-events-none
            absolute
            -left-40
            top-20
            h-96
            w-96
            rounded-full
            bg-[var(--primary)]
            opacity-[0.08]
            blur-3xl
          "
        />

        {/* ACCENT GLOW */}

        <div
          className="
            pointer-events-none
            absolute
            -right-40
            bottom-20
            h-96
            w-96
            rounded-full
            bg-[var(--accent)]
            opacity-[0.08]
            blur-3xl
          "
        />

        {/* =================================================
            CONTENT
        ================================================= */}

        <div
          className="
            relative
            z-10
            grid
            min-h-[calc(100vh-180px)]
            grid-cols-1
            px-6
            py-8
            sm:px-10
            lg:grid-cols-2
            lg:px-16
          "
        >
          {/* =================================================
              LEFT : LOGIN ASIDE
          ================================================= */}

          <div
            className="
              hidden
              items-center
              lg:flex
            "
          >
            <LoginAside />
          </div>

          {/* =================================================
              RIGHT : LOGIN
          ================================================= */}

          <div
            className="
              grid
              place-items-center
            "
          >
            <div
              className="
                w-full
                max-w-xl
              "
            >
              <GlassCard
                className="
                  relative
                  flex
                  min-h-[520px]
                  w-full
                  flex-col
                  rounded-[30px]
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface)]
                  p-6
                  shadow-2xl
                  transition-colors
                  duration-300
                  sm:p-8
                "
              >
                {/* =================================================
                    COMPACT BRAND HEADER
                ================================================= */}

                <div
                  className="
                    mb-7
                    flex
                    items-center
                    gap-4
                  "
                >
                  {/* LOGO PNG */}

                  <div
                    className="
                      flex
                      h-14
                      w-14
                      shrink-0
                      items-center
                      justify-center
                    "
                  >
                    <img
                      src="/company/logo-app.png"
                      alt="Logo Aruna"
                      className="
                        h-12
                        w-12
                        object-contain
                      "
                    />
                  </div>

                  {/* BRAND + TITLE */}

                  <div className="min-w-0">
                    <p
                      className="
                        text-[11px]
                        font-semibold
                        tracking-wide
                        text-[var(--primary)]
                      "
                    >
                      PT. Aruna Nokenix Global
                    </p>

                    <h1
                      className="
                        mt-0.5
                        text-2xl
                        font-semibold
                        tracking-tight
                        text-[var(--fg)]
                      "
                    >
                      Welcome Back
                    </h1>

                    <p
                      className="
                        mt-0.5
                        text-xs
                        font-normal
                        leading-5
                        text-[var(--text-soft)]
                      "
                    >
                      Login dengan email, nomor HP, atau nama akun
                    </p>
                  </div>
                </div>

                {/* =================================================
                    ERROR
                ================================================= */}

                {error && (
                  <div
                    className="
                      mb-5
                      rounded-2xl
                      border
                      border-[var(--danger)]/20
                      bg-[var(--danger)]/10
                      p-3
                      text-center
                      text-sm
                      text-[var(--danger)]
                    "
                  >
                    {error}
                  </div>
                )}

                {/* =================================================
                    LOGIN FORM
                ================================================= */}

                <form
                  className="
                    space-y-5
                  "
                  onSubmit={handleLogin}
                >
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
                    className="
                      mt-2
                      h-12
                      w-full
                      rounded-xl
                      shadow-[0_12px_35px_var(--brand-primary-soft)]
                    "
                  >
                    SIGN IN
                  </ActionButton>
                </form>

                <div className="mt-4 text-right">
                  <button
                    type="button"
                    onClick={() => {
                      setShowForgotPassword((value) => !value);
                      setForgotEmail(form.identifier.includes("@") ? form.identifier : "");
                      setForgotMessage("");
                      setForgotError("");
                    }}
                    className="text-sm font-medium text-[var(--primary)] hover:underline"
                  >
                    Lupa password?
                  </button>
                </div>

                {showForgotPassword && (
                  <form className="mt-4 space-y-3 rounded-xl border border-[var(--border-soft)] p-4" onSubmit={handleForgotPassword}>
                    <p className="text-left text-sm text-[var(--text-soft)]">Masukkan email akun untuk menerima tautan pengaturan password.</p>
                    <TextInput
                      type="email"
                      name="forgotEmail"
                      autoComplete="email"
                      placeholder="Email akun"
                      value={forgotEmail}
                      onChange={(value) => setForgotEmail(value)}
                      required
                    />
                    {forgotMessage && <p role="status" className="text-left text-sm text-emerald-700">{forgotMessage}</p>}
                    {forgotError && <p role="alert" className="text-left text-sm text-[var(--danger)]">{forgotError}</p>}
                    <ActionButton type="submit" loading={forgotLoading} className="h-11 w-full rounded-xl">
                      Kirim tautan
                    </ActionButton>
                  </form>
                )}

                {/* =================================================
                    REGISTER
                ================================================= */}

                <div
                  className="
                    mt-7
                    text-center
                    text-sm
                    text-[var(--text-soft)]
                  "
                >
                  Belum punya akun?{" "}

                  <button
                    type="button"
                    onClick={() => {
                      const redirect = new URLSearchParams(window.location.search).get("redirect");
                      router.push(redirect
                        ? `/register?redirect=${encodeURIComponent(redirect)}`
                        : "/register");
                    }}
                    className="
                      font-semibold
                      text-[var(--primary)]
                      transition-colors
                      hover:text-[var(--brand-primary-hover)]
                      hover:underline
                    "
                  >
                    Daftar sekarang
                  </button>
                </div>

                {/* =================================================
                    FOOTER ACCENT
                ================================================= */}

                <div
                  className="
                    pointer-events-none
                    absolute
                    bottom-0
                    left-1/2
                    h-px
                    w-2/3
                    -translate-x-1/2
                    bg-gradient-to-r
                    from-transparent
                    via-[var(--primary)]
                    to-transparent
                    opacity-60
                  "
                />
              </GlassCard>
            </div>
          </div>
        </div>
      </main>

      {/* =================================================
          FOOTER
      ================================================= */}

      <footer
        className="
          border-t
          border-[var(--border-soft)]
          bg-[var(--surface)]
          text-[var(--fg)]
          transition-colors
          duration-300
        "
      >
        <PublicFooter />
      </footer>
    </div>
  );
}
