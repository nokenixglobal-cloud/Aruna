// ======================================================================
// apps\web\app\dashboard\(company)\approvals-center\approval-config\types\approval-config-ui.types.ts
// ======================================================================

import type {
  ApprovalConfig,
  ApprovalWorkflowFormStep,
  ApprovalWorkflowMode,
} from "./approval-config.types";


// ======================================================================
// APPROVAL SCOPE TYPE
// ======================================================================

export type ApprovalScopeType =
  | "COMPANY"
  | "UNIT";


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
// MENU DISPLAY METADATA
// ======================================================================
//
// Metadata berasal dari core.menus.
//
// Digunakan untuk:
// - hierarchy
// - icon
// - description
// - ordering
// - permission
// ======================================================================

export type ApprovalMenuMetadata = {
  icon?: string | null;
  description?: string | null;
  parent_id?: string | null;
  parent_label?: string | null;
  level?: number | null;
  order_number?: number | null;
  permission_key?: string | null;
  key?: string | null;
  is_base_menu?: boolean;
};


// ======================================================================
// FEATURE CONFIG
// ======================================================================
//
// Konfigurasi approval untuk satu menu.
//
// Shared Level 3 dengan parent_id = NULL dapat menjadi
// navigator dan tidak wajib memiliki konfigurasi approval sendiri.
// Feature di bawahnya tetap memiliki config masing-masing.
// ======================================================================

export type ApprovalFeatureConfig = {
  menu_id: string;
  menu_label: string;
  menu_key?: string | null;
  menu_route?: string | null;

  parent_id?: string | null;
  parent_label?: string | null;

  level?: number;
  icon?: string | null;
  description?: string | null;
  is_base_menu?: boolean;

  need_approval: boolean;
  workflow_mode: ApprovalWorkflowMode;
  workflow_steps: ApprovalWorkflowFormStep[];

  configured: boolean;
};


// ======================================================================
// APPROVAL FEATURE ITEM
// ======================================================================
//
// Struktur hierarchy:
//
// COMPANY
//
// Menu Level 1
// ├── Level 2
// │   ├── Level 3
// │   └── Level 3
// │
// └── Shared Level 3 (parent_id = NULL)
//     ├── Feature
//     │   └── Child
//     └── Feature
//
// UNIT
//
// Unit
// ├── Menu
// │   ├── Child
// │   └── Child
// └── Menu
//
// `children` selalu berisi direct child berdasarkan parent_id.
//
// Shared Level 3 tetap merupakan ApprovalFeatureItem agar dapat
// berfungsi sebagai navigator. Konfigurasi approval sebenarnya
// dapat berada pada child-nya.
// ======================================================================

export type ApprovalFeatureItem = {
  /**
   * ID unik item UI.
   * Biasanya sama dengan menu_id.
   */
  id: string;

  /**
   * ID menu dari core.menus.
   */
  menu_id: string;

  /**
   * Nama / label menu.
   */
  label: string;

  /**
   * Permission key atau menu key.
   */
  key?: string | null;

  /**
   * Icon menu.
   */
  icon?: string | null;

  /**
   * Description menu.
   */
  description?: string | null;

  /**
   * Level menu.
   */
  level?: number | null;

  /**
   * Parent menu ID.
   *
   * Shared Level 3 memiliki:
   * level = 3
   * parent_id = null
   */
  parent_id?: string | null;

  /**
   * Label parent jika tersedia.
   */
  parent_label?: string | null;

  /**
   * Urutan menu.
   */
  order_number?: number | null;

  /**
   * Base menu.
   */
  is_base_menu?: boolean;

  /**
   * Direct child menu.
   *
   * Hierarchy dibentuk secara recursive.
   */
  children: ApprovalFeatureItem[];

  /**
   * Apakah approval aktif pada menu ini.
   */
  need_approval: boolean;

  /**
   * Apakah menu ini memiliki konfigurasi approval
   * milik company.
   */
  configured: boolean;

  /**
   * Mode workflow.
   */
  workflow_mode: ApprovalWorkflowMode;

  /**
   * Workflow approval.
   */
  workflow_steps: ApprovalWorkflowFormStep[];

  /**
   * Nama role approver.
   */
  approvers: string[];

  /**
   * Data asli dari backend.
   */
  raw: ApprovalConfig;

  /**
   * Config untuk ApprovalModuleConfig.
   *
   * null berarti menu belum dikonfigurasi.
   */
  config?: ApprovalFeatureConfig | null;
};


// ======================================================================
// APPROVAL SCOPE GROUP
// ======================================================================
//
// Satu group = satu card.
//
// COMPANY
//
// Card = Menu Level 1
//
// Content:
// ├── Level 2
// │   └── Level 3
// │
// └── Shared Level 3 (parent_id = NULL)
//     ├── Feature
//     └── Feature
//
// UNIT
//
// Card = satu unit usaha.
// ======================================================================

export type ApprovalCompanyScopeGroup = {
  /**
   * ID unik group.
   *
   * COMPANY: company-{menu_id}
   * UNIT: unit-{unit_id}
   */
  id: string;

  type: ApprovalScopeType;

  /**
   * Nama group.
   *
   * COMPANY:
   * label Menu Level 1.
   *
   * UNIT:
   * nama unit usaha.
   */
  label: string;

  /**
   * Icon group.
   */
  icon?: string | null;

  /**
   * Description group.
   */
  description?: string | null;

  /**
   * Menu Level 1 untuk COMPANY.
   */
  menu_id?: string | null;

  /**
   * Unit usaha untuk UNIT.
   */
  unit_id?: string | null;

  /**
   * Role company yang tersedia
   * pada scope tersebut.
   */
  roles: ApprovalCompanyRole[];

  /**
   * Root feature dalam card.
   *
   * COMPANY dapat berisi:
   *
   * - child Level 2 dari Menu Level 1
   * - Shared Level 3 dengan parent_id = NULL
   *
   * Shared Level 3 harus tetap berada di level root
   * card Company, sedangkan feature turunannya berada
   * pada `children`.
   */
  features: ApprovalFeatureItem[];

  /**
   * Kondisi awal card.
   */
  collapsed: boolean;
};


// ======================================================================
// SELECTED FEATURE
// ======================================================================

export type ApprovalSelectedFeature = {
  scope_id: string;
  feature_id: string;
};


// ======================================================================
// FEATURE ACTION
// ======================================================================

export type ApprovalFeatureAction =
  | "add"
  | "edit"
  | "delete";


// ======================================================================
// FEATURE CONFIG STATE
// ======================================================================

export type ApprovalFeatureConfigState = {
  scope_id: string;
  feature_id: string;
  mode: "add" | "edit";
  config: ApprovalFeatureConfig;
};


// ======================================================================
// APPROVAL CONFIG ACTION STATE
// ======================================================================

export type ApprovalConfigActionState = {
  loading: boolean;
  saving: boolean;
  deleting: boolean;
  error: string | null;
  success: string | null;
};


// ======================================================================
// APPROVAL SCOPE CARD PROPS
// ======================================================================

export type ApprovalScopeCardProps = {
  group: ApprovalCompanyScopeGroup;
  expanded: boolean;
  onToggle: () => void;

  selectedFeatureId?: string | null;

  onFeatureAction: (
    feature: ApprovalFeatureItem,
    action: ApprovalFeatureAction,
  ) => void;

  disabled?: boolean;
};


// ======================================================================
// APPROVAL FEATURE ROW PROPS
// ======================================================================

export type ApprovalFeatureRowProps = {
  feature: ApprovalFeatureItem;

  roles: ApprovalCompanyRole[];

  config?: ApprovalFeatureConfig | null;

  /**
   * Membuka / menutup row.
   *
   * Jika feature mempunyai children:
   *   membuka hierarchy.
   *
   * Jika feature sedang dikonfigurasi:
   *   membuka configuration panel.
   */
  expanded?: boolean;

  /**
   * Menandakan configuration sedang diedit.
   */
  editing?: boolean;

  saving?: boolean;
  disabled?: boolean;

  onToggle?: () => void;
  onEdit?: () => void;
  onAdd?: () => void;
  onDelete?: () => void;

  onChangeConfig?: (
    config: ApprovalFeatureConfig,
  ) => void;

  onSaveConfig?: () => void;
  onCancelConfig?: () => void;
};


// ======================================================================
// APPROVAL CONFIG CONTAINER STATE
// ======================================================================

export type ApprovalConfigUIState = {
  expandedScopeIds: string[];

  selectedFeature:
    | ApprovalSelectedFeature
    | null;

  configMode:
    | "add"
    | "edit"
    | null;

  deletingFeatureId:
    | string
    | null;
};


// ======================================================================
// WORKFLOW FORM
// ======================================================================

export type ApprovalWorkflowForm = {
  workflow_mode: ApprovalWorkflowMode;
  workflow_steps: ApprovalWorkflowFormStep[];
};


// ======================================================================
// WORKFLOW ROLE SUMMARY
// ======================================================================

export type ApprovalWorkflowRoleSummary = {
  role_id: string;
  role_name: string;
  step_orders: number[];
};


// ======================================================================
// APPROVER DISPLAY
// ======================================================================

export type ApprovalApproverDisplay = {
  role_id?: string | null;
  role_name: string;
  step_order?: number | null;
};


// ======================================================================
// UI MENU STATUS
// ======================================================================

export type ApprovalMenuStatus =
  | "STANDARD"
  | "CONFIGURED"
  | "ACTIVE"
  | "INCOMPLETE";


// ======================================================================
// UI SCOPE SUMMARY
// ======================================================================

export type ApprovalScopeSummary = {
  feature_count: number;
  configured_count: number;
  active_count: number;
  approver_count: number;
};


// ======================================================================
// GROUP WITH SUMMARY
// ======================================================================

export type ApprovalScopeGroupWithSummary =
  ApprovalCompanyScopeGroup & {
    summary: ApprovalScopeSummary;
  };

