//======================================================
// apps/web/components/sidebar/Sidebar.tsx
//======================================================

"use client";

import { useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";

import { useDashboard } from "@/app/dashboard/_core";

import SidebarTenant from "@/components/sidebar-tenant/SidebarTenant";

import SidebarHeader from "./SidebarHeader";
import SidebarMenu from "./SidebarMenu";
import SidebarFooter from "./SidebarFooter";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({
  isOpen,
  onClose,
}: SidebarProps) {
  const router = useRouter();
  const pathname = usePathname();

  const {
    loading,
    isAdminMode,
    user,
    company,
    units,
    activeUnit,
    sidebarMenus,
  } = useDashboard();

  /*
   * =====================================================
   * CONTEXT UUID
   * =====================================================
   */

  const contextUuid =
    pathname.match(
      /^\/dashboard\/([^/]+)/,
    )?.[1] ?? null;

  /*
   * =====================================================
   * TENANT MODE
   * =====================================================
   */

  const isTenantMode =
    !isAdminMode &&
    !!contextUuid &&
    !!(user?.tenant_id || user?.tenant?.id) &&
    contextUuid === String(user?.tenant_id ?? user?.tenant?.id ?? "");

  /*
   * =====================================================
   * NAVIGATE
   * =====================================================
   */

  const navigate = useCallback(
    (href: string) => {
      router.push(href);
    },
    [router],
  );

  /*
   * =====================================================
   * ADMIN MODE
   * =====================================================
   */

  if (isAdminMode === null) {
    return null;
  }

  /*
   * =====================================================
   * TENANT SIDEBAR
   * =====================================================
   */

  if (isTenantMode) {
    return (
      <SidebarTenant
        isOpen={isOpen}
        onClose={onClose}
      />
    );
  }

  /*
   * =====================================================
   * COMPANY / UNIT SIDEBAR
   * =====================================================
   */

  return (
    <aside
      className={`
        fixed
        left-0
        top-0
        z-[300]
        flex
        h-screen
        flex-col
        overflow-hidden

        border-r
        border-[var(--border-soft)]

        bg-[var(--card)]
        text-[var(--fg)]

        shadow-2xl
        shadow-black/20

        transition-[width]
        duration-300
        ease-in-out

        ${
          isOpen
            ? "w-[300px]"
            : "w-[72px]"
        }
      `}
    >
      {/* =================================================
          THEME ACCENT
      ================================================= */}

      <div
        className="
          pointer-events-none
          absolute
          left-0
          right-0
          top-0
          h-px
          opacity-80
        "
        style={{
          background: `
            linear-gradient(
              90deg,
              transparent,
              var(--primary),
              var(--accent),
              transparent
            )
          `,
        }}
      />

      {/* =================================================
          SUBTLE THEME GLOW
      ================================================= */}

      <div
        className="
          pointer-events-none
          absolute
          -right-24
          -top-24
          h-48
          w-48
          rounded-full
          blur-3xl
          opacity-10
        "
        style={{
          background:
            "var(--primary)",
        }}
      />

      {/* =================================================
          HEADER
      ================================================= */}

      <div
        className="
          relative
          z-10
          shrink-0
        "
      >
        <SidebarHeader
          company={company}
          isAdminMode={isAdminMode}
          onClose={onClose}
        />
      </div>

      {/* =================================================
          BODY
      ================================================= */}

      <nav
        className={`
          relative
          z-10
          min-h-0
          flex-1
          overscroll-contain

          ${
            isOpen
              ? `
                overflow-y-auto
                overflow-x-hidden
                p-3

                scrollbar-thin
                scrollbar-thumb-[var(--border-soft)]
                scrollbar-track-transparent
              `
              : `
                overflow-y-auto
                overflow-x-hidden
                px-2
                py-3

                scrollbar-thin
                scrollbar-thumb-[var(--border-soft)]
                scrollbar-track-transparent
              `
          }
        `}
      >
        {/* =================================================
            MENU
        ================================================= */}

        {loading ? (
          <div
            className={`
              flex
              items-center
              justify-center
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              text-sm
              text-[var(--text-soft)]

              ${
                isOpen
                  ? `
                    rounded-2xl
                    px-3
                    py-4
                  `
                  : `
                    mx-auto
                    h-10
                    w-10
                    rounded-xl
                  `
              }
            `}
          >
            <span
              className="
                h-4
                w-4
                shrink-0
                animate-spin
                rounded-full
                border-2
                border-[var(--border-soft)]
                border-t-[var(--primary)]
              "
            />

            {isOpen && (
              <span className="ml-3">
                Memuat menu...
              </span>
            )}
          </div>
        ) : (
          <SidebarMenu
            menus={sidebarMenus}
            units={units}
            activeUnit={activeUnit}
            user={user}
            isOpen={isOpen}
            isAdminMode={isAdminMode}
            onNavigate={navigate}
          />
        )}

        {/* =================================================
            FOOTER
        ================================================= */}

        {isOpen && (
          <>
            <div className="mt-3">
              <SidebarFooter />
            </div>

            <div className="h-6" />
          </>
        )}
      </nav>

      {/* =================================================
          BOTTOM ACCENT
      ================================================= */}

      <div
        className="
          pointer-events-none
          absolute
          bottom-0
          left-0
          right-0
          h-px
          opacity-40
        "
        style={{
          background: `
            linear-gradient(
              90deg,
              transparent,
              var(--primary),
              transparent
            )
          `,
        }}
      />
    </aside>
  );
}
