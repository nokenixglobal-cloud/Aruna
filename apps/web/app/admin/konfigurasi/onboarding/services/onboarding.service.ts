//======================================================
// apps\web\app\admin\konfigurasi\onboarding\services\onboarding.service.ts
//======================================================

//======================================================
// apps\web\app\admin\konfigurasi\onboarding\services\onboarding.service.ts
//======================================================

import axios from "@/lib/axios";

import type {
  CompanyType,
  MenuType,
  OnboardingStep,
} from "../types/onboarding.types";

const COMPANY_TYPE_API =
  "/master/company-types";

const MENU_API =
  "/menus";

const ONBOARDING_API =
  "/onboarding-steps";

/* =====================================================
   COMPANY TYPE
===================================================== */

export async function getCompanyTypes() {

  const res =
    await axios.get<CompanyType[]>(
      COMPANY_TYPE_API,
    );

  return res.data ?? [];
}

/* =====================================================
   MASTER MENU
===================================================== */

export async function getMasterMenus() {

  const res =
    await axios.get<MenuType[]>(
      MENU_API,
    );

  return (
    res.data ?? []
  ).filter(
    (menu) =>
      menu.is_active !== false &&
      menu.is_visible !== false,
  );
}

/* =====================================================
   LIST ONBOARDING
===================================================== */

export async function getConfigurations() {

  const res =
    await axios.get<OnboardingStep[]>(
      ONBOARDING_API,
    );

  return res.data ?? [];
}

/* =====================================================
   DETAIL BY COMPANY TYPE
===================================================== */

export async function getConfiguration(
  companyTypeKode: string,
) {

  const res =
    await axios.get<OnboardingStep[]>(
      ONBOARDING_API,
    );

  return (
    res.data ?? []
  ).filter(
    (step) =>
      step.company_type_kode ===
      companyTypeKode,
  );
}

/* =====================================================
   CREATE STEP
===================================================== */

export async function createConfiguration(
  step: {
    menu_id: string;
    company_type_kode: string;
    title: string;
    description?: string | null;
    order_number?: number;
    is_required?: boolean;
    is_active?: boolean;
  },
) {

  const res =
    await axios.post<OnboardingStep>(
      ONBOARDING_API,
      step,
    );

  return res.data;
}

/* =====================================================
   UPDATE STEP
===================================================== */

export async function updateConfiguration(
  id: string,
  data: {
    menu_id?: string;
    company_type_kode?: string | null;
    title?: string;
    description?: string | null;
    order_number?: number;
    is_required?: boolean;
    is_active?: boolean;
  },
) {

  const res =
    await axios.put<OnboardingStep>(
      `${ONBOARDING_API}/${id}`,
      data,
    );

  return res.data;
}

/* =====================================================
   DELETE STEP
===================================================== */

export async function removeConfigurationStep(
  id: string,
) {

  const res =
    await axios.delete(
      `${ONBOARDING_API}/${id}`,
    );

  return res.data;
}