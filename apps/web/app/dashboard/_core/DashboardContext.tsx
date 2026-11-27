//======================================================
// apps/web/app/dashboard/_core/DashboardContext.tsx
//======================================================

"use client";
import { createContext } from "react";
import type {
  DashboardState,
  DashboardUnit,
} from "./types";

/* =====================================================
   TOAST
===================================================== */

export type ToastType =
  | "success"
  | "error"
  | "warning"
  | "info";

export type ToastState = {
  message: string;
  type: ToastType;
} | null;

/* =====================================================
   CONTEXT TYPE
===================================================== */

export interface DashboardContextValue
  extends DashboardState {

  setActiveUnit: (
    unit: DashboardUnit | null,
  ) => void;

  refreshMenus: (
    unitUuid: string,
  ) => Promise<void>;

  refreshDashboard: () => Promise<void>;

  showToast: (
    message: string,
    type: ToastType,
  ) => void;

  hideToast: () => void;
}

/* =====================================================
   DEFAULT VALUE
===================================================== */

export const DashboardContext =
  createContext<DashboardContextValue>({
    loading: true,
    isAdminMode: null,

    user: null,

    company: null,

    tenant: null,

    units: [],

    businessFields: [],

    activeUnit: null,

    sidebarMenus: [],

    tenantMenus: [],

    activeMenus: [],

    setActiveUnit: () => {},

    refreshMenus: async () => {},

    refreshDashboard: async () => {},

    showToast: () => {},

    hideToast: () => {},
  });
