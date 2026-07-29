//================================================================
// D:\aruna\apps\web\app\setup-awal\waiting-approval\page.tsx
//================================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function WaitingApproval() {
  const router = useRouter();
  const [checking, setChecking] = useState(false);

  const API_URL = process.env.NEXT_PUBLIC_API_URL!;

  // =============================================================
  // AUTO CHECK APPROVAL EVERY 4 SEC (LOGIC TETAP)
  // =============================================================
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        setChecking(true);

      const res = await fetch(`${API_URL}/auth/user/me`, {
        credentials: "include",
      });

      if (!res.ok) return;

      const data = await res.json();
      const user = data?.user;

      if (user?.is_approved) {
        router.replace("/welcome");
      }

      } catch (err) {
        console.error("Error checking approval:", err);
      } finally {
        setChecking(false);
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [router, API_URL]);

  // =============================================================
  // UI
  // =============================================================
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#060b14] via-[#0d1730] to-[#020617] p-6">

      <div
        className="
          w-full max-w-2xl relative
          bg-white/10 backdrop-blur-xl
          border border-white/20
          rounded-3xl shadow-2xl
          p-12 text-center
          animate-[fadeIn_0.8s_ease]
        "
      >
        {/* GLOW FRAME */}
        <div className="
          absolute inset-0 rounded-3xl pointer-events-none
          border border-teal-400/20
          shadow-[0_0_40px_8px_rgba(0,255,220,0.18)]
        " />

        {/* ICON PULSE */}
        <div className="flex justify-center mb-10">
          <div
            className="
              w-28 h-28 flex items-center justify-center
              rounded-full bg-teal-500/25
              backdrop-blur-md
              shadow-[0_0_30px_6px_rgba(0,255,220,0.35)]
              animate-[pulse_3s_ease-in-out_infinite]
            "
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-16 h-16 text-teal-300"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 6v6l4 2"
              />
            </svg>
          </div>
        </div>

        {/* TITLE */}
        <h1 className="text-4xl font-extrabold text-white mb-4 tracking-tight">
          Pembayaran Berhasil
        </h1>

        <p className="text-teal-300 text-lg font-semibold mb-6">
          Deposit Anda telah kami terima.
        </p>

        <p className="text-gray-300 max-w-xl mx-auto leading-relaxed">
          Saat ini akun bisnis Anda sedang dalam proses
          <span className="text-white font-semibold">
            {" "}verifikasi & aktivasi sistem
          </span>{" "}
          oleh tim Aruna.
        </p>

        <p className="text-gray-400 text-sm mt-3">
          Estimasi proses verifikasi: <b>± 5–10 menit</b>
        </p>

        {/* DIVIDER */}
        <div className="my-10 border-t border-white/20" />

        {/* WHAT NEXT */}
        <div className="text-left max-w-xl mx-auto space-y-4 text-gray-200 text-sm">
          <p className="font-semibold text-white text-lg">
            Yang sedang kami lakukan:
          </p>

          <ul className="space-y-2 list-disc pl-5">
            <li>Validasi data perusahaan & struktur usaha</li>
            <li>Aktivasi sistem dashboard premium</li>
            <li>Sinkronisasi fitur sesuai paket Anda</li>
            <li>Persiapan akses penuh ke sistem</li>
          </ul>
        </div>

        {/* STATUS */}
        <div className="mt-10 flex items-center justify-center gap-3 text-teal-400 text-sm">
          {checking ? (
            <>
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-teal-400"></span>
              </span>
              <span>Memeriksa status persetujuan…</span>
            </>
          ) : (
            <span>Menunggu persetujuan admin…</span>
          )}
        </div>

        {/* FOOTNOTE */}
        <p className="mt-6 text-xs text-gray-500">
          Halaman ini akan otomatis mengarahkan Anda ke dashboard
          setelah akun aktif.
        </p>
      </div>
    </div>
  );
}
