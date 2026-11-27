//==============================
// apps/web/app/admin/layout.tsx
//==============================

"use client";

import type { ReactNode } from "react";

import AdminShell from "./components/AdminShell";
import { AdminNotificationsProvider } from "./components/AdminNotificationsProvider";
import AdminGuard from "./adminGuard";
import { ThemeProvider } from "@/components/ui/theme/ThemeProvider";

interface AdminLayoutProps {
  children: ReactNode;
}

export default function AdminLayout({
  children,
}: AdminLayoutProps) {
  return (
    <ThemeProvider>
      <AdminGuard>
        <AdminNotificationsProvider>
          <AdminShell>
            {children}
          </AdminShell>
        </AdminNotificationsProvider>
      </AdminGuard>
    </ThemeProvider>
  );
}
