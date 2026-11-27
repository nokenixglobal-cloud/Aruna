//===============================
// apps/web/components/Header.tsx
//===============================

"use client";

import {Menu, ShieldCheck} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useDashboardMode } from "@/app/dashboard/_core/DashboardModeContext";
import { useEffect, useState } from "react";

import UserMenuPublic from "@/components/auth/UserMenuPublic";
import CartIconDashboard from "@/components/ui/header-icons/CartIconDashboard";
import ChatIconDashboard from "@/components/ui/header-icons/ChatIconDashboard";
import NotificationIcon from "@/components/ui/header-icons/NotificationIcon";
import { useDashboard } from "@/app/dashboard/_core";
import { getSystemIdentity } from "@/app/admin/master/identitas-system/services/system-identity.service";
import type { SystemCompany } from "@/app/admin/master/identitas-system/types/system-identity.types";

interface HeaderProps {
  onToggleSidebar: () => void;
  sidebarWidth?: string;
}

export default function Header({
  onToggleSidebar,
  sidebarWidth = "64px",
}: HeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAdminMode } = useDashboardMode();
  const [systemIdentity, setSystemIdentity] = useState<SystemCompany | null>(null);

  const {
    activeUnit,
    tenant,
  } = useDashboard();

  useEffect(() => {
    let active = true;

    getSystemIdentity()
      .then((identity) => {
        if (active) setSystemIdentity(identity);
      })
      .catch((error) => {
        console.error("Gagal memuat identitas system untuk header:", error);
      });

    return () => {
      active = false;
    };
  }, []);

  const routeContextCandidate = pathname.match(
    /^\/dashboard\/([^/]+)/,
  )?.[1];
  const routeContextId =
    routeContextCandidate &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(routeContextCandidate)
      ? routeContextCandidate
      : undefined;
  const dashboardContextId =
    activeUnit?.id ?? tenant?.id ?? routeContextId;
  const dashboardRoute = dashboardContextId
    ? `/dashboard/${dashboardContextId}`
    : "/dashboard";

  const handleOpenApproval = () => {
    router.push(
      "/dashboard/approval-center",
    );
  };

  return (
    <>
      <header
        className="
          fixed
          right-0
          top-0
          z-[200]
          flex
          h-12
          items-center
          justify-between
          overflow-visible
          border-b
          border-[var(--border-soft)]
          bg-[var(--card)]
          px-4
          text-[var(--fg)]
          shadow-sm
          backdrop-blur-2xl
          transition-[left]
          duration-300
          ease-in-out
          sm:px-6
        "
        style={{
          left: sidebarWidth,
        }}
      >
        {/* =================================================
            THEME BACKGROUND
        ================================================= */}

        <div
          className="
            pointer-events-none
            absolute
            inset-0
            opacity-90
          "
          style={{
            background: `
              linear-gradient(
                135deg,
                var(--primary),
                var(--secondary)
              )
            `,
          }}
        />

        {/* =================================================
            SOFT OVERLAY
        ================================================= */}

        <div
          className="
            pointer-events-none
            absolute
            inset-0
            bg-black/5
            dark:bg-black/20
          "
        />

        {/* =================================================
            ANIMATED THEME GLOW
        ================================================= */}

        <motion.div
          initial={{
            x: "-120%",
          }}
          animate={{
            x: "120%",
          }}
          transition={{
            repeat: Infinity,
            duration: 7,
            ease: "linear",
          }}
          className="
            pointer-events-none
            absolute
            inset-y-0
            w-1/3
            opacity-50
          "
          style={{
            background: `
              linear-gradient(
                110deg,
                transparent 0%,
                var(--accent) 45%,
                var(--primary) 50%,
                var(--accent) 55%,
                transparent 100%
              )
            `,
            filter: "blur(18px)",
          }}
        />

        {/* =================================================
            LEFT
        ================================================= */}

        <div
          className="
            relative
            z-10
            flex
            min-w-0
            items-center
            gap-2
            sm:gap-4
          "
        >
          {/* MENU */}

          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="Buka atau tutup sidebar"
            title="Menu"
            className="
              group
              flex
              h-9
              w-9
              shrink-0
              items-center
              justify-center
              rounded-xl
              text-[var(--primary-foreground)]
              transition-all
              duration-200
              hover:bg-white/15
              hover:shadow-sm
              active:scale-95
              focus:outline-none
              focus-visible:ring-2
              focus-visible:ring-white/70
            "
          >
            <Menu
              size={22}
              strokeWidth={2}
              className="
                transition-transform
                duration-200
                group-hover:scale-105
              "
            />
          </button>

          {/* LOGO */}

          <div
            className="
              flex
              h-8
              w-8
              shrink-0
              items-center
              justify-center
              overflow-hidden
            "
          >
            {systemIdentity?.logo_url ? (
              <img
                src={systemIdentity.logo_url}
                alt={systemIdentity.name || "Logo perusahaan"}
                className="h-full w-full select-none object-contain p-1 pointer-events-none"
              />
            ) : null}
          </div>

          {/* BRAND */}

          <div
            className="
              flex
              min-w-0
              flex-col
              justify-center
            "
          >
            <span
              className="
                max-w-[180px]
                truncate
                text-xs
                font-bold
                text-[var(--primary-foreground)]
                sm:max-w-[280px]
                sm:text-sm
                md:text-base
              "
            >
              {systemIdentity?.name || "Dashboard"}
            </span>

            {!isAdminMode &&
              activeUnit && (
                <span
                  className="
                    max-w-[180px]
                    truncate
                    text-[9px]
                    font-medium
                    text-[var(--primary-foreground)]/70
                    sm:text-[10px]
                  "
                >
                  {activeUnit.nama_unit}
                </span>
              )}
          </div>
        </div>

        {/* =================================================
            RIGHT
        ================================================= */}

        <div
          className="
            relative
            z-10
            flex
            shrink-0
            items-center
            gap-1
            sm:gap-2
          "
        >
          {/* ADMIN MODE */}

          {isAdminMode && (
            <button
              type="button"
              onClick={() =>
                router.push(
                  "/admin/dashboard",
                )
              }
              className="
                mr-1
                flex
                items-center
                gap-1.5
                rounded-xl
                border
                border-[var(--warning)]/40
                bg-[var(--warning)]/15
                px-2.5
                py-1.5
                text-[10px]
                font-bold
                text-[var(--primary-foreground)]
                shadow-sm
                transition-all
                hover:bg-[var(--warning)]/25
                active:scale-95
                sm:mr-2
                sm:px-3
              "
            >
              <ShieldCheck
                size={14}
                className="text-[var(--warning)]"
              />

              <span className="hidden sm:inline">
                Admin Mode
              </span>
            </button>
          )}

          {/* NOTIFICATION */}

          <NotificationIcon to={`${dashboardRoute}/notifications`} />

          {/* CHAT */}

          <ChatIconDashboard href={`${dashboardRoute}/chat`} />

          {/* CART */}

          <CartIconDashboard href={`${dashboardRoute}/cart`} />


          {/* USER MENU */}

          <div
            className="
              ml-1
              text-[var(--primary-foreground)]
            "
          >
            <UserMenuPublic />
          </div>
        </div>

        {/* =================================================
            BOTTOM ACCENT
        ================================================= */}

        <div
          className="
            pointer-events-none
            absolute
            bottom-0
            left-1/2
            h-px
            w-32
            -translate-x-1/2
            opacity-80
          "
          style={{
            background: `
              linear-gradient(
                90deg,
                transparent,
                var(--accent),
                var(--primary-foreground),
                transparent
              )
            `,
          }}
        />
      </header>

      <div className="h-0" />
    </>
  );
}
