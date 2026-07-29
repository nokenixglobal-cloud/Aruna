//=========================================================
// D:\aruna\apps\web\app\dashboard\DashboardModeContext.tsx
//=========================================================

"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";

export type DashboardModeContextType = {
  isAdminMode: boolean;
};

const DashboardModeContext = createContext<DashboardModeContextType | null>(
  null
);

export function DashboardModeProvider({ children }: { children: ReactNode }) {
  const [isAdminMode, setIsAdminMode] = useState<boolean>(false);

  useEffect(() => {
    const API =
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

    const checkUser = async () => {
      try {
        // Coba user biasa dulu
        const r1 = await fetch(`${API}/auth/user/me`, {
          credentials: "include",
          cache: "no-store",
        });

        if (r1.ok) {
          const data = await r1.json();
          setIsAdminMode(false);
          return;
        }

        // Kalau gagal → cek system admin
        const r2 = await fetch(`${API}/auth/user/system-me`, {
          credentials: "include",
          cache: "no-store",
        });

        if (r2.ok) {
          setIsAdminMode(true);
          return;
        }

        setIsAdminMode(false);
      } catch {
        setIsAdminMode(false);
      }
    };

    checkUser();

  }, []);

  return (
    <DashboardModeContext.Provider value={{ isAdminMode }}>
      {children}
    </DashboardModeContext.Provider>
  );
}

export function useDashboardMode(): DashboardModeContextType {
  const ctx = useContext(DashboardModeContext);

  if (!ctx) {
    throw new Error(
      "useDashboardMode harus digunakan di dalam DashboardModeProvider"
    );
  }

  return ctx;
}
