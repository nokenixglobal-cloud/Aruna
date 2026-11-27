//======================================================
// apps/web/app/dashboard/_core/useDashboard.ts
//======================================================

"use client";

import { useContext } from "react";
import { DashboardContext } from "./DashboardContext";

/* =====================================================
   HOOK
===================================================== */

export function useDashboard() {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error(
      "useDashboard harus digunakan di dalam DashboardProvider.",
    );
  }
  return context;
}

export default useDashboard;