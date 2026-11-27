//======================================================
// apps/web/components/sidebar-tenant/SidebarTenant.tsx
//======================================================

"use client";

import { Building2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

import { useDashboard } from "@/app/dashboard/_core";

import SidebarTenantHeader from "./SidebarTenantHeader";
import SidebarTenantMenu from "./SidebarTenantMenu";
import SidebarTenantFooter from "./SidebarTenantFooter";

interface SidebarTenantProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SidebarTenant({
  isOpen,
  onClose,
}: SidebarTenantProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [marketplaceActionCount, setMarketplaceActionCount] = useState(0);

  const {
    loading,
    tenant,
    tenantMenus,
    company,
    user,
  } = useDashboard();
  const canOpenCompanyDashboard = Boolean(company?.company_uuid || user?.company_id);
  const contextUuid = pathname?.split("/")[2] ?? "";

  useEffect(() => {
    if (!contextUuid) return;
    let stopped = false;
    const loadCount = async () => {
      try {
        const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
        const isTenant = String(tenant?.id ?? "") === contextUuid;
        const params = new URLSearchParams(isTenant ? { tenant_id: contextUuid } : { unit_uuid: contextUuid });
        const token = localStorage.getItem("user_token") || localStorage.getItem("access_token");
        const response = await fetch(`${apiBase}/inventory/orders/marketplace/shipping-action-count?${params}`, {
          credentials: "include", cache: "no-store", headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        const payload = await response.json().catch(() => null);
        if (!stopped && response.ok) setMarketplaceActionCount(Math.max(0, Number(payload?.count) || 0));
      } catch {
        if (!stopped) setMarketplaceActionCount(0);
      }
    };
    void loadCount();
    const interval = window.setInterval(() => void loadCount(), 30000);
    const refresh = () => void loadCount();
    window.addEventListener("aruna:marketplace-orders-updated", refresh);
    return () => { stopped = true; window.clearInterval(interval); window.removeEventListener("aruna:marketplace-orders-updated", refresh); };
  }, [contextUuid, tenant?.id]);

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
   * RENDER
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
        h-dvh
        max-h-dvh
        flex-col

        overflow-hidden

        border-r
        border-[var(--border-soft)]

        bg-[var(--card)]
        text-[var(--fg)]

        shadow-[8px_0_30px_rgba(0,0,0,0.06)]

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
          TOP ACCENT
      ================================================= */}

      <div
        className="
          pointer-events-none
          absolute
          left-0
          right-0
          top-0
          z-20
          h-[2px]
        "
        style={{
          background: `
            linear-gradient(
              90deg,
              var(--primary),
              var(--accent),
              var(--primary)
            )
          `,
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
        <SidebarTenantHeader
          tenant={tenant}
          onClose={onClose}
        />
      </div>

      {/* =================================================
          MENU AREA
      ================================================= */}

      <nav
        aria-label="Menu Tenant"
        className={`
          relative
          z-10

          min-h-0
          flex-1

          overflow-y-auto
          overflow-x-hidden

          ${
            isOpen
              ? `
                px-3
                py-4

                scrollbar-thin
                scrollbar-thumb-[var(--border-soft)]
                scrollbar-track-transparent
              `
              : `
                px-2
                py-4

                scrollbar-thin
                scrollbar-thumb-[var(--border-soft)]
                scrollbar-track-transparent
              `
          }
        `}
      >
        {canOpenCompanyDashboard && (
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            title={!isOpen ? "Dashboard Perusahaan" : undefined}
            className={`mb-4 flex min-h-10 w-full items-center rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] text-left text-[var(--fg)] transition-colors hover:border-[var(--primary)]/25 hover:bg-[var(--brand-primary-soft)] hover:text-[var(--primary)] ${isOpen ? "gap-3 px-3" : "justify-center px-2"}`}
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-soft)] bg-[var(--card)] text-[var(--primary)]">
              <Building2 size={17} />
            </span>
            {isOpen && <span className="truncate text-sm font-medium">Dashboard Perusahaan</span>}
          </button>
        )}

        {/* =================================================
            LOADING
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

              text-[var(--text-soft)]

              ${
                isOpen
                  ? `
                    min-h-[52px]
                    rounded-xl
                  `
                  : `
                    mx-auto
                    h-11
                    w-11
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
              <span
                className="
                  ml-3
                  text-xs
                  font-medium
                "
              >
                Memuat menu...
              </span>
            )}
          </div>
        ) : (
          <SidebarTenantMenu
            menus={tenantMenus}
            actionCount={marketplaceActionCount}
            isOpen={isOpen}
            onNavigate={navigate}
          />
        )}

      </nav>

      {/* =================================================
          STICKY FOOTER
      ================================================= */}

      {isOpen && (
        <div className="relative z-10 shrink-0 border-t border-[var(--border-soft)] bg-[var(--card)] px-4 py-3">
          <SidebarTenantFooter />
        </div>
      )}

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
          z-20
          h-px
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
