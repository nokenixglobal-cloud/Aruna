//======================================================
// D:\aruna\apps\web\components\seller\SellerSidebar.tsx
//======================================================

"use client";

import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Settings,
  Store,
} from "lucide-react";

export default function SellerSidebar({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const { tenantId } = useParams<{ tenantId: string }>();

  const menus = [
    {
      label: "Dashboard",
      href: `/seller/${tenantId}`,
      icon: LayoutDashboard,
    },
    {
      label: "Pesanan",
      href: `/seller/${tenantId}/orders`,
      icon: ShoppingCart,
    },
    {
      label: "Inventory",
      href: `/dashboard/inventory`,
      icon: ShoppingCart,
    },
    {
      label: "Assembled Products",
      href: `/seller/${tenantId}/assembled-products`,
      icon: Package,
    },

    {
      label: "Produk",
      href: `/seller/${tenantId}/products`,
      icon: Package,
    },
    {
      label: "Pengaturan",
      href: `/seller/${tenantId}/settings`,
      icon: Settings,
    },
  ];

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
              border-r border-emerald-500/20 shadow-2xl p-6
              rounded-r-3xl
            "
          >
            {/* HEADER */}
            <div className="flex items-center gap-2 mb-8">
              <Store className="w-5 h-5 text-emerald-400" />
              <h1 className="text-xl font-bold tracking-wide text-emerald-300">
                Seller Panel
              </h1>
            </div>

            {/* MENU */}
            <nav className="space-y-2">
              {menus.map((m) => {
              const active =
                m.href === `/seller/${tenantId}`
                   ? pathname === m.href
                   : pathname.startsWith(m.href);
                const Icon = m.icon;

                return (
                  <Link key={m.href} href={m.href} onClick={onClose}>
                    <motion.div
                      whileHover={{ scale: 1.03 }}
                      className={`
                        flex items-center gap-4 px-4 py-3 rounded-2xl transition-all
                        ${
                          active
                            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 shadow-[0_0_12px_#34d39970]"
                            : "text-white/80 hover:bg-white/10"
                        }
                      `}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="font-medium">{m.label}</span>
                    </motion.div>
                  </Link>
                );
              })}
            </nav>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
