//=======================================
// D:\aruna\apps\web\app\admin\layout.tsx
//=======================================

"use client";

import AdminShell from "./components/AdminShell";
import AdminGuard from "./adminGuard";
import { ThemeProvider } from "@/components/ui/theme/ThemeProvider";

export default function AdminLayout({ children }: any) {
  return (
    <ThemeProvider>
      {/* layer global */}
      <div className="min-h-screen bg-background text-foreground transition-colors">
        <AdminGuard>
          <AdminShell>{children}</AdminShell>
        </AdminGuard>
      </div>
    </ThemeProvider>
  );
}
