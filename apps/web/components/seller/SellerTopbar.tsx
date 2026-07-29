//=====================================================
// D:\aruna\apps\web\components\seller\SellerTopbar.tsx
//=====================================================

"use client";

import {
  Menu,
  ArrowLeft,
  MessageCircle,
  ShoppingCart,
  Bell,
  Store,
  User,
} from "lucide-react";
import Image from "next/image";
import { motion } from "framer-motion";

export default function SellerTopbar({
  onOpen,
}: {
  onOpen: () => void;
}) {
  return (
    <header
      className="
        fixed top-0 left-0 right-0 z-[9998]
        h-12 px-4 md:px-6
        flex items-center justify-between
        text-white
      "
      style={{
        background:
          "linear-gradient(135deg, #0284c7 0%, #7c3aed 45%, #22d3ee 100%)",
      }}
    >
      {/* CAHAYA BERJALAN */}
      <motion.div
        initial={{ x: "-120%" }}
        animate={{ x: "120%" }}
        transition={{ repeat: Infinity, duration: 6, ease: "linear" }}
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(110deg, transparent 0%, rgba(45,212,191,0.25) 45%, rgba(45,212,191,0.6) 50%, rgba(45,212,191,0.25) 55%, transparent 100%)",
          filter: "blur(14px)",
        }}
      />

      {/* ================= LEFT ================= */}
      <div className="flex items-center gap-4 relative z-10">
        {/* SIDEBAR */}
        <button
          onClick={onOpen}
          className="p-2 rounded-lg hover:bg-white/10 transition"
        >
          <Menu size={22} />
        </button>

        {/* BACK */}
        <button
          onClick={() => (window.location.href = "/")}
          className="p-2 rounded-lg hover:bg-white/10 transition"
          title="Kembali ke Marketplace"
        >
          <ArrowLeft size={20} />
        </button>

        {/* LOGO + TITLE */}
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 flex items-center justify-center">
            <Image
              src="/logo-app.png"
              alt="App Logo"
              width={28}
              height={28}
              className="object-contain select-none pointer-events-none"
            />
          </div>

          <div className="leading-tight hidden sm:block">
            <div className="text-sm font-semibold">Dashboard Toko</div>
            <div className="text-xs text-white/70">
              Seller / Tenant Panel
            </div>
          </div>
        </div>
      </div>

      {/* ================= RIGHT ================= */}
      <div className="flex items-center gap-2 relative z-10">
        <button className="p-2 rounded-lg hover:bg-white/10 transition">
          <MessageCircle size={20} />
        </button>

        <button className="p-2 rounded-lg hover:bg-white/10 transition">
          <ShoppingCart size={20} />
        </button>

        <button className="p-2 rounded-lg hover:bg-white/15 relative transition">
          <Bell size={20} />
          <span className="absolute -top-0.5 -right-0.5 h-4 min-w-[16px] px-1 text-[10px] bg-red-500 text-white rounded-full flex items-center justify-center">
            !
          </span>
        </button>

        {/* USER */}
        <div className="ml-2 w-9 h-9 rounded-full flex items-center justify-center font-bold shadow-lg bg-gradient-to-br from-cyan-400 via-emerald-500 to-teal-600 ring-2 ring-white/40">
          <User size={16} />
        </div>
      </div>
    </header>
  );
}
