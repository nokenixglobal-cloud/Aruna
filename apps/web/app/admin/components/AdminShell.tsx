//========================================================
// D:\aruna\apps\web\app\admin\components\AdminShell.tsx
//========================================================

"use client";

import React, { useState } from "react";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";

export default function AdminShell({ children }: any) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground transition-colors relative">

      {/* === TOPBAR === */}
      <header
        className="
          sticky top-0 left-0 right-0
          z-[30]
          bg-background/90 backdrop-blur-sm supports-[backdrop-filter]:backdrop-blur-sm
          border-b border-border/60
        "
      >
        <TopBar onToggleSidebar={() => setSidebarOpen(prev => !prev)} />
      </header>

      {/* === SIDEBAR === */}
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        className="
          z-[20]
          transition-transform duration-300 ease-in-out
        "
      />

      {/* === OVERLAY === */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="
            fixed inset-0
            z-[10]
            bg-black/40
          "
        />
      )}

      {/* === KONTEN === */}
      <main
        className="
          flex-1
          px-6 pb-6 pt-[76px]     /* <<< padding top biar lewat topbar */
          relative z-[0]
          transition-colors
          overflow-x-hidden
        "
      >
        {children}
      </main>
    </div>
  );
}
