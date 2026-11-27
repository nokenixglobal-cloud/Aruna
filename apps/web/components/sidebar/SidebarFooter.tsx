//======================================================
// apps/web/components/sidebar/SidebarFooter.tsx
//======================================================

"use client";

import type { SidebarFooterProps } from "./types";

export default function SidebarFooter({
  version = "2025",
  compact = false,
  minimal = false,
}: SidebarFooterProps) {
  if (minimal) {
    return (
      <footer className="relative z-10 w-full shrink-0 border-t border-[var(--border-soft)] bg-[var(--card)] px-3 py-3.5 text-center">
        <p className="text-xs font-semibold text-[var(--fg)]">Aruna Business System</p>
        <p className="mt-1 text-[10px] text-[var(--text-soft)]">© {version} Aruna</p>
      </footer>
    );
  }

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] transition-colors duration-300 ${compact ? "mt-4 px-3 py-2.5 text-left" : "mt-6 px-4 py-4 text-center"}`}
    >
      {/* Theme glow */}
      <div
        className={`
          pointer-events-none
          absolute
          -bottom-8
          left-1/2
          ${compact ? "h-16 w-20" : "h-20 w-24"}
          -translate-x-1/2
          rounded-full
          blur-2xl
          opacity-10
        `}
        style={{
          background: "var(--primary)",
        }}
      />

      <div className={`relative z-10 ${compact ? "flex items-center gap-3" : ""}`}>
        <div className={`flex shrink-0 items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--card)] shadow-sm ${compact ? "h-8 w-8" : "mx-auto mb-3 h-9 w-9"}`}>
          <img src="/company/logo-app.png" alt="Aruna Logo" className={compact ? "h-5 w-5 object-contain opacity-90" : "h-6 w-6 object-contain opacity-90"} />
        </div>

        <div className={compact ? "min-w-0" : ""}>
          <div className="text-xs font-semibold text-[var(--fg)]">Aruna Business System</div>
          <div className={`${compact ? "mt-0.5" : "mt-1"} text-[10px] text-[var(--text-soft)]`}>© {version} Aruna</div>
        </div>

        {!compact && <div className="mx-auto mt-3 h-px w-12 opacity-60" style={{ background: "linear-gradient(90deg, transparent, var(--primary), transparent)" }} />}
      </div>
    </div>
  );
}
