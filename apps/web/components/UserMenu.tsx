//==========================================
// D:\aruna\apps\web\components\UserMenu.tsx
//==========================================

"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useDashboardMode } from "@/app/dashboard/DashboardModeContext";

export default function UserMenu({ user }: { user: any }) {
  const router = useRouter();
  const { isAdminMode } = useDashboardMode();
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  /* ===== CLOSE ON OUTSIDE CLICK ===== */
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  /* ===== LOGOUT (SAMA PERSIS DENGAN HEADER LAMA) ===== */
  const handleLogout = async () => {
    const API =
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

    try {
      if (isAdminMode) {
        await fetch(`${API}/auth/admin/logout`, {
          method: "POST",
          credentials: "include",
        });
      }

      await fetch(`${API}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch (e) {
      console.error("Logout error:", e);
    } finally {
      router.replace(isAdminMode ? "/login" : "/login");
    }
  };

  return (
    <div ref={ref} className="relative">
      {/* AVATAR */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="
          ml-2 w-9 h-9 rounded-full
          bg-gradient-to-br from-teal-400 to-emerald-600
          flex items-center justify-center
          text-white font-bold shadow
          flex-shrink-0
        "
      >
        {user?.name?.[0] || <User size={18} />}
      </button>

      {/* DROPDOWN */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="
            absolute right-0 top-14 w-56 z-50
            rounded-xl border
            bg-white dark:bg-slate-900
            border-gray-200 dark:border-slate-700
            shadow-xl
            p-4
            text-gray-800 dark:text-slate-100
            "
          >
            <div className="mb-3">
              <p className="font-semibold">
                {user?.name || "User"}
              </p>
              <p className="text-xs text-white/70">
                {user?.email}
              </p>
            </div>
            
            <button
              onClick={() => {
                setOpen(false);
                window.location.href = "/products"; // PUTUS DASHBOARD LAYOUT
              }}
              className="w-full text-left text-sm py-2 hover:text-teal-200"
            >
              🛒 Ke Marketplace
            </button>

            <button
              onClick={() => router.push("/profile")}
              className="w-full text-left text-sm py-2 hover:text-teal-200"
            >
              👤 Profil Saya
            </button>

            <button
              onClick={handleLogout}
              className="w-full text-left text-sm py-2 text-red-300 hover:text-red-400"
            >
              <LogOut size={16} className="inline mr-1" />
              Logout
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
