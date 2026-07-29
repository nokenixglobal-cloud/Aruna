//===================================================================================
// D:\aruna\apps\web\app\(public)\(onboarding)\setup-awal\organizer-register\page.tsx
//===================================================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import GlassCard from "@/components/ui/cards/GlassCard";
import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import BrandBackground from "@/components/public/layout/BrandBackground";
import { AlertCircle, CheckCircle } from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export default function OrganizerRegisterPage() {
  const router = useRouter();

  // organizer data
  const [orgName, setOrgName] = useState("");
  const [experience, setExperience] = useState("");

  // user profile (readonly)
  const [personInCharge, setPersonInCharge] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  const [termsAccepted, setTermsAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ================= LOAD USER LOGIN =================
  useEffect(() => {
    const loadUser = async () => {
      try {
        const res = await fetch(`${API_URL}/auth/user/me`, {
          credentials: "include",
        });
        const data = await res.json();
        if (data?.user) {
          setPersonInCharge(data.user.nama || "");
          setEmail(data.user.email || "");
          setPhone(data.user.no_hp || "");
        }
      } catch {}
    };
    loadUser();
  }, []);

  // ================= LOAD DRAFT =================
  useEffect(() => {
    const saved = sessionStorage.getItem("organizerRegisterDraft");
    if (!saved) return;
    try {
      const d = JSON.parse(saved);
      setOrgName(d.orgName || "");
      setExperience(d.experience || "");
    } catch {}
  }, []);

  // ================= SAVE DRAFT =================
  useEffect(() => {
    sessionStorage.setItem(
      "organizerRegisterDraft",
      JSON.stringify({ orgName, experience })
    );
  }, [orgName, experience]);

  // ================= TERMS =================
  useEffect(() => {
    const raw = sessionStorage.getItem("organizerTermsMeta");
    if (!raw) return setTermsAccepted(false);
    try {
      const meta = JSON.parse(raw);
      setTermsAccepted(meta?.accepted && meta?.confirmed);
    } catch {
      setTermsAccepted(false);
    }
  }, []);

  const goToTerms = () => router.push("/organizer-terms");

  const handleNext = (e: any) => {
    e.preventDefault();

    if (!termsAccepted) return goToTerms();
    if (!orgName.trim()) return;

    // 🔥 TANDAI INI FLOW ORGANIZER
    localStorage.setItem(
      "onboarding_setup",
      JSON.stringify({
        setup_type: "organizer"
      })
    );

    router.push("/setup-awal/organizer-payment?type=organizer");
  };

  return (
    <BrandBackground>
      <div className="grid grid-cols-1 lg:grid-cols-2 px-16">
      {/* LEFT : BRAND MESSAGE */}
      <div className="hidden lg:flex flex-col justify-center max-w-xl">
        <img
          src="/company/logo-app.png"
          alt="PT. Aruna Nokenix Global"
          className="w-20 mb-6"
        />

        <h1 className="text-4xl font-extrabold leading-tight">
          Jadi Penggerak Event.<br />
          <span className="text-emerald-200">
            Bersama Ekosistem Aruna.
          </span>
        </h1>

        <p className="mt-4 text-lg text-white/80">
          Kelola event lebih profesional, terintegrasi dengan sistem tiket,
          manajemen peserta, dan dukungan penuh dari platform Aruna.
        </p>
      </div>

        {/* RIGHT : FORM */}
        <div className="grid place-items-center">
          <div className="w-full max-w-xl">
            <GlassCard className="relative w-full p-8 rounded-3xl shadow-2xl min-h-[600px] flex flex-col">
              <PageHeader
                title="Daftar Sebagai Organizer"
                subtitle="Ajukan diri sebagai penyelenggara event resmi di platform"
                centered
                className="mb-8"
              />

              <div className="flex-1 overflow-y-auto">
                {error && (
                  <p className="bg-red-500/20 text-red-400 text-center p-3 rounded-xl text-sm mb-5">
                    {error}
                  </p>
                )}

                <form className="space-y-5" onSubmit={handleNext}>
                  <TextInput
                    placeholder="Nama Penyelenggara / Brand Event"
                    value={orgName}
                    onChange={(v) => setOrgName(v as string)}
                    required
                  />

                  <TextInput
                    placeholder="Nama Penanggung Jawab"
                    value={personInCharge}
                    disabled
                  />

                  <TextInput
                    placeholder="Nomor HP"
                    value={phone}
                    disabled
                  />

                  <TextInput
                    placeholder="Email"
                    value={email}
                    disabled
                  />

                  <TextAreaInput
                    placeholder="Pengalaman Mengelola Event (opsional)"
                    value={experience}
                    onChange={(v) => setExperience(v as string)}
                  />

                  <ActionButton
                    type="submit"
                    className="w-full"
                    loading={loading}
                    disabled={!termsAccepted}
                  >
                    Selanjutnya
                  </ActionButton>
                </form>

                <div className="mt-4 text-center text-sm">
                  {!termsAccepted ? (
                    <button
                      type="button"
                      onClick={goToTerms}
                      className="inline-flex items-center gap-2 text-orange-400 hover:underline"
                    >
                      <AlertCircle size={16} />
                      Baca terlebih dahulu syarat & ketentuan organizer
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={goToTerms}
                      className="inline-flex items-center gap-2 text-emerald-400 hover:underline"
                    >
                      <CheckCircle size={16} />
                      Anda telah menyetujui syarat & ketentuan organizer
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
