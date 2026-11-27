//==================================
// apps/web/app/dashboard/layout.tsx
//==================================

"use client";

import {
  useState,
  useCallback,
} from "react";
import { usePathname } from "next/navigation";

import { ThemeProvider } from "../../components/ui/theme/ThemeProvider";
import Sidebar from "../../components/sidebar/Sidebar";
import Header from "../../components/Header";

import { DashboardModeProvider } from "@/app/dashboard/_core/DashboardModeContext";
import DashboardProvider from "@/app/dashboard/_core/DashboardProvider";
import DashboardAccessGuard from "@/app/dashboard/_core/DashboardAccessGuard";
import { SystemFormatProvider } from "@/contexts/SystemFormatContext";

import SubHeader from "@/components/subheader/SubHeader";
import { NotificationSoundProvider } from "@/shared/base-features/pengaturan/notification-settings";

export default function DashboardLayout({
  children,
  modal,
}: {
  children: React.ReactNode;
  modal?: React.ReactNode;
}) {
  const pathname = usePathname();
  const isEmployeeDashboard = pathname.startsWith("/dashboard/employee");
  const isContextDashboard = /^\/dashboard\/[0-9a-f-]{36}(?:\/|$)/i.test(pathname);
  /*
   * =====================================================
   * SIDEBAR STATE
   *
   * true  = expanded
   * false = collapsed / icon rail
   * =====================================================
   */

  const [isOpen, setIsOpen] = useState(false);

  const toggleSidebar = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, []);

  const closeSidebar = useCallback(() => {
    setIsOpen(false);
  }, []);

  /*
   * =====================================================
   * SIDEBAR WIDTH
   * =====================================================
   */

  const sidebarWidth = isOpen
    ? "300px"
    : "72px";

  /*
   * =====================================================
   * RENDER
   * =====================================================
   */

  return (
    <SystemFormatProvider>
      <ThemeProvider>
        <DashboardModeProvider>
          <DashboardProvider>

            <DashboardAccessGuard isEmployeeDashboard={isEmployeeDashboard}>
            <NotificationSoundProvider>
            <div
              className="
                relative
                min-h-screen
                overflow-visible
                bg-transparent
                dark:bg-[#020617]
              "
              style={{
                "--sidebar-width":
                  sidebarWidth,
              } as React.CSSProperties}
            >

              {/* =================================================
                  SIDEBAR
              ================================================= */}

              {!isEmployeeDashboard && (
                <Sidebar
                  isOpen={isOpen}
                  onClose={closeSidebar}
                />
              )}

              {/* =================================================
                  HEADER
              ================================================= */}

              {!isEmployeeDashboard && (
                <Header
                  onToggleSidebar={toggleSidebar}
                  sidebarWidth={sidebarWidth}
                />
              )}

              {/* =================================================
                  SUB HEADER
              ================================================= */}

              {!isEmployeeDashboard && !isContextDashboard && (
                <SubHeader sidebarWidth={sidebarWidth} />
              )}

              {/* =================================================
                  CONTENT
              ================================================= */}

              <main
                className={`
                  relative
                  z-20
                  min-h-screen
                  overflow-visible
                  pb-20
                  px-4
                  transition-[margin]
                  duration-300
                  ease-in-out
                  lg:px-6
                  ${isEmployeeDashboard ? "pt-0" : "pt-[92px]"}
                `}
                style={{
                  marginLeft: isEmployeeDashboard ? "0px" : sidebarWidth,
                }}
              >
                {children}
              </main>

            </div>

            {modal}
            </NotificationSoundProvider>
            </DashboardAccessGuard>

          </DashboardProvider>
        </DashboardModeProvider>
      </ThemeProvider>
    </SystemFormatProvider>
  );
}
