//=============================================
// D:\aruna\apps\web\app\(auth)\entry\page.tsx
//=============================================

"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function EntryPage() {
  const router = useRouter();

  useEffect(() => {
    const go = async () => {
      try {
        const res = await fetch("/api/auth/me", {
          credentials: "include",
        });

        if (!res.ok) {
          router.replace("/login");
          return;
        }

        const data = await res.json();
        const user = data?.user;

        if (!user) {
          router.replace("/login");
          return;
        }

        const role = (user.role || "").toLowerCase();
        const status = user.status_setup;

        // ==========================================
        // 🔵 PREMIUM FLOW (tenant onboarding)
        // ==========================================

        // 1️⃣ SUDAH BAYAR → MENUNGGU APPROVAL ADMIN
        if (status === "waiting_approval") {
          router.replace("/setup-awal/waiting-approval");
          return;
        }

        // 2️⃣ MASIH PROSES SETUP PREMIUM
        if (status === "draft") {
          router.replace("/setup-awal/step1-company");
          return;
        }

        // 3️⃣ SUDAH ISI DATA TAPI BELUM BAYAR
        if (status === "waiting_payment") {
          router.replace("/setup-awal/step5-payment/method");
          return;
        }

        // 4️⃣ SUDAH DISETUJUI → OWNER
        if (status === "approved" && user.is_approved) {
          router.replace("/welcome");
          return;
        }

        // ==========================================
        // 🟢 STANDARD DASHBOARD (SELLER)
        // ==========================================
        if (role === "seller") {
          router.replace("/dashboard");
          return;
        }

        // ==========================================
        // 🟡 BUYER (tidak punya dashboard usaha)
        // ==========================================
        if (role === "buyer") {
          router.replace("/marketplace");
          return;
        }

        // ==========================================
        // 🔴 OWNER (sudah lewat welcome)
        // ==========================================
        if (role === "owner") {
          router.replace("/dashboard");
          return;
        }

        // Fallback
        router.replace("/marketplace");
      } catch (err) {
        console.error("Entry error:", err);
        router.replace("/login");
      }
    };

    go();
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center text-gray-400">
      Mengarahkan...
    </div>
  );
}
