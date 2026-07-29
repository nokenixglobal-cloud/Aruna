//======================================================
// D:\aruna\apps\web\components\public\auth\AuthGate.tsx
//======================================================

"use client";

import { useEffect } from "react";

export default function AuthGate() {
  useEffect(() => {
    const checkUser = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/auth/user/me`,
          { credentials: "include" }
        );

        if (!res.ok) return;

        const { user } = await res.json();
        if (!user) return;

        // 🚫 WAITING APPROVAL
        if (user.status_setup === "waiting_approval") {
          if (!window.location.pathname.includes("waiting-approval")) {
            window.location.href = "/setup-awal/waiting-approval";
          }
          return;
        }

        // 🚫 BELUM SETUP
        if (!user.status_setup || user.status_setup === "draft") {
          if (!window.location.pathname.includes("step1-company")) {
            window.location.href = "/setup-awal/step1-company";
          }
          return;
        }

        // 🚫 BELUM BAYAR
        if (user.role === "owner" && user.has_paid !== true) {
          if (!window.location.pathname.includes("payment")) {
            window.location.href = "/setup-awal/step4-payment/method";
          }
          return;
        }
      } catch {}
    };

    checkUser();
  }, []);

  return null;
}
