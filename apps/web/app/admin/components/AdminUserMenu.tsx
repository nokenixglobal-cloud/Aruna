//=========================================================
// apps/web/app/admin/components/AdminUserMenu.tsx
//=========================================================

"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  ChevronDown,
  LogOut,
  Palette,
  ShieldCheck,
  User,
} from "lucide-react";

import { useRouter } from "next/navigation";

import Avatar from "@/components/ui/common/Avatar";
import { useTheme } from "@/components/ui/theme";

// =====================================================
// TYPES
// =====================================================

type AdminUser = {
  id?: string | number;
  nama?: string | null;
  email?: string | null;
  avatar_url?: string | null;
  role?: string | null;
  roles?: Array<{
    name?: string | null;
    scope?: string | null;
  }>;
  isSuperAdmin?: boolean;
};

interface AdminUserMenuProps {
  user?: AdminUser | null;
}

// =====================================================
// CONSTANTS
// =====================================================

const DEFAULT_API =
  "http://localhost:4000/api";

// =====================================================
// COMPONENT
// =====================================================

export default function AdminUserMenu({
  user,
}: AdminUserMenuProps) {
  const router = useRouter();
  const menuRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // ===================================================
  // THEME
  // ===================================================

  const { palette } = useTheme();

  // ===================================================
  // USER DISPLAY
  // ===================================================

  const displayName = 
    user?.nama?.trim() ||
    "Administrator";

  const displayEmail =
    user?.email?.trim() ||
    "Email belum tersedia";

  const systemRole = user?.roles?.find(
    (role) => String(role.scope ?? "").trim().toLowerCase() === "system",
  )?.name;
  const roleName = String(systemRole || user?.role || "").trim();
  const displayRole = user?.isSuperAdmin === true
    ? "SUPER ADMIN"
    : roleName
      ? roleName.replace(/[_-]+/g, " ").toUpperCase()
      : "ROLE BELUM TERDETEKSI";

  const initials = displayName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase() || "A";

  // ===================================================
  // AVATAR URL
  // ===================================================

  const avatarSrc = useMemo(() => {
    if (
      !user?.avatar_url ||
      user.avatar_url.trim() === ""
    ) {
      return null;
    }

    const apiUrl =
      process.env.NEXT_PUBLIC_API_URL ||
      DEFAULT_API;

    const apiOrigin =
      apiUrl.replace(
        /\/api\/?$/,
        "",
      );

    if (
      user.avatar_url.startsWith(
        "http://",
      ) ||
      user.avatar_url.startsWith(
        "https://",
      )
    ) {
      return user.avatar_url;
    }

    return `${apiOrigin}${user.avatar_url}`;
  }, [
    user?.avatar_url,
  ]);

  // ===================================================
  // THEME COLORS
  // ===================================================

  const colors = {
    foreground: "var(--fg)",
    foregroundSoft: "var(--text-soft)",
    foregroundMuted: "var(--text-muted)",

    panel: "var(--card)",
    panelSoft: "var(--surface-soft)",
    surface: "var(--surface-soft)",
    surfaceHover: "color-mix(in srgb, var(--primary) 8%, var(--card))",
    border: "var(--border-soft)",
    borderSoft: "var(--border-soft)",

    primary: palette.primary,
    secondary: palette.secondary,
    accent: palette.accent,

    success: palette.success,
    danger: palette.danger,
  };

  // ===================================================
  // CLOSE OUTSIDE
  // ===================================================

  useEffect(() => {
    if (!open) {
      return;
    }

    const handleOutsideClick = (
      event: MouseEvent,
    ) => {
      const target =
        event.target as Node;

      if (
        menuRef.current &&
        !menuRef.current.contains(
          target,
        )
      ) {
        setOpen(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleOutsideClick,
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick,
      );
    };
  }, [open]);

  // ===================================================
  // ESCAPE
  // ===================================================

  useEffect(() => {
    if (!open) {
      return;
    }

    const handleEscape = (
      event: KeyboardEvent,
    ) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener(
      "keydown",
      handleEscape,
    );

    return () => {
      document.removeEventListener(
        "keydown",
        handleEscape,
      );
    };
  }, [open]);

  // ===================================================
  // LOGOUT
  // ===================================================

  const handleLogout =
    async () => {
      if (loggingOut) {
        return;
      }

      setLoggingOut(true);

      const API =
        process.env.NEXT_PUBLIC_API_URL ||
        DEFAULT_API;

      try {
        await fetch(
          `${API}/auth/logout`,
          {
            method: "POST",
            credentials: "include",
          },
        );
      } catch (error) {
        console.error(
          "Admin logout error:",
          error,
        );
      } finally {
        setOpen(false);

        window.location.href =
          "/login";
      }
    };

  // ===================================================
  // PROFILE
  // ===================================================

  const handleProfile = () => {
    setOpen(false);
    router.push(
      `/profile?returnTo=${encodeURIComponent("/admin")}`
    );
  };

  // ===================================================
  // PREFERENCES
  // ===================================================

  const handlePreferences = () => {
    setOpen(false);

    router.push(
      "/admin/settings/preferences",
    );
  };

  // ===================================================
  // RENDER
  // ===================================================

  return (
    <div
      ref={menuRef}
      className="relative"
    >
      {/* =================================================
          TRIGGER
      ================================================= */}

      <button
        type="button"
        onClick={() =>
          setOpen(
            (current) =>
              !current,
          )
        }
        aria-label={`Menu ${displayRole}`}
        aria-expanded={open}
        className="
          group
          flex
          items-center
          gap-2
          rounded-xl
          border
          px-1.5
          py-1.5
          backdrop-blur-md
          transition-all
          duration-200
          active:scale-[0.98]
        "
        style={{
          backgroundColor:
            colors.surface,
          borderColor:
            open
              ? `color-mix(in srgb, ${colors.accent} 44%, transparent)`
              : colors.border,
          color:
            colors.foreground,
        }}
        onMouseEnter={(event) => {
          event.currentTarget.style.backgroundColor =
            colors.surfaceHover;

          event.currentTarget.style.borderColor =
            `color-mix(in srgb, ${colors.accent} 44%, transparent)`;
        }}
        onMouseLeave={(event) => {
          event.currentTarget.style.backgroundColor =
            colors.surface;

          event.currentTarget.style.borderColor =
            open
              ? `color-mix(in srgb, ${colors.accent} 44%, transparent)`
              : colors.border;
        }}
      >
        {/* AVATAR */}

        <div
          className="
            relative
            h-8
            w-8
            shrink-0
            overflow-hidden
            rounded-lg
          "
          style={{
            boxShadow:
              `0 0 0 1px color-mix(in srgb, ${colors.accent} 22%, transparent)`,
          }}
        >
          {avatarSrc ? (
            <Avatar
              src={avatarSrc}
              alt={displayName}
              size="sm"
              className="h-8 w-8 rounded-lg border-0"
            />
          ) : (
            <span
              aria-label={`Inisial ${displayName}`}
              className="grid h-full w-full place-items-center rounded-lg bg-[var(--brand-primary-soft)] text-xs font-bold tracking-wide text-[var(--primary)]"
            >
              {initials}
            </span>
          )}

          {/* ONLINE */}

          <span
            className="
              absolute
              bottom-0.5
              right-0.5
              h-2
              w-2
              rounded-full
              border
            "
            style={{
              borderColor:
                "var(--card)",
              backgroundColor:
                colors.success,
              boxShadow:
                `0 0 7px color-mix(in srgb, ${colors.success} 75%, transparent)`,
            }}
          />
        </div>

        {/* USER INFO */}

        <div
          className="
            hidden
            min-w-0
            text-left
            lg:block
          "
        >
          <p
            className="
              max-w-[110px]
              truncate
              text-[10px]
              font-bold
              leading-tight
            "
            style={{
              color:
                colors.foreground,
            }}
          >
            {displayName}
          </p>

          <p
            className="
              mt-0.5
              text-[8px]
              font-bold
              uppercase
              tracking-[0.14em]
            "
            style={{
              color:
                `color-mix(in srgb, ${colors.accent} 72%, transparent)`,
            }}
          >
            {displayRole}
          </p>
        </div>

        {/* CHEVRON */}

        <ChevronDown
          size={13}
          className={`
            hidden
            shrink-0
            transition-transform
            duration-200
            lg:block
            ${
              open
                ? "rotate-180"
                : ""
            }
          `}
          style={{
            color:
              colors.foregroundMuted,
          }}
        />
      </button>

      {/* =================================================
          DROPDOWN
      ================================================= */}

      {open && (
        <div
          className="
            absolute
            right-0
            top-[calc(100%+10px)]
            z-[100]
            w-[280px]
            overflow-hidden
            rounded-2xl
            border
            shadow-[0_24px_70px_rgba(0,0,0,0.40)]
            backdrop-blur-2xl
          "
          style={{
            backgroundColor:
              colors.panel,
            borderColor:
              colors.border,
            color:
              colors.foreground,
          }}
        >
          {/* =================================================
              PROFILE HEADER
          ================================================= */}

          <div
            className="
              relative
              overflow-hidden
              border-b
              px-4
              py-4
            "
            style={{
              borderColor:
                colors.borderSoft,
            }}
          >
            {/* THEME GLOW */}

            <div
              className="
                pointer-events-none
                absolute
                -right-12
                -top-12
                h-28
                w-28
                rounded-full
                blur-3xl
              "
              style={{
                backgroundColor:
                  `color-mix(in srgb, ${colors.accent} 9%, transparent)`,
              }}
            />

            <div
              className="
                pointer-events-none
                absolute
                -left-16
                -bottom-16
                h-24
                w-24
                rounded-full
                blur-3xl
              "
              style={{
                backgroundColor:
                  `color-mix(in srgb, ${colors.primary} 7%, transparent)`,
              }}
            />

            <div
              className="
                relative
                flex
                items-center
                gap-3
              "
            >
              {/* LARGE AVATAR */}

              <div
                className="
                  h-11
                  w-11
                  shrink-0
                  overflow-hidden
                  rounded-xl
                "
                style={{
                  boxShadow:
                    `0 0 0 1px color-mix(in srgb, ${colors.accent} 22%, transparent)`,
                }}
              >
                {avatarSrc ? (
                  <Avatar
                    src={avatarSrc}
                    alt={displayName}
                    size="md"
                    className="h-11 w-11 rounded-xl border-0"
                  />
                ) : (
                  <span
                    aria-label={`Inisial ${displayName}`}
                    className="grid h-full w-full place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-base font-bold tracking-wide text-[var(--primary)]"
                  >
                    {initials}
                  </span>
                )}
              </div>

              {/* USER */}

              <div
                className="
                  min-w-0
                  flex-1
                "
              >
                <div
                  className="
                    flex
                    items-center
                    gap-1.5
                  "
                >
                  <p
                    className="
                      truncate
                      text-sm
                      font-bold
                    "
                    style={{
                      color:
                        colors.foreground,
                    }}
                  >
                    {displayName}
                  </p>

                  <ShieldCheck
                    size={14}
                    className="shrink-0"
                    style={{
                      color:
                        colors.accent,
                    }}
                  />
                </div>

                <p
                  className="
                    mt-1
                    truncate
                    text-[10px]
                  "
                  style={{
                    color:
                      colors.foregroundMuted,
                  }}
                >
                  {displayEmail}
                </p>
              </div>
            </div>

            {/* ROLE BADGE */}

            <div
              className="
                relative
                mt-3
                inline-flex
                items-center
                gap-1.5
                rounded-full
                border
                px-2.5
                py-1
              "
              style={{
                borderColor:
                  `color-mix(in srgb, ${colors.accent} 18%, transparent)`,
                backgroundColor:
                  `color-mix(in srgb, ${colors.accent} 5%, transparent)`,
              }}
            >
              <span
                className="
                  h-1.5
                  w-1.5
                  rounded-full
                    "
                style={{
                  backgroundColor:
                    colors.success,
                  boxShadow:
                    `0 0 7px color-mix(in srgb, ${colors.success} 70%, transparent)`,
                }}
              />

              <span
                className="
                  text-[8px]
                  font-bold
                  uppercase
                  tracking-[0.14em]
                "
                style={{
                  color:
                    `color-mix(in srgb, ${colors.accent} 80%, transparent)`,
                }}
              >
                {displayRole}
              </span>
            </div>
          </div>

          {/* =================================================
              MENU
          ================================================= */}

          <div className="p-2">
            {/* PROFILE */}

            <MenuItem
              icon={User}
              title="Profil Saya"
              description="Kelola informasi akun"
              accent={colors.primary}
              colors={colors}
              onClick={handleProfile}
            />

            {/* PREFERENCES */}

            <MenuItem
              icon={Palette}
              title="Preferensi Aplikasi"
              description="Tema dan pengaturan aplikasi"
              accent={colors.accent}
              colors={colors}
              onClick={handlePreferences}
            />

            {/* DIVIDER */}

            <div
              className="
                my-1.5
                h-px
              "
              style={{
                backgroundColor:
                  colors.borderSoft,
              }}
            />

            {/* LOGOUT */}

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="
                group
                flex
                w-full
                items-center
                gap-3
                rounded-xl
                px-3
                py-2.5
                text-left
                transition-all
                duration-200
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
              onMouseEnter={(event) => {
                event.currentTarget.style.backgroundColor =
                  `color-mix(in srgb, ${colors.danger} 8%, transparent)`;
              }}
              onMouseLeave={(event) => {
                event.currentTarget.style.backgroundColor =
                  "transparent";
              }}
            >
              <span
                className="
                  flex
                  h-8
                  w-8
                  shrink-0
                  items-center
                  justify-center
                  rounded-lg
                  transition-colors
                "
                style={{
                  backgroundColor:
                    `color-mix(in srgb, ${colors.danger} 8%, transparent)`,
                  color:
                    colors.danger,
                }}
              >
                <LogOut size={15} />
              </span>

              <span className="min-w-0 flex-1">
                <span
                  className="
                    block
                    text-xs
                    font-semibold
                  "
                  style={{
                    color:
                      colors.danger,
                  }}
                >
                  {loggingOut
                    ? "Keluar..."
                    : "Logout"}
                </span>

                <span
                  className="
                    mt-0.5
                    block
                    text-[9px]
                  "
                  style={{
                    color:
                      `color-mix(in srgb, ${colors.danger} 50%, transparent)`,
                  }}
                >
                  Keluar dari sesi admin
                </span>
              </span>
            </button>
          </div>

          {/* =================================================
              FOOTER
          ================================================= */}

          <div
            className="
              border-t
              px-4
              py-2.5
            "
            style={{
              borderColor:
                colors.borderSoft,
              backgroundColor:
                colors.panelSoft,
            }}
          >
            <p
              className="
                text-center
                text-[8px]
                font-medium
                uppercase
                tracking-[0.16em]
              "
              style={{
                color:
                  colors.foregroundMuted,
              }}
            >
              Secure Administration
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

// =====================================================
// MENU ITEM
// =====================================================

interface MenuItemProps {
  icon: React.ElementType;
  title: string;
  description: string;
  accent: string;
  colors: {
    foreground: string;
    foregroundSoft: string;
    foregroundMuted: string;
    surface: string;
    surfaceHover: string;
  };
  onClick: () => void;
}

function MenuItem({
  icon: Icon,
  title,
  description,
  accent,
  colors,
  onClick,
}: MenuItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="
        group
        flex
        w-full
        items-center
        gap-3
        rounded-xl
        px-3
        py-2.5
        text-left
        transition-all
        duration-200
      "
      onMouseEnter={(event) => {
        event.currentTarget.style.backgroundColor =
          colors.surfaceHover;
      }}
      onMouseLeave={(event) => {
        event.currentTarget.style.backgroundColor =
          "transparent";
      }}
    >
      {/* ICON */}

      <span
        className="
          flex
          h-8
          w-8
          shrink-0
          items-center
          justify-center
          rounded-lg
          transition-all
          duration-200
        "
        style={{
          backgroundColor:
            colors.surface,
          color:
            colors.foregroundSoft,
        }}
      >
        <Icon size={15} />
      </span>

      {/* CONTENT */}

      <span className="min-w-0 flex-1">
        <span
          className="
            block
            text-xs
            font-semibold
            transition-colors
          "
          style={{
            color:
              colors.foregroundSoft,
          }}
        >
          {title}
        </span>

        <span
          className="
            mt-0.5
            block
            text-[9px]
          "
          style={{
            color:
              colors.foregroundMuted,
          }}
        >
          {description}
        </span>
      </span>

      {/* ARROW */}

      <ChevronDown
        size={13}
        className="
          -rotate-90
          shrink-0
          transition-all
          duration-200
          group-hover:translate-x-0.5
        "
        style={{
          color:
            colors.foregroundMuted,
        }}
      />
    </button>
  );
}
