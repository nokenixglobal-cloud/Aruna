// ======================================================================
// apps\web\app\dashboard\(company)\approvals-center\approval-config\types\approval-config.types.ts
// ======================================================================


// ======================================================================
// WORKFLOW MODE
// ======================================================================

export type ApprovalWorkflowMode =
  | "SEQ"
  | "PAR";


// ======================================================================
// BACKEND WORKFLOW STEP
//
// Sumber:
// companies.approval_workflows
//
// Satu record merepresentasikan:
// - satu company role
// - satu step
//
// Untuk PAR, beberapa record dapat memiliki step_order yang sama.
// ======================================================================

export type ApprovalWorkflowStep = {
  id: string;

  company_id?: string | null;

  menu_id?: string | null;

  step_order: number;

  company_role_id?: string | null;

  role?: {
    id: string;
    name: string;
    description?: string | null;
    is_active?: boolean;
  } | null;

  created_at?: string | null;

  updated_at?: string | null;
};


// ======================================================================
// WORKFLOW STEP FORM
//
// Bentuk data yang digunakan UI.
//
// Berbeda dengan ApprovalWorkflowStep:
//
// Backend:
//   satu record = satu role
//
// UI:
//   satu step = dapat memiliki beberapa role
//
// Contoh PAR:
//
// Step 1:
//   role_ids: ["role-a", "role-b"]
//
// Step 2:
//   role_ids: ["role-c"]
// ======================================================================

export type ApprovalWorkflowFormStep = {
  id: string;

  step_order: number;

  role_ids: string[];

  description?: string | null;
};


// ======================================================================
// MENU
// ======================================================================

export type ApprovalMenu = {
  id: string;

  parent_id?: string | null;

  label: string;

  key: string;

  route?: string | null;

  icon?: string | null;

  module?: string | null;

  level?: number | null;

  order_number?: number | null;

  company_type_kode?: string | null;

  permission_key?: string | null;

  is_base_menu?: boolean;

  is_active?: boolean;

  is_visible?: boolean;

  group_name?: string | null;

  description?: string | null;
};


// ======================================================================
// UNIT / BIDANG USAHA
// ======================================================================

export type ApprovalConfigUnit = {
  unit_uuid: string;

  unit_name: string;

  bidang_usaha_id?: string | null;

  bidang_usaha_kode?: string | null;

  bidang_usaha_nama?: string | null;
};


// ======================================================================
// COMPANY ROLE
// ======================================================================

export type ApprovalCompanyRole = {
  id: string;

  company_id?: string | null;

  name: string;

  description?: string | null;

  scope_id?: string | null;

  is_active?: boolean;
};


// ======================================================================
// APPROVAL CONFIGURATION
//
// Sumber:
// GET /company/:companyId/approval-config
// ======================================================================

export type ApprovalConfig = {
  // --------------------------------------------------------------------
  // MENU
  // --------------------------------------------------------------------

  menu: ApprovalMenu;


  // --------------------------------------------------------------------
  // MENU OWNERSHIP
  // --------------------------------------------------------------------

  menu_scope?:
    | "COMPANY"
    | "UNIT"
    | null;

  is_company_menu?: boolean;

  is_unit_menu?: boolean;


  // --------------------------------------------------------------------
  // UNIT / BIDANG USAHA
  // --------------------------------------------------------------------

  units: ApprovalConfigUnit[];


  // --------------------------------------------------------------------
  // SYSTEM
  // --------------------------------------------------------------------

  support_approval: boolean;

  system_config_id?: string | null;


  // --------------------------------------------------------------------
  // COMPANY APPROVAL
  // --------------------------------------------------------------------

  need_approval: boolean;

  workflow_mode: ApprovalWorkflowMode;

  configured: boolean;

  config_id: string | null;

  created_at?: string | null;

  updated_at?: string | null;


  // --------------------------------------------------------------------
  // COMPANY ROLES
  // --------------------------------------------------------------------

  company_roles?: ApprovalCompanyRole[];


  // --------------------------------------------------------------------
  // WORKFLOW STEPS
  //
  // Data asli dari backend.
  //
  // Jangan diganti menjadi role_ids[] di sini.
  // Konversi dilakukan oleh page/service/helper sebelum
  // diberikan kepada component form.
  // --------------------------------------------------------------------

  workflow_steps: ApprovalWorkflowStep[];
};


// ======================================================================
// UPDATE WORKFLOW STEP
//
// Backend payload:
//
// workflow_steps: [
//   {
//     role_id: "...",
//     step_order: 1
//   }
// ]
//
// Untuk PAR:
//
// workflow_steps: [
//   {
//     role_id: "role-a",
//     step_order: 1
//   },
//   {
//     role_id: "role-b",
//     step_order: 1
//   }
// ]
// ======================================================================

export type UpdateApprovalWorkflowStepPayload = {
  role_id: string;

  step_order: number;
};


// ======================================================================
// UPDATE COMPANY APPROVAL CONFIG
// ======================================================================

export type UpdateApprovalConfigPayload = {
  menu_id: string;

  need_approval: boolean;

  workflow_mode?: ApprovalWorkflowMode;

  workflow_steps?: UpdateApprovalWorkflowStepPayload[];
};


// ======================================================================
// COMPANY MENU GROUP
//
// Satu Menu Level 1 = satu card.
//
// menus berisi seluruh ApprovalConfig yang merupakan
// descendant dari Menu Level 1 tersebut.
// ======================================================================

export type ApprovalCompanyMenuGroup = {
  id: string;

  label: string;

  key?: string | null;

  order_number?: number | null;

  menu: ApprovalMenu;

  menus: ApprovalConfig[];
};


// ======================================================================
// UNIT / BIDANG USAHA GROUP
// ======================================================================

export type ApprovalUnit = {
  id: string;

  name: string;

  code?: string | null;

  order_number?: number | null;

  business_type_id?: string | null;

  business_type_kode?: string | null;

  business_type_name?: string | null;

  menus: ApprovalConfig[];
};


// ======================================================================
// KPI / STATISTICS
// ======================================================================

export type ApprovalStats = {
  totalModules: number;

  configuredModules: number;

  activeApprovals: number;

  inactiveApprovals: number;

  sequentialCount: number;

  parallelCount: number;

  coverage: number;

  systemStatus:
    | "LOADING"
    | "EMPTY"
    | "ACTIVE"
    | "READY";
};
