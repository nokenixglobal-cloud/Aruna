//======================================================
// apps/web/components/sidebar-tenant/SidebarTenantFooter.tsx
//======================================================

"use client";

import type { SidebarTenantFooterProps } from "./types";

export default function SidebarTenantFooter({
  version = "2025",
}: SidebarTenantFooterProps) {
  return (
    <footer className="w-full text-center">
      <p className="text-[11px] font-semibold tracking-wide text-[var(--fg)]">
        Aruna Business System
      </p>
      <p className="mt-1 text-[10px] text-[var(--text-soft)]">
        © {version} Aruna
      </p>
    </footer>
  );
}
