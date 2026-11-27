//======================================================
// apps\web\app\admin\konfigurasi\onboarding\types\onboarding.types.ts
//======================================================

//======================================================
// apps\web\app\admin\konfigurasi\onboarding\types\onboarding.types.ts
//======================================================

import type {
  Dispatch,
  SetStateAction,
} from "react";

/* =====================================================
   COMPANY TYPE
===================================================== */

export interface CompanyType {

  id: string;

  kode: string;

  nama: string;

  description?: string | null;

  is_active: boolean;

}

/* =====================================================
   MENU
===================================================== */

export interface MenuType {

  id: string;

  parent_id: string | null;

  label: string;

  key: string;

  permission_key?: string;

  route?: string | null;

  icon?: string | null;

  level?: number | null;

  module?: string;

  is_base_menu?: boolean;

  is_visible?: boolean;

  is_active?: boolean;

  order_number: number;

}

/* =====================================================
   ONBOARDING STEP
===================================================== */

export interface OnboardingStep {

  id: string;

  menu_id: string;

  company_type_kode: string | null;

  bidang_usaha_id?: string | null;

  title: string;

  description: string | null;

  order_number: number;

  is_required: boolean;

  is_active: boolean;

  menu?: MenuType;

  parent_menu?: MenuType;

}

/* =====================================================
   COMPANY TYPE ONBOARDING
===================================================== */

export interface CompanyTypeOnboarding {

  company_type_kode: string;

  company_type_nama: string;

  steps: OnboardingStep[];

}

/* =====================================================
   RESULT
===================================================== */

export interface UseOnboardingResult {

  loading: boolean;

  saving: boolean;

  companyTypes: CompanyType[];

  masterMenus: MenuType[];

  configs: CompanyTypeOnboarding[];

  availableCompanyTypes: CompanyType[];

  openCard: Record<string, boolean>;

  setOpenCard: Dispatch<
    SetStateAction<
      Record<string, boolean>
    >
  >;

  loadData: () => Promise<void>;

  addCompanyType: (
    companyTypeKode: string,
  ) => void;

  removeCompanyType: (
    companyTypeKode: string,
  ) => Promise<void>;

  addStep: (
    companyTypeKode: string,
    parentId: string,
    menuId: string,
    keterangan: string,
    orderNumber: number,
  ) => Promise<void>;

  removeStep: (
    companyTypeKode: string,
    menuId: string,
  ) => Promise<void>;

  saveConfig: (
    companyTypeKode: string,
  ) => Promise<void>;

  getLevelMenus: () => MenuType[];

  getChildMenus: (
    parentId: string,
  ) => MenuType[];

}

/* =====================================================
   FORM
===================================================== */

export interface OnboardingFormProps {

  companyTypeKode: string;

  menus: UseOnboardingResult;

  onClose: () => void;

}

/* =====================================================
   CARD
===================================================== */

export interface OnboardingCardProps {

  config: CompanyTypeOnboarding;

  menus: UseOnboardingResult;

}

/* =====================================================
   STEP LIST
===================================================== */

export interface OnboardingStepListProps {

  companyTypeKode: string;

  menus: UseOnboardingResult;

}