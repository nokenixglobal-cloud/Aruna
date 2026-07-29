//=============================================
// D:\aruna\apps\web\app\admin\adminGuard.tsx
//=============================================
"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";

export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const [ready, setReady] = useState(false);

  useEffect(() => {
    // redirect /admin → /admin/dashboard
    if (pathname === "/admin" || pathname === "/admin/") {
      router.replace("/admin/dashboard");
      return;
    }

    const checkAdmin = async () => {
      try {
        const API =
          process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

        const res = await fetch(`${API}/auth/admin/me`, {
          credentials: "include",
        });

        // token tidak valid
        if (!res.ok) {
          router.replace("/login");
          return;
        }

        const data = await res.json();
        const user = data?.user;

        // bukan system admin
        if (!user || user.scope !== "system") {
          router.replace("/login");
          return;
        }

        // ✅ ADMIN VALID
        setReady(true);
      } catch {
        router.replace("/login");
      }
    };

    checkAdmin();
  }, [pathname, router]);

  // tunggu validasi
  if (!ready) {
    return (
      <div className="w-full text-center py-10 text-gray-600 dark:text-gray-300 animate-pulse">
        Memeriksa akses admin...
      </div>
    );
  }

  return <>{children}</>;
}
