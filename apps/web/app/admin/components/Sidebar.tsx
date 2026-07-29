//=====================================================
// D:\aruna\apps\web\app\admin\components\Sidebar.tsx
//=====================================================

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

import {
  LayoutDashboard,
  User,
  Store,
  Building2,
  CheckCircle2,
  Shield,
  ShoppingBag,
  Boxes,
  CalendarDays,
  Settings,
  KeyRound,
} from "lucide-react";

export default function Sidebar({ open, onClose }: any) {
  const pathname = usePathname();

  return (
    <>
      {/* OVERLAY */}
      <AnimatePresence>
        {open && (
          <motion.div
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.55 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-xl z-[50]"
          />
        )}
      </AnimatePresence>

      {/* SIDEBAR */}
      <AnimatePresence>
        {open && (
          <motion.aside
            initial={{ x: -260, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -260, opacity: 0 }}
            transition={{ type: "spring", stiffness: 120, damping: 20 }}
            className="
              fixed top-0 left-0 h-full w-64 z-[60]
              bg-white/10 dark:bg-black/20 backdrop-blur-2xl
              border-r border-teal-500/20 shadow-2xl p-6
              rounded-r-3xl
            "
          >
            <SidebarContent pathname={pathname} onClose={onClose} />
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}

function SidebarContent({ pathname, onClose }: any) {
  const menus = [
    { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },

    // 🔹 USERS
    { label: "Users", href: "/admin/users", icon: User },
    { label: "Tenants Seller", href: "/admin/tenants-seller", icon: Store },
    { label: "Tenants Company", href: "/admin/tenants-company", icon: Building2 },

    // 🔹 ADMIN CONTROL
    { label: "Approvals", href: "/admin/approvals", icon: CheckCircle2 },
    { label: "Administrators", href: "/admin/admins", icon: Shield },

    // 🔹 BISNIS & SYSTEM
    { label: "Marketplace", href: "/admin/marketplace", icon: ShoppingBag },
    { label: "Unit Usaha", href: "/admin/unit-usaha", icon: Boxes },

    // 🆕 EVENT MANAGEMENT
    { label: "Event Management", href: "/admin/events", icon: CalendarDays },

    { label: "Settings", href: "/admin/settings", icon: Settings },

    { label: "System Sucurity", href: "/admin/system-security", icon: KeyRound },
  ];

  return (
    <>
      <h1 className="text-2xl font-bold mb-8 tracking-wide text-teal-300 drop-shadow-[0_0_10px_#14b8a6]">
        ADMIN PANEL
      </h1>

      <nav className="space-y-2">
        {menus.map((m) => {
          const active = pathname.startsWith(m.href);
          const Icon = m.icon;

          return (
            <Link key={m.href} href={m.href} onClick={() => onClose?.()}>
              <motion.div
                whileHover={{ scale: 1.03 }}
                className={`
                  flex items-center gap-4 px-4 py-3 rounded-2xl transition-all
                  ${
                    active
                      ? "bg-teal-500/30 text-teal-300 border border-teal-400/30 shadow-[0_0_15px_#14b8a690]"
                      : "text-gray-200 hover:bg-white/10 dark:hover:bg-black/10"
                  }
                `}
              >
                <Icon className="w-5 h-5" strokeWidth={1.8} />
                <span className="font-semibold">{m.label}</span>
              </motion.div>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
