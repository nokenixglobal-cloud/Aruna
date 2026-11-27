//======================================================
// apps/web/app/dashboard/[contextUuid]/layout.tsx
//======================================================

"use client";

import type { ReactNode } from "react";
import SubHeader from "@/components/subheader/SubHeader";

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  return (
    <div className="w-full min-h-full">
      {/* SUB HEADER UNIT / BIDANG USAHA */}
      <SubHeader sidebarWidth="var(--sidebar-width, 72px)" />

      {/* CONTENT */}
      {children}
    </div>
  );
}
