//=========================================================
// D:\aruna\apps\web\components\public\header\EventMenu.tsx
//=========================================================

"use client";

import { useState, useRef, useEffect } from "react";
import { CalendarDays, Ticket, Store, ShieldCheck, ShoppingBag } from "lucide-react";
import { useRouter, useParams } from "next/navigation";
import { createPortal } from "react-dom";
import BaseModal from "@/components/modals/BaseModal";

export default function EventMenu() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const triggerRef = useRef<HTMLDivElement>(null);
  const closeTimeout = useRef<NodeJS.Timeout | null>(null);
  const [pos, setPos] = useState({ top: 0, left: 0 });

  const [showOrgModal, setShowOrgModal] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const { slug } = useParams<{ slug: string }>();

  const router = useRouter();

  useEffect(() => setMounted(true), []);

  // ================= AUTH CHECK =================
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
          setUserRoles(d.user.roles || []);
        }
      } catch {
        setIsLoggedIn(false);
        setUserRoles([]);
      } finally {
        setLoadingAuth(false);
      }
    };
    checkUser();
  }, []);

  useEffect(() => {
    if (!open || !triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    setPos({ top: rect.bottom + 10, left: rect.left });
  }, [open]);

  const go = (path: string) => {
    setOpen(false);
    router.push(path);
  };

  const handleOrganizerClick = () => {
    setOpen(false);
    if (loadingAuth) return;
    if (userRoles.includes("event_organizer")) {
      router.push("/dashboard/organizer");
    } else {
      setShowOrgModal(true);
    }
  };

  return (
    <div
      ref={triggerRef}
      className="relative z-50"
      onMouseEnter={() => {
        if (closeTimeout.current) clearTimeout(closeTimeout.current);
        setOpen(true);
      }}
      onMouseLeave={() => {
        closeTimeout.current = setTimeout(() => setOpen(false), 120);
      }}
    >
      {/* TRIGGER */}
      <button
        className="group flex items-center gap-2 px-3 py-1.5 rounded-xl
        hover:bg-orange-50 dark:hover:bg-orange-900/20
        transition text-sm font-semibold"
      >
        <CalendarDays size={16} className="text-orange-600 dark:text-orange-400 group-hover:scale-110 transition" />
        <span className="text-gray-800 dark:text-white">Event</span>
        <span className="text-xs text-gray-400 group-hover:text-orange-600 transition">▾</span>
      </button>

      {/* EVENT HUB PANEL */}
      {mounted && open &&
        createPortal(
          <div
            style={{ top: pos.top, left: pos.left }}
            className="fixed z-[999999]"
            onMouseEnter={() => closeTimeout.current && clearTimeout(closeTimeout.current)}
            onMouseLeave={() => closeTimeout.current = setTimeout(() => setOpen(false), 120)}
          >
            <div className="w-[340px] bg-white dark:bg-neutral-900
              text-gray-900 dark:text-white
              border border-gray-300 dark:border-neutral-700
              rounded-2xl shadow-2xl p-4 space-y-4">

              <div>
                <div className="text-sm font-semibold text-orange-600 mb-1">Ekosistem Event</div>
                <div className="text-xs text-gray-500">Ikut, jualan, atau kelola event di satu tempat</div>
              </div>

              <div className="space-y-3">

                {/* 1️⃣ EVENT AKTIF */}
                <div
                  onClick={() => go("/event")}
                  className="flex items-center gap-3 p-3 rounded-xl cursor-pointer
                  bg-orange-50 dark:bg-orange-900/20
                  border border-orange-200 dark:border-orange-800
                  hover:scale-[1.02] transition"
                >
                  <Ticket size={18} className="text-orange-600 dark:text-orange-400" />
                  <div>
                    <div className="text-sm font-semibold">Event Aktif Sekarang</div>
                    <div className="text-xs text-gray-500">Lihat event yang sedang berjalan</div>
                  </div>
                </div>

                {/* 2️⃣ ORGANIZER */}
                <div
                  onClick={handleOrganizerClick}
                  className="flex items-center gap-3 p-3 rounded-xl cursor-pointer
                  border border-gray-200 dark:border-neutral-700
                  hover:border-orange-400 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition"
                >
                  <ShieldCheck size={18} className="text-orange-600 dark:text-orange-400" />
                  <div>
                    <div className="text-sm font-semibold">Jadi Organizer</div>
                    <div className="text-xs text-gray-500">Ajukan & kelola event Anda</div>
                  </div>
                </div>


                {/* 3️⃣ PRODUK + KUPON */}
                <div className="grid grid-cols-2 gap-3">

                  <div
                    onClick={() => go(`/event/${slug}/products`)}
                    className="flex items-center gap-3 p-3 rounded-xl cursor-pointer
                    border border-gray-200 dark:border-neutral-700
                    hover:border-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition"
                  >
                    <ShoppingBag size={18} className="text-emerald-600 dark:text-emerald-400" />
                    <div className="text-sm font-semibold">Produk Event</div>
                  </div>

                  <div
                    onClick={() => go("/voucher")}
                    className="flex items-center gap-3 p-3 rounded-xl cursor-pointer
                    border border-gray-200 dark:border-neutral-700
                    hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition"
                  >
                    <Ticket size={18} className="text-blue-600 dark:text-blue-400" />
                    <div className="text-sm font-semibold">Kupon Event</div>
                  </div>
                </div>
              </div>

            </div>
          </div>,
          document.body
        )}

      {/* ORGANIZER MODAL */}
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
