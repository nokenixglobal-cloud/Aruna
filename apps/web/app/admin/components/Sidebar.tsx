//=============================================
// apps/web/app/admin/components/Sidebar.tsx
//=============================================

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  motion,
  AnimatePresence,
} from "framer-motion";

import {
  LayoutDashboard,
} from "lucide-react";
import SidebarHeader from "@/components/sidebar/SidebarHeader";
import SidebarFooter from "@/components/sidebar/SidebarFooter";
import IconAction from "@/components/ui/buttons/IconAction";
import { getIcon } from "@/constants/icons";
import { useAdminNotifications } from "./AdminNotificationsProvider";

// =====================================================
// TYPES
// =====================================================

interface SidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onClose: () => void;
  onCollapse: () => void;
}
// =====================================================
// MENU
// =====================================================

interface AdminMenuItem {
  id: string;
  parent_id?: string | null;
  label: string;
  route?: string | null;
  icon?: string | null;
  children?: AdminMenuItem[];
}

interface SystemBranding {
  name?: string | null;
  logo_url?: string | null;
}

function hasActiveRoute(menu: AdminMenuItem, pathname: string): boolean {
  const route = menu.route?.trim();
  if (route && (pathname === route || pathname.startsWith(`${route}/`))) return true;
  return (menu.children ?? []).some((child) => hasActiveRoute(child, pathname));
}

function collectActiveMenuPath(
  menus: AdminMenuItem[],
  pathname: string,
): string[] {
  const activeMenu = menus.find((menu) => hasActiveRoute(menu, pathname));
  if (!activeMenu?.children?.length) return [];
  return [activeMenu.id, ...collectActiveMenuPath(activeMenu.children, pathname)];
}


// =====================================================
// COMPONENT
// =====================================================

export default function Sidebar({
  collapsed,
  mobileOpen,
  onClose,
  onCollapse,
}: SidebarProps) {
  const pathname = usePathname();
  const [systemMenus, setSystemMenus] = useState<AdminMenuItem[]>([]);
  const [systemBranding, setSystemBranding] = useState<SystemBranding | null>(null);

  useEffect(() => {
    let active = true;
    const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
    Promise.all([
      fetch(`${api}/menus/system-sidebar`, { credentials: "include", cache: "no-store" }),
      fetch(`${api}/system/company`, { credentials: "include", cache: "no-store" }),
    ])
      .then(async ([menuResponse, brandingResponse]) => {
        const [menuBody, brandingBody] = await Promise.all([
          menuResponse.ok ? menuResponse.json() : Promise.resolve([]),
          brandingResponse.ok ? brandingResponse.json() : Promise.resolve(null),
        ]);
        if (!active) return;

        setSystemMenus(Array.isArray(menuBody) ? menuBody : []);
        const branding = brandingBody?.data ?? brandingBody;
        setSystemBranding(branding && typeof branding === "object" ? branding : null);
      })
      .catch(() => {
        if (!active) return;
        setSystemMenus([]);
        setSystemBranding(null);
      });
    return () => { active = false; };
  }, []);

  const brandingLogoUrl = useMemo(() => {
    const logo = String(systemBranding?.logo_url ?? "").trim();
    if (!logo) return "/company/logo-app.png";
    if (/^https?:\/\//i.test(logo)) return logo;
    const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
    const origin = api.replace(/\/api\/?$/, "");
    return `${origin}${logo.startsWith("/") ? "" : "/"}${logo}`;
  }, [systemBranding?.logo_url]);

  const brandingName = systemBranding?.name?.trim() || "Aruna Business System";

  return (
    <>
      {/* =================================================
          MOBILE OVERLAY
      ================================================= */}

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{
              opacity: 0,
            }}
            animate={{
              opacity: 1,
            }}
            exit={{
              opacity: 0,
            }}
            transition={{
              duration: 0.2,
            }}
            onClick={onClose}
            className="
              fixed
              inset-0
              z-[50]
              bg-black/50
              backdrop-blur-sm
              md:hidden
            "
          />
        )}
      </AnimatePresence>

      {/* =================================================
          DESKTOP SIDEBAR
      ================================================= */}

      <aside
        className="
          fixed
          left-0
          top-0
          z-[60]
          hidden
          h-screen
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
          md:block
        "
        style={{
          width: collapsed
            ? "72px"
            : "300px",
        }}
      >
        <SidebarContent
          pathname={pathname}
          collapsed={collapsed}
          onClose={onClose}
          onHeaderClose={onCollapse}
          menus={systemMenus}
          systemBranding={{ name: brandingName, logo_url: brandingLogoUrl }}
        />
      </aside>

      {/* =================================================
          MOBILE SIDEBAR
      ================================================= */}

      <AnimatePresence>
        {mobileOpen && (
          <motion.aside
            initial={{
              x: -280,
            }}
            animate={{
              x: 0,
            }}
            exit={{
              x: -280,
            }}
            transition={{
              type: "spring",
              stiffness: 280,
              damping: 30,
            }}
            className="
              fixed
              left-0
              top-0
              z-[60]
              h-screen
              w-64
              overflow-hidden
              border-r
              border-[var(--border-soft)]
              bg-[var(--card)]
              text-[var(--fg)]
              shadow-2xl
              shadow-black/20
              md:hidden
            "
          >
            <SidebarContent
              pathname={pathname}
              collapsed={false}
              onClose={onClose}
              onHeaderClose={onClose}
              menus={systemMenus}
              systemBranding={{ name: brandingName, logo_url: brandingLogoUrl }}
            />
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}

// =====================================================
// SIDEBAR CONTENT
// =====================================================

interface SidebarContentProps {
  pathname: string;
  collapsed: boolean;
  onClose: () => void;
  onHeaderClose: () => void;
  menus: AdminMenuItem[];
  systemBranding: SystemBranding;
}

function SidebarContent({
  pathname,
  collapsed,
  onClose,
  onHeaderClose,
  menus,
  systemBranding,
}: SidebarContentProps) {
  const { counts } = useAdminNotifications();
  const visibleGroups = menus.map((menu) => ({
    key: menu.id,
    label: menu.route ? null : menu.label,
    menus: menu.route ? [menu] : (menu.children ?? []),
  }));
  const activeGroupKey = visibleGroups.find((group) =>
    group.menus.some((menu) => hasActiveRoute(menu, pathname)),
  )?.key;
  const activeMenuPath = useMemo(() => {
    if (activeGroupKey) {
      const activeGroup = visibleGroups.find((group) => group.key === activeGroupKey);
      if (activeGroup) return collectActiveMenuPath(activeGroup.menus, pathname);
    }
    return [];
  }, [activeGroupKey, pathname, menus]);
  const [expandedGroupKey, setExpandedGroupKey] = useState<string | null>(activeGroupKey ?? null);
  const [expandedMenuKeys, setExpandedMenuKeys] = useState<string[]>(activeMenuPath);

  useEffect(() => {
    if (activeGroupKey) {
      setExpandedGroupKey(activeGroupKey);
    }
    setExpandedMenuKeys(activeMenuPath);
  }, [activeGroupKey, activeMenuPath]);

  const renderMenu = (menu: AdminMenuItem, depth = 0, parentMenuPath: string[] = []): ReactNode => {
    const Icon = getIcon(menu.icon) ?? LayoutDashboard;
    const href = menu.route?.trim() || undefined;
    const normalizedHref = href?.replace(/\/+$/, "");
    const notificationCategory = {
      "/admin/approvals": "approval",
      "/admin/unit-usaha": "unit_usaha",
      "/admin/tenants-seller": "tenant_seller",
      "/admin/tenants-company": "tenant_company",
      "/admin/company-addons": "company_addon",
      "/admin/keuangan/langganan-tagihan": "billing_due",
      "/admin/keuangan/penerimaan": "payment_received",
    }[normalizedHref ?? ""] as keyof typeof counts | undefined;
    const menuNotificationCount = notificationCategory ? counts[notificationCategory] : 0;
    const active = href ? pathname === href || pathname.startsWith(`${href}/`) : false;
    const hasChildren = Boolean(menu.children?.length);
    const expanded = expandedMenuKeys.includes(menu.id);
    const toggleMenu = () => setExpandedMenuKeys((current) => (
      current.includes(menu.id) ? parentMenuPath : [...parentMenuPath, menu.id]
    ));
    const childrenId = `admin-sidebar-children-${menu.id}`;
    const item = (
      <motion.div
        whileHover={{ x: collapsed || !href ? 0 : 2 }}
        whileTap={href ? { scale: 0.985 } : undefined}
        className={`group relative flex min-h-9 w-full items-center overflow-hidden rounded-xl border text-left transition-all duration-200 ease-out ${collapsed ? "justify-center px-2" : "gap-2.5 px-2.5"} ${active ? "border-[var(--primary)]/25 bg-[var(--brand-primary-soft)]/45 text-[var(--primary)] shadow-sm" : href ? "border-transparent text-[var(--fg)] hover:border-[var(--border-soft)] hover:bg-[var(--surface-soft)]" : "border-transparent text-[var(--text-soft)]"}`}
        style={{ paddingLeft: collapsed ? undefined : `${12 + depth * 14}px` }}
      >
        {href && <span className={`pointer-events-none absolute left-0 top-1/2 h-0 w-0.5 -translate-y-1/2 rounded-full bg-[var(--primary)] opacity-0 transition-all duration-200 group-hover:h-5 group-hover:opacity-100 ${active ? "!h-5 !opacity-100" : ""}`} />}
        <span className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border shadow-sm transition-all duration-200 ${collapsed ? "h-9 w-9" : ""} ${active ? "border-[var(--primary)]/25 bg-[var(--card)] text-[var(--primary)]" : "border-[var(--border-soft)] bg-[var(--surface-soft)] text-[var(--primary)] group-hover:border-[var(--primary)]/25 group-hover:bg-[var(--brand-primary-soft)]"}`}>
          <Icon size={20} strokeWidth={2} className="transition-transform duration-200 ease-out group-hover:scale-105" />
          {collapsed && menuNotificationCount > 0 && (
            <span className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full border border-[var(--card)] bg-red-500 px-0.5 text-[8px] font-bold leading-none text-white shadow-sm">
              {menuNotificationCount > 99 ? "99+" : menuNotificationCount}
            </span>
          )}
        </span>
        {!collapsed && <span className={`min-w-0 flex-1 truncate text-[14px] leading-5 ${href ? "font-medium text-[var(--fg)] group-hover:text-[var(--primary)]" : "font-semibold text-[var(--text-soft)]"}`}>{menu.label}</span>}
        {!collapsed && menuNotificationCount > 0 && (
          <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold leading-none text-white shadow-sm">
            {menuNotificationCount > 99 ? "99+" : menuNotificationCount}
          </span>
        )}
        {!collapsed && href && menuNotificationCount === 0 && <span className={`h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)] opacity-0 transition-all duration-200 group-hover:opacity-100 ${active ? "!opacity-100" : ""}`} />}
        {!href && hasChildren && <IconAction variant={expanded ? "chevron-down" : "chevron-right"} size="sm" interactive={false} className={collapsed ? "absolute right-0 h-5 w-5" : "ml-auto h-6 w-6"} />}
      </motion.div>
    );

    return (
      <div key={menu.id} className="space-y-0.5">
        <div className="flex items-center gap-1">
          {href ? (
            <Link href={href} onClick={onClose} title={collapsed ? menu.label : undefined} aria-label={collapsed ? menu.label : undefined} aria-current={active ? "page" : undefined} className="block min-w-0 flex-1">
              {item}
            </Link>
          ) : hasChildren ? (
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls={childrenId}
              title={menu.label}
              onClick={toggleMenu}
              className="min-w-0 flex-1 rounded-xl text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
            >
              {item}
            </button>
          ) : <div title={collapsed ? menu.label : undefined} className="min-w-0 flex-1">{item}</div>}
          {hasChildren && href && (
            <button
              type="button"
              aria-label={`${expanded ? "Tutup" : "Buka"} ${menu.label}`}
              aria-expanded={expanded}
              aria-controls={childrenId}
              onClick={toggleMenu}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--text-soft)] transition-colors hover:bg-[var(--brand-primary-soft)] hover:text-[var(--primary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
            >
              <IconAction variant={expanded ? "chevron-down" : "chevron-right"} size="sm" interactive={false} className="h-6 w-6" />
            </button>
          )}
        </div>
        <AnimatePresence initial={false}>
          {hasChildren && expanded && (
            <motion.div
              id={childrenId}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.18, ease: "easeInOut" }}
              className={!collapsed ? "ml-5 space-y-0.5 overflow-hidden border-l border-[var(--border-soft)] pl-1" : "space-y-0.5 overflow-hidden"}
            >
              {menu.children!.map((child) => renderMenu(child, depth + 1, [...parentMenuPath, menu.id]))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <div className="relative flex h-full flex-col bg-[var(--card)]">
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-px opacity-80" style={{ background: "linear-gradient(90deg, transparent, var(--primary), var(--accent), transparent)" }} />
      <div className="pointer-events-none absolute -right-24 -top-24 h-48 w-48 rounded-full blur-3xl opacity-10" style={{ background: "var(--primary)" }} />
      {/* =================================================
          HEADER
      ================================================= */}

      <div className="relative z-10 shrink-0">
        {collapsed ? (
          <div className="flex h-16 items-center justify-center border-b border-[var(--border-soft)]">
            <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] shadow-sm">
              <img
                src={systemBranding.logo_url || "/company/logo-app.png"}
                alt={`Logo ${systemBranding.name || "System"}`}
                className="h-full w-full object-contain p-1.5"
                onError={(event) => { event.currentTarget.src = "/company/logo-app.png"; }}
              />
            </div>
          </div>
        ) : (
          <SidebarHeader
            isAdminMode
            company={null}
            systemBranding={systemBranding}
            onClose={onHeaderClose}
          />
        )}
      </div>

      {/* =================================================
          NAVIGATION
      ================================================= */}

      <nav
        aria-label="Menu admin"
        className={`
          flex-1
          overflow-y-auto
          overflow-x-hidden
          relative
          z-10
          min-h-0
          overscroll-contain
          ${collapsed ? "px-2 py-3" : "p-3"}
          scrollbar-thin
          scrollbar-thumb-[var(--border-soft)]
          scrollbar-track-transparent
        `}
      >
        <div className={collapsed ? "space-y-2.5" : "space-y-3"}>
          {visibleGroups.map((group, groupIndex) => {
            const expanded = expandedGroupKey === group.key;
            const groupActive = group.key === activeGroupKey;
            const contentId = `admin-sidebar-${group.key}`;

            if (group.label === null) {
              return <div key={group.key} className={collapsed ? "space-y-1.5" : "space-y-0.5"}>{group.menus.map((menu) => renderMenu(menu))}</div>;
            }

            return (
              <section key={group.key} aria-label={group.label}>
                {collapsed ? (
                  groupIndex > 0 && <div className="mx-auto mb-3 h-px w-8 bg-[var(--border-soft)]" aria-hidden="true" />
                ) : (
                  <button
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={contentId}
                    onClick={() => {
                      setExpandedGroupKey((current) => current === group.key ? null : group.key);
                      setExpandedMenuKeys([]);
                    }}
                    className="group mb-1.5 flex w-full items-center gap-1.5 px-2 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                  >
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: groupActive ? "var(--accent)" : "var(--primary)", boxShadow: `0 0 7px ${groupActive ? "var(--accent)" : "var(--primary)"}` }} />
                    <span className="min-w-0 truncate text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--text-soft)]">{group.label}</span>
                    <span className="h-px min-w-0 flex-1 bg-[var(--border-soft)]" />
                    <IconAction variant={expanded ? "chevron-down" : "chevron-right"} size="sm" interactive={false} className="h-6 w-6" />
                  </button>
                )}

                <AnimatePresence initial={false}>
                  {(collapsed || expanded) && (
                    <motion.div
                      id={contentId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2, ease: "easeInOut" }}
                      className={collapsed ? "space-y-1.5 overflow-hidden" : "space-y-0.5 overflow-hidden"}
                    >
                      {group.menus.map((menu) => renderMenu(menu))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </section>
            );
          })}
        </div>

      </nav>

      {!collapsed && <SidebarFooter minimal />}

      {/* =================================================
          BOTTOM ACCENT
      ================================================= */}

      <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-20 h-px opacity-40" style={{ background: "linear-gradient(90deg, transparent, var(--primary), transparent)" }} />
    </div>
  );
}
