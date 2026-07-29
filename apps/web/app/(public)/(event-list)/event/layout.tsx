//=============================================================
// D:\aruna\apps\web\app\(public)\(event-list)\event\layout.tsx
//=============================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import HeroSection from "@/components/public/hero/HeroSection";
import QuickAction from "@/components/ui/buttons/QuickAction";
import { Ticket, ShieldCheck } from "lucide-react";
import PublicStage from "@/components/public/layout/PublicStage";
import BaseModal from "@/components/modals/BaseModal";

export default function EventLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  const [showOrgModal, setShowOrgModal] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const [loadingAuth, setLoadingAuth] = useState(true);

  // ================= CHECK LOGIN & ROLES =================
  useEffect(() => {
    const checkUser = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/auth/user/me`,
          { credentials: "include" }
        );

        if (!res.ok) throw new Error();

        const d = await res.json();

        if (d?.user) {
          setIsLoggedIn(true);
          setUserRoles(d.user.roles || []); // ✅ multi-role source of truth
        }
      } catch (err) {
        setIsLoggedIn(false);
        setUserRoles([]);
      } finally {
        setLoadingAuth(false);
      }
    };

    checkUser();
  }, []);

  // ================= HANDLER =================
  const handleOrganizerClick = () => {
    if (loadingAuth) return; // hindari klik sebelum auth siap

    if (userRoles.includes("event_organizer")) {
      router.push("/dashboard/organizer"); // ✅ sudah organizer
    } else {
      setShowOrgModal(true); // tampilkan promo
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-neutral-950 dark:text-neutral-100 transition-colors duration-300">

      {/* ================= HERO GLOBAL EVENT ================= */}
      <div className="relative w-full mt-1 md:mt-2">
        <HeroSection align="left">

          <QuickAction
            label="Lihat Event Aktif"
            icon={Ticket}
            onClick={() => router.push("/event#event-list")}
          />

          <QuickAction
            label="Jadi Organizer"
            icon={ShieldCheck}
            onClick={handleOrganizerClick}
          />

        </HeroSection>

        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-b from-transparent to-transparent pointer-events-none" />
      </div>

      {/* ================= CONTENT WRAPPER ================= */}
      <PublicStage>
        <div className="pt-6 pb-16">{children}</div>
      </PublicStage>

      {/* ================= ORGANIZER PROMO MODAL ================= */}
      <BaseModal
        open={showOrgModal}
        onClose={() => setShowOrgModal(false)}
        title="Jadi Organizer Resmi di Aruna"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Kelola event profesional dengan sistem tiket terintegrasi,
            manajemen tenant, dan dukungan penuh dari platform Aruna.
          </p>

          <div className="flex gap-3 pt-2">
            {!isLoggedIn ? (
              <>
                <button
                  onClick={() => router.push("/register")}
                  className="flex-1 bg-emerald-600 text-white py-2 rounded-xl"
                >
                  Daftarkan Akun
                </button>

                <button
                  onClick={() => router.push("/login")}
                  className="flex-1 border border-slate-300 dark:border-slate-600 py-2 rounded-xl"
                >
                  Login
                </button>
              </>
            ) : (
              <button
                onClick={() => router.push("/organizer-register")}
                className="flex-1 bg-emerald-600 text-white py-2 rounded-xl"
              >
                Daftar sebagai Organizer
              </button>
            )}
          </div>
        </div>
      </BaseModal>

    </div>
  );
}
