//========================================
// D:\aruna\apps\web\components\Header.tsx
//========================================

"use client";

import {
  Menu,
  ShieldCheck,
  ClipboardCheck,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useDashboardMode } from "@/app/dashboard/DashboardModeContext";
import Image from "next/image";
import UserMenuPublic from "@/components/public/auth/UserMenuPublic";
import CartIconDashboard from "@/components/ui/header-icons/CartIconDashboard";
import ChatIconDashboard from "@/components/ui/header-icons/ChatIconDashboard";
import NotificationIcon from "@/components/ui/header-icons/NotificationIcon";

export default function Header({
  onToggleSidebar,
  user,
  company,
  companyLogo,
  units,
}: {
  onToggleSidebar: () => void;
  user: any;
  company: any;
  companyLogo: string | null;
  units: any[];
}) {
  const router = useRouter();
  const { isAdminMode } = useDashboardMode();

  const handleOpenApproval = () => {
    router.push("/dashboard/approval-center");
  };


  return (
    <>
      <header
        className="
          fixed top-0 left-0 right-0 z-[20000]
          h-12 px-6
          flex items-center justify-between
          text-white
          [--menu-bg:theme(colors.white)]
          dark:[--menu-bg:theme(colors.neutral.900)]
          [--menu-text:theme(colors.gray.800)]
          dark:[--menu-text:theme(colors.neutral.100)]
        "
        style={{
          background:
            "linear-gradient(135deg, #0284c7 0%, #7c3aed 45%, #22d3ee 100%)",
        }}
      >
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

        {/* LEFT */}
        <div className="flex items-center gap-4 relative z-10">
          <button
            onClick={onToggleSidebar}
            className="p-2 rounded-lg hover:bg-white/10 transition"
          >
            <Menu size={26} />
          </button>

          <div className="w-8 h-8 flex items-center justify-center flex-shrink-0">
            <Image
              src="/logo-app.png"
              alt="App Logo"
              width={32}
              height={32}
              priority
              className="object-contain select-none pointer-events-none"
            />
          </div>

          <div className="text-sm md:text-base font-semibold whitespace-nowrap">
            {company?.name || "PT. Aruna Nokenix Global"}
          </div>
        </div>

        {/* RIGHT */}
        <div className="flex items-center gap-2 relative z-10">
          {isAdminMode && (
            <button
              onClick={() => router.push("/admin/dashboard")}
              className="mr-2 flex items-center gap-2 px-3 py-1.5 rounded-full bg-yellow-400/90 hover:bg-yellow-400 text-black text-xs font-semibold shadow"
            >
              <ShieldCheck size={14} />
              <span>Admin Mode</span>
            </button>
          )}

          <NotificationIcon to="/dashboard/notifications" countOverride={5} />
          <ChatIconDashboard />
          <CartIconDashboard />         

          <button
            onClick={handleOpenApproval}
            className="p-2 rounded-lg hover:bg-white/15 relative"
          >
            <ClipboardCheck size={20} />
            <span className="absolute -top-0.5 -right-0.5 h-4 min-w-[16px] px-1 text-[10px] bg-yellow-500 text-black rounded-full flex items-center justify-center">
              !
            </span>
          </button>

          {/* USER MENU UNIFIED */}
          <div className="text-gray-800 dark:text-gray-100">
            <UserMenuPublic />
          </div>
        </div>
      </header>

      <div className="h-0" />
    </>
  );
}
