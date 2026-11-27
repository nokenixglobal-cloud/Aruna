//==================================
// apps\web\app\admin\adminGuard.tsx
//==================================

"use client";

import {
  useEffect,
  useState,
} from "react";

import {
  useRouter,
  usePathname,
} from "next/navigation";

export default function AdminGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;

    const checkAdmin = async () => {
      try {
        // ==================================================
        // /admin -> /admin/dashboard
        // ==================================================

        if (
          pathname === "/admin" ||
          pathname === "/admin/"
        ) {
          router.replace("/admin/dashboard");
          return;
        }

        // ==================================================
        // API
        // ==================================================

        const API =
          process.env.NEXT_PUBLIC_API_URL ||
          "http://localhost:4000/api";

        // ==================================================
        // SUPER ADMIN
        //
        // Login:
        // POST /auth/admin/login
        //
        // Session:
        // admin_token
        //
        // Validation:
        // GET /auth/user/system-me
        //
        // Endpoint system-me menggunakan:
        // AuthGuard("jwt-admin")
        // ==================================================

        const res = await fetch(
          `${API}/auth/user/system-me`,
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          },
        );

        console.log(
          "[AdminGuard] /auth/user/system-me status:",
          res.status,
        );

        // ==================================================
        // SESSION INVALID
        // ==================================================

        if (!res.ok) {
          const text = await res
            .text()
            .catch(() => "");

          console.error(
            "[AdminGuard] /auth/user/system-me gagal:",
            res.status,
            text,
          );

          if (mounted) {
            router.replace("/login");
          }

          return;
        }

        // ==================================================
        // RESPONSE
        // ==================================================

        const data = await res.json();

        const user = data?.user;

        console.log(
          "[AdminGuard] system user:",
          user,
        );

        // ==================================================
        // HARUS SYSTEM
        // ==================================================

        const scope = String(
          user?.scope ?? "",
        )
          .trim()
          .toLowerCase();

        if (
          !user ||
          scope !== "system"
        ) {
          console.error(
            "[AdminGuard] User bukan system:",
            {
              user,
              scope,
            },
          );

          if (mounted) {
            router.replace("/login");
          }

          return;
        }

        const isSuperAdmin = user?.isSuperAdmin === true;

        // A System role's read grants determine which configured menu routes
        // can be opened. Super Admin keeps full access for system recovery/config.
        if (!isSuperAdmin) {
          const menuResponse = await fetch(`${API}/menus/system-sidebar`, {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          });
          if (!menuResponse.ok) {
            if (mounted) router.replace("/login");
            return;
          }

          const menuTree = await menuResponse.json();
          const routes: string[] = [];
          const collectRoutes = (nodes: any[]) => {
            for (const node of nodes) {
              const route = String(node?.route ?? "").trim();
              if (route.startsWith("/admin/")) routes.push(route.replace(/\/+$/, ""));
              if (Array.isArray(node?.children)) collectRoutes(node.children);
            }
          };
          collectRoutes(Array.isArray(menuTree) ? menuTree : []);

          const normalizedPath = pathname.replace(/\/+$/, "") || "/";
          const isMenuLanding = ["/admin/konfigurasi", "/admin/master", "/admin/marketplace", "/admin/keuangan"].includes(normalizedPath);
          const hasMenuDescendantAccess = isMenuLanding
            && routes.some((route) => route.startsWith(`${normalizedPath}/`));
          const allowed = routes.some((route) => normalizedPath === route || normalizedPath.startsWith(`${route}/`))
            || hasMenuDescendantAccess;
          if (!allowed) {
            const fallback = routes[0];
            if (mounted) router.replace(fallback ?? "/login");
            return;
          }
        }

        // ==================================================
        // VALID
        // ==================================================

        if (mounted) {
          setReady(true);
        }
      } catch (error) {
        console.error(
          "[AdminGuard] error:",
          error,
        );

        if (mounted) {
          router.replace("/login");
        }
      }
    };

    checkAdmin();

    return () => {
      mounted = false;
    };
  }, [
    pathname,
    router,
  ]);

  // ==================================================
  // LOADING
  // ==================================================

  if (!ready) {
    return (
      <div
        className="
          flex
          min-h-[calc(100vh-56px)]
          items-center
          justify-center
          bg-[var(--background)]
          text-[var(--text-soft)]
        "
      >
        <div
          className="
            flex
            items-center
            gap-3
            text-sm
            font-medium
          "
        >
          <span
            className="
              h-4
              w-4
              animate-spin
              rounded-full
              border-2
              border-[var(--border-soft)]
              border-t-[var(--brand-primary)]
            "
          />

          Memeriksa akses admin...
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
