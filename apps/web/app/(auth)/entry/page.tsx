//===================================
// apps\web\app\(auth)\entry\page.tsx
//===================================

"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getIdentityRedirect } from "@/lib/auth/identity-readiness";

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

        if (status === "waiting_verification") {
          const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
          const tenantResponse = await fetch(`${API}/tenant/onboarding/mine`, { credentials: "include", cache: "no-store" }).catch(() => null);
          const tenantBody = tenantResponse?.ok ? await tenantResponse.json().catch(() => null) : null;
          if (tenantBody?.application?.status === "WAITING_VERIFICATION") {
            router.replace("/setup-awal/tenant-waiting-approval");
            return;
          }
          router.replace("/setup-awal/verification-menunggu");
          return;
        }
        if (status === "ready_for_payment") {
          router.replace("/setup-awal/payment/method");
          return;
        }

        // ==========================================
        // 🔵 COMPANY PREMIUM ONBOARDING
        // ==========================================

        // 1️⃣ Setup company sudah diajukan dan menunggu approval.
        if (status === "waiting_approval") {
          const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
          const tenantResponse = await fetch(`${API}/tenant/onboarding/mine`, { credentials: "include", cache: "no-store" }).catch(() => null);
          const tenantBody = tenantResponse?.ok ? await tenantResponse.json().catch(() => null) : null;
          if (["PENDING", "REJECTED"].includes(tenantBody?.application?.status)) {
            router.replace("/setup-awal/tenant-waiting-approval");
            return;
          }
          router.replace("/setup-awal/waiting-approval");
          return;
        }

        // 2️⃣ Setup company menunggu pembayaran.
        if (status === "waiting_payment") {
          router.replace("/setup-awal/payment/method");
          return;
        }

        // 4️⃣ SUDAH DISETUJUI → OWNER
        if (status === "approved" && user.is_approved) {
          router.replace(user.tenant_id ? "/welcome/tenant" : "/welcome");
          return;
        }

        // Tenant standar menggunakan approval terpisah dari company.
        const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
        try {
          const tenantRequestResponse = await fetch(`${API}/tenant/onboarding/mine`, {
            credentials: "include",
            cache: "no-store",
          });
          if (tenantRequestResponse.ok) {
            const tenantRequestBody = await tenantRequestResponse.json();
            const application = tenantRequestBody?.application;
            if (application?.status === "WAITING_VERIFICATION" || application?.status === "PENDING" || application?.status === "REJECTED") {
              router.replace("/setup-awal/tenant-waiting-approval");
              return;
            }
            if (application?.status === "APPROVED" && application?.tenant_id) {
              router.replace("/welcome/tenant");
              return;
            }
          }
        } catch { /* Keep existing premium and buyer routing available. */ }

        // 4️⃣ Masih melanjutkan setup company premium.
        if (status === "draft") {
          const identityRedirect = await getIdentityRedirect("/setup-awal/step1-company");
          if (identityRedirect) {
            router.replace(identityRedirect);
            return;
          }
          router.replace("/setup-awal/step1-company");
          return;
        }

        // ==========================================
        // 🟢 STANDARD DASHBOARD (SELLER)
        // ==========================================
        if (role === "seller") {
          const identityRedirect = await getIdentityRedirect("/entry");
          if (identityRedirect) {
            router.replace(identityRedirect);
            return;
          }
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
          const identityRedirect = await getIdentityRedirect("/entry");
          if (identityRedirect) {
            router.replace(identityRedirect);
            return;
          }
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
