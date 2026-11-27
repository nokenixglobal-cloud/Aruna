//======================================
// apps/web/app/(auth)/register/page.tsx
//======================================

"use client";

import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle,
} from "lucide-react";

import TextInput from "@/components/ui/forms/TextInput";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";

import AuthHeader from "@/components/auth/AuthHeader";
import LoginAside from "@/components/auth/LoginAside";
import PublicFooter from "@/components/public/footer/PublicFooter";

import { useRegisterForm } from "@/hooks/auth/useRegisterForm";

export default function RegisterPage() {
  const router = useRouter();

  const {
    form,
    termsAccepted,
    loading,
    error,
    handleChange,
    handleRegister,
    goToUserTerms,
  } = useRegisterForm();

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

        {/* =================================================
            DECORATIVE PRIMARY GLOW
        ================================================= */}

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

        {/* =================================================
            DECORATIVE ACCENT GLOW
        ================================================= */}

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
              LEFT : REGISTER ASIDE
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
              RIGHT : REGISTER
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
                  min-h-[600px]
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

              <div className="mb-6 flex items-center gap-4">
                {/* LOGO */}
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
                    className="h-12 w-12 object-contain"
                  />
                </div>

                {/* TEXT */}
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
                    Buat Akun Baru
                  </h1>

                  <p
                    className="
                      mt-0.5
                      text-xs
                      font-normal
                      text-[var(--text-soft)]
                    "
                  >
                    Satu akun untuk memulai semua kemungkinan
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
                      flex
                      items-start
                      gap-3
                      rounded-2xl
                      border
                      border-[var(--danger)]/20
                      bg-[var(--danger)]/10
                      px-4
                      py-3
                      text-sm
                      text-[var(--danger)]
                    "
                  >

                    <AlertCircle
                      size={17}
                      className="
                        mt-0.5
                        shrink-0
                      "
                    />

                    <span>
                      {error}
                    </span>

                  </div>
                )}


                {/* =================================================
                    REGISTER FORM
                ================================================= */}

                <form
                  className="
                    space-y-5
                  "
                  onSubmit={handleRegister}
                >

                  <TextInput
                    name="nama"
                    maxLength={150}
                    placeholder="Nama Lengkap"
                    value={form.nama}
                    onChange={handleChange}
                    required
                  />

                  <TextInput
                    name="email"
                    type="email"
                    maxLength={150}
                    placeholder="Email"
                    value={form.email}
                    onChange={handleChange}
                    required
                  />

                  <TextInput
                    name="no_hp"
                    maxLength={50}
                    placeholder="Nomor HP"
                    value={form.no_hp}
                    onChange={handleChange}
                    required
                  />

                  <TextInput
                    type="password"
                    name="password"
                    minLength={8}
                    placeholder="Password"
                    value={form.password}
                    onChange={handleChange}
                    required
                  />

                  <TextInput
                    type="password"
                    name="confirmPassword"
                    minLength={8}
                    placeholder="Konfirmasi Password"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    required
                  />


                  {/* =================================================
                      SUBMIT
                  ================================================= */}

                  <ActionButton
                    type="submit"
                    loading={loading}
                    disabled={!termsAccepted}
                    className="
                      mt-2
                      h-12
                      w-full
                      rounded-xl
                      shadow-lg
                      transition-all
                      duration-200
                      hover:shadow-[0_10px_35px_var(--brand-primary-soft)]
                    "
                  >

                    <span
                      className="
                        flex
                        items-center
                        justify-center
                        gap-2
                      "
                    >
                      DAFTAR

                      {!loading && (
                        <ArrowRight
                          size={16}
                        />
                      )}
                    </span>

                  </ActionButton>

                </form>


                {/* =================================================
                    LOGIN LINK
                ================================================= */}

                <div
                  className="
                    mt-7
                    text-center
                    text-sm
                    text-[var(--text-soft)]
                  "
                >
                  Sudah punya akun?{" "}

                  <button
                    type="button"
                    onClick={() => {
                      const redirect = new URLSearchParams(window.location.search).get("redirect");
                      router.push(redirect
                        ? `/login?redirect=${encodeURIComponent(redirect)}`
                        : "/login");
                    }}
                    className="
                      font-semibold
                      text-[var(--primary)]
                      transition-colors
                      hover:text-[var(--brand-primary-hover)]
                      hover:underline
                    "
                  >
                    Masuk
                  </button>

                </div>


                {/* =================================================
                    TERMS
                ================================================= */}

                <div
                  className="
                    mt-5
                    border-t
                    border-[var(--border-soft)]
                    pt-5
                    text-center
                    text-sm
                  "
                >

                  {!termsAccepted ? (

                    <button
                      type="button"
                      onClick={goToUserTerms}
                      className="
                        inline-flex
                        items-center
                        gap-2
                        text-[var(--warning)]
                        transition-opacity
                        hover:opacity-80
                        hover:underline
                      "
                    >

                      <AlertCircle
                        size={16}
                      />

                      Baca terlebih dahulu
                      syarat & ketentuan

                    </button>

                  ) : (

                    <button
                      type="button"
                      onClick={goToUserTerms}
                      className="
                        inline-flex
                        items-center
                        gap-2
                        text-[var(--success)]
                        transition-opacity
                        hover:opacity-80
                        hover:underline
                      "
                    >

                      <CheckCircle
                        size={16}
                      />

                      Anda telah menyetujui
                      syarat & ketentuan

                    </button>

                  )}

                </div>


                {/* =================================================
                    FOOTNOTE
                ================================================= */}

                <p
                  className="
                    mt-5
                    text-center
                    text-[10px]
                    leading-5
                    text-[var(--text-muted)]
                  "
                >
                  Dengan melanjutkan, Anda menyetujui
                  ketentuan penggunaan layanan Aruna.
                </p>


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

