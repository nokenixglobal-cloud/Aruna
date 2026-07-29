//=========================================================
// D:\aruna\apps\web\app\dashboard\DashboardDataContext.tsx
//=========================================================

"use client";

import { createContext, useContext, ReactNode } from "react";

/* =====================================================
   TYPES
===================================================== */
export type DashboardDataContextType = {
  user: any;
  company: any;
  units: any[];
  companyLogo: any;
  isLoading: boolean;
};

/* =====================================================
   CONTEXT
===================================================== */
const DashboardDataContext =
  createContext<DashboardDataContextType | null>(null);

/* =====================================================
   PROVIDER
   (DATA DI-SUPPLY DARI layout.tsx)
===================================================== */
export function DashboardDataProvider({
  children,
  value,
}: {
  children: ReactNode;
  value: DashboardDataContextType;
}) {
  return (
    <DashboardDataContext.Provider value={value}>
      {children}
    </DashboardDataContext.Provider>
  );
}

/* =====================================================
   HOOK
===================================================== */
export function useDashboardData(): DashboardDataContextType {
  const ctx = useContext(DashboardDataContext);

  if (!ctx) {
    throw new Error(
      "useDashboardData harus digunakan di dalam DashboardDataProvider",
    );
  }

  return ctx;
}
