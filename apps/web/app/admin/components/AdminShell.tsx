//=============================================
// apps/web/app/admin/components/AdminShell.tsx
//=============================================

"use client";

import React, {
  useCallback,
  useState,
} from "react";

import Sidebar from "./Sidebar";
import TopBar from "./TopBar";

// =====================================================
// TYPES
// =====================================================

interface AdminShellProps {
  children: React.ReactNode;
}

// =====================================================
// CONSTANTS
// =====================================================

const SIDEBAR_WIDTH = 300;
const SIDEBAR_COLLAPSED_WIDTH = 72;

// =====================================================
// COMPONENT
// =====================================================

export default function AdminShell({
  children,
}: AdminShellProps) {

  const [
    sidebarCollapsed,
    setSidebarCollapsed,
  ] = useState(false);

  const [
    mobileSidebarOpen,
    setMobileSidebarOpen,
  ] = useState(false);

  // ===================================================
  // SIDEBAR WIDTH
  // ===================================================

  const sidebarWidth =
    sidebarCollapsed
      ? SIDEBAR_COLLAPSED_WIDTH
      : SIDEBAR_WIDTH;

  // ===================================================
  // TOGGLE SIDEBAR
  // ===================================================

  const handleToggleSidebar =
    useCallback(() => {

      /*
       * Mobile = drawer.
       */
      if (
        typeof window !== "undefined" &&
        window.innerWidth < 768
      ) {

        setMobileSidebarOpen(
          (current) => !current,
        );

        return;
      }

      /*
       * Desktop = collapse / expand.
       */
      setSidebarCollapsed(
        (current) => !current,
      );

    }, []);

  // ===================================================
  // CLOSE MOBILE SIDEBAR
  // ===================================================

  const handleCloseMobileSidebar =
    useCallback(() => {

      setMobileSidebarOpen(false);

    }, []);

  const handleCollapseSidebar =
    useCallback(() => {

      setSidebarCollapsed(true);

    }, []);

  // ===================================================
  // RENDER
  // ===================================================

  return (

    <div
      className="
        relative
        min-h-screen
        overflow-visible
        bg-transparent
        text-[var(--fg)]
        transition-colors
        duration-300
        dark:bg-[#020617]
      "
      style={{
        "--admin-sidebar-width":
          `${sidebarWidth}px`,
      } as React.CSSProperties}
    >

      {/* =================================================
          SIDEBAR
      ================================================= */}

      <Sidebar
        collapsed={
          sidebarCollapsed
        }
        mobileOpen={
          mobileSidebarOpen
        }
        onClose={
          handleCloseMobileSidebar
        }
        onCollapse={
          handleCollapseSidebar
        }
      />

      {/* =================================================
          CONTENT AREA
      ================================================= */}

      <div
        className="
          min-h-screen
          min-w-0
          overflow-visible
          transition-[margin]
          duration-300
          ease-in-out
        "
        style={{
          marginLeft:
            sidebarWidth,
        }}
      >

        {/* =================================================
            TOPBAR
        ================================================= */}

        <TopBar
          onToggleSidebar={
            handleToggleSidebar
          }
        />

        {/* =================================================
            CONTENT
        ================================================= */}

        <main
          className="
            relative
            z-20
            min-h-[calc(100vh-56px)]
            overflow-visible
            px-4
            pb-20
            pt-0
            transition-[margin]
            duration-300
            ease-in-out
            lg:px-6
          "
        >
          {children}
        </main>

      </div>

    </div>
  );
}

