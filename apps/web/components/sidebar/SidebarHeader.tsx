//======================================================
// apps/web/components/sidebar/SidebarHeader.tsx
//======================================================

"use client";

import { X, ShieldCheck } from "lucide-react";
import { useState } from "react";

import type { SidebarHeaderProps } from "./types";

export default function SidebarHeader({
  isAdminMode,
  company,
  systemBranding,
  onClose,
}: SidebarHeaderProps) {
  const [failedLogoUrl, setFailedLogoUrl] = useState<string | null>(null);

  const API =
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:4000/api";

  const BASE_URL = API.replace("/api", "");

  const displayLogo = isAdminMode
    ? systemBranding?.logo_url?.trim() || null
    : company?.company_logo?.trim()
      ? company.company_logo.startsWith("http")
        ? company.company_logo
        : `${BASE_URL}/uploads/company-logo/${company.company_logo}`
      : null;

  const displayName = isAdminMode
    ? systemBranding?.name?.trim() || "Aruna Business System"
    : company?.company_name ?? "Dashboard";
  const initials = displayName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase() || "?";
  const showLogo = Boolean(displayLogo && failedLogoUrl !== displayLogo);

  return (
    <div
      className="
        relative
        shrink-0
        overflow-hidden
        border-b
        border-[var(--border-soft)]
        px-4
        py-4
      "
    >
      {/* Theme glow */}
      <div
        className="
          pointer-events-none
          absolute
          -right-10
          -top-12
          h-28
          w-28
          rounded-full
          blur-3xl
          opacity-10
        "
        style={{
          background: "var(--primary)",
        }}
      />

      <div className="relative z-10 flex items-center gap-3">
        {/* LOGO */}
        <div
          className="
            flex
            h-10
            w-10
            shrink-0
            items-center
            justify-center
            overflow-hidden
            rounded-xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            shadow-sm
          "
        >
          {showLogo ? (
            <img
              key={displayLogo}
              src={displayLogo!}
              alt={`Logo ${displayName}`}
              draggable={false}
              className="h-full w-full object-contain p-1.5"
              onError={() => setFailedLogoUrl(displayLogo)}
            />
          ) : (
            <span
              aria-label={`Inisial ${displayName}`}
              className="text-sm font-bold tracking-wide text-[var(--primary)]"
            >
              {initials}
            </span>
          )}
        </div>

        {/* TITLE */}
        <div className="min-w-0 flex-1">
          <div
            className="
              truncate
              text-sm
              font-semibold
              text-[var(--fg)]
            "
          >
            {displayName}
          </div>

          <div
            className="
              mt-0.5
              truncate
              text-[10px]
              font-medium
              text-[var(--text-soft)]
            "
          >
            {isAdminMode
              ? "Application Admin"
              : "Company Dashboard"}
          </div>
        </div>

        {/* CLOSE */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup sidebar"
          className="
            group
            flex
            h-9
            w-9
            shrink-0
            items-center
            justify-center
            rounded-xl
            border
            border-transparent
            text-[var(--text-soft)]
            transition-all
            duration-200
            hover:border-[var(--border-soft)]
            hover:bg-[var(--surface-soft)]
            hover:text-[var(--fg)]
            active:scale-95
            focus:outline-none
            focus-visible:ring-2
            focus-visible:ring-[var(--primary)]
            focus-visible:ring-offset-2
            focus-visible:ring-offset-[var(--card)]
          "
        >
          <X
            size={18}
            strokeWidth={2}
            className="
              transition-transform
              duration-200
              group-hover:rotate-90
            "
          />
        </button>
      </div>

      {/* ADMIN MODE */}
      {isAdminMode && (
        <div
          className="
            relative
            z-10
            mt-3
            flex
            items-center
            gap-2
            rounded-xl
            border
            border-[var(--warning)]/30
            bg-[var(--warning)]/10
            px-3
            py-2
            text-[11px]
            font-semibold
            text-[var(--warning)]
          "
        >
          <span
            className="
              flex
              h-6
              w-6
              shrink-0
              items-center
              justify-center
              rounded-lg
              bg-[var(--warning)]/15
            "
          >
            <ShieldCheck size={14} />
          </span>

          <span>Admin Mode (Read Only)</span>
        </div>
      )}

      {/* Theme accent */}
      <div
        className="
          absolute
          bottom-0
          left-1/2
          h-px
          w-20
          -translate-x-1/2
          opacity-60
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
    </div>
  );
}
