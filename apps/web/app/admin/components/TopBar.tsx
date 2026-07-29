//=====================================================
// D:\aruna\apps\web\app\admin\components\TopBar.tsx
//=====================================================

"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { useRouter } from "next/navigation";

export default function TopBar({ onToggleSidebar }: { onToggleSidebar: () => void }) {
  const router = useRouter();

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [theme, setTheme] = useState("dark");

  const [notifications, setNotifications] = useState<any[]>([]);
  const safeNotifications = Array.isArray(notifications)
    ? notifications
    : Array.isArray((notifications as any)?.data)
    ? (notifications as any).data
    : [];

    useEffect(() => {
      const loadNotif = async () => {
        try {
          const API =
            process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

          const res = await fetch(
            `${API}/admin/core/users/waiting-approvals`,
            {
              credentials: "include",
              cache: "no-store",
            }
          );

          if (!res.ok) {
            setNotifications([]);
            return;
          }

          const data = await res.json();
          setNotifications(Array.isArray(data) ? data : []);
        } catch {
          setNotifications([]);
        }
      };

      loadNotif();
      const interval = setInterval(loadNotif, 5000);
      return () => clearInterval(interval);
    }, []);

  useEffect(() => {
    const saved = localStorage.getItem("admin-theme") || "dark";
    setTheme(saved);
    saved === "light"
      ? document.documentElement.classList.remove("dark")
      : document.documentElement.classList.add("dark");
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    localStorage.setItem("admin-theme", next);
    next === "light"
      ? document.documentElement.classList.remove("dark")
      : document.documentElement.classList.add("dark");
    setTimeout(() => setTheme(next), 10);
  };

  const logout = async () => {
    const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

    // AUTH CORE LOGOUT
    await fetch(`${API}/auth/logout`, {
      method: "POST",
      credentials: "include",
    });

    // redirect ke login unified
    window.location.href = "/login";
  };

  return (
    <div
      className="
        fixed top-0 left-0 right-0 w-full z-[30]
        h-14 px-6 flex items-center justify-between
        text-white font-medium select-none
      "
      style={{
        background: `
          linear-gradient(
            135deg,
            #00111A 0%,
            #024873 15%,
            #0B2C64 35%,
            #5A0BAE 60%,
            #00F0FF 100%
          )
        `,
        borderBottom: "1px solid rgba(255,255,255,0.12)",
      }}
    >
      {/* 🔥 CAHAYA BERJALAN */}
      <motion.div
        initial={{ x: "-135%" }}
        animate={{ x: "135%" }}
        transition={{ repeat: Infinity, duration: 6.2, ease: "linear" }}
        className="absolute top-0 left-0 h-full w-[40%] pointer-events-none"
        style={{
          background:
            "linear-gradient(110deg, transparent 0%, rgba(0,255,255,0.15) 45%, rgba(0,255,255,0.55) 50%, rgba(0,255,255,0.15) 55%, transparent 100%)",
          filter: "blur(16px)",
          opacity: 0.9,
        }}
      />

      {/* LEFT */}
      <div className="flex items-center gap-3 relative z-10">
        <button
          onClick={onToggleSidebar}
          className="
            text-xl font-bold
            hover:text-cyan-200 transition
          "
        >
          ☰
        </button>

        <Image
          src="/logo-app.png"
          alt="Logo Aruna"
          width={26}
          height={26}
          className="rounded-md object-contain"
        />

        <span className="hidden md:block font-semibold text-sm tracking-wide">
          PT. Aruna Nokenix Global
        </span>
      </div>

      {/* CENTER */}
      <h1 className="text-base sm:text-lg font-semibold tracking-wide relative z-10">
        Admin Panel
      </h1>

      {/* RIGHT */}
      <div className="flex items-center space-x-4 relative z-10">
        <button
          onClick={() => router.push("/dashboard?admin_mode=1")}
          className="
            px-3 py-1.5 rounded-lg text-xs font-semibold
            bg-cyan-400/90 text-black
            hover:bg-cyan-300 transition shadow
          "
        >
          Dashboard User
        </button>

        <button
          onClick={toggleTheme}
          className="p-2 rounded-full hover:bg-white/10 transition"
        >
          {theme === "dark" ? "🌞" : "🌙"}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => {
              setNotifOpen(!notifOpen);
              setProfileOpen(false);
            }}
            className="relative p-2 rounded-full hover:bg-white/10 transition"
          >
            🔔
            {safeNotifications.length > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            )}
          </button>

          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="
                  absolute right-0 mt-2 w-80 p-4 rounded-xl shadow-xl
                  bg-neutral-900/95 border border-cyan-400/20 backdrop-blur
                  text-white
                "
              >
                <h3 className="text-lg font-semibold mb-3">Notifikasi</h3>

                {safeNotifications.length === 0 && (
                  <p className="text-cyan-200/60 text-sm">
                    Tidak ada notifikasi baru.
                  </p>
                )}

                {safeNotifications.map((item: any) => (
                  <div
                    key={item.id}
                    className="p-3 mb-2 rounded-lg bg-cyan-400/10 border border-cyan-300/20"
                  >
                    <p className="text-sm font-semibold text-cyan-300">
                      User Baru: {item.email}
                    </p>
                    <p className="text-xs text-cyan-200/70">
                      Deposit: Rp {Number(item.deposit_amount || 0).toLocaleString()}
                    </p>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* PROFILE */}
        <div className="relative">
          <button
            onClick={() => {
              setProfileOpen(!profileOpen);
              setNotifOpen(false);
            }}
            className="
              w-9 h-9 rounded-full bg-gradient-to-br from-cyan-400 to-teal-600
              flex items-center justify-center text-black font-bold shadow
              hover:opacity-90 transition
            "
          >
            A
          </button>

          <AnimatePresence>
            {profileOpen && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="
                  absolute right-0 mt-2 w-48 rounded-xl shadow-xl p-4
                  bg-neutral-900/95 border border-cyan-400/20 backdrop-blur
                  text-white
                "
              >
                <p className="font-semibold mb-3">Admin</p>

                <button
                  className="w-full text-left text-red-300 hover:text-red-400 py-2"
                  onClick={logout}
                >
                  🚪 Logout
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
