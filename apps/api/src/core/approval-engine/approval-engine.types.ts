// ==========================================================
// apps/api/src/core/approval-engine/approval-engine.types.ts
// ==========================================================


// ======================================================================
// APPROVAL WORKFLOW MODE
// ======================================================================

/**
 * Mode workflow approval.
 *
 * SEQ
 * - Approval berjalan berdasarkan urutan step.
 *
 * PAR
 * - Beberapa approver pada step yang sama
 *   dapat melakukan approval secara paralel.
 */
export type ApprovalWorkflowMode =
  | "SEQ"
  | "PAR";


// ======================================================================
// APPROVAL REQUEST STATUS
// ======================================================================

/**
 * Status keseluruhan approval request.
 *
 * Nilai database menggunakan lowercase,
 * tetapi application layer menggunakan
 * uppercase agar konsisten dengan business logic.
 */
export type ApprovalRequestStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "CANCELLED";


// ======================================================================
// APPROVAL STEP STATUS
// ======================================================================

/**
 * Status masing-masing step approval.
 *
 * Database saat ini mendukung:
 *
 * pending
 * approved
 * rejected
 *
 * SKIPPED tidak digunakan karena
 * tidak terdapat pada CHECK CONSTRAINT database.
 */
export type ApprovalStepStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED";


// ======================================================================
// APPROVAL REQUEST CONTEXT
// ======================================================================

/**
 * Informasi transaksi yang meminta approval.
 *
 * Approval Engine bersifat GENERIC.
 *
 * Engine tidak menyimpan entity_type.
 *
 * Engine hanya mengetahui:
 *
 * company_id
 * menu_id
 * reference_id
 * requester_id
 *
 * reference_id menunjuk langsung ke record
 * transaksi pada module bisnis.
 *
 * Contoh:
 *
 * Budget:
 *   reference_id = budgets.id
 *
 * Purchase Order:
 *   reference_id = purchase_orders.id
 *
 * Invoice:
 *   reference_id = invoices.id
 */
export interface ApprovalRequestContext {

  /**
   * Company pemilik transaksi.
   */
  company_id: string;


  /**
   * Menu/module yang menggunakan approval.
   */
  menu_id: string;


  /**
   * ID transaksi bisnis yang meminta approval.
   *
   * Dipetakan ke:
   *
   * companies.approval_requests.reference_id
   */
  reference_id: string;


  /**
   * User yang mengajukan transaksi.
   *
   * Dipetakan ke:
   *
   * companies.approval_requests.requester_id
   */
  requester_id?: string | null;
}


// ======================================================================
// APPROVAL WORKFLOW DEFINITION
// ======================================================================

/**
 * Satu definisi workflow approval.
 *
 * Berasal dari:
 *
 * companies.approval_workflows
 */
export interface ApprovalWorkflowDefinition {

  /**
   * ID workflow configuration.
   */
  id?: string;


  /**
   * Company pemilik workflow.
   */
  company_id: string;


  /**
   * Menu/module.
   */
  menu_id: string;


  /**
   * Company role yang menjadi approver.
   */
  company_role_id: string;


  /**
   * Urutan approval.
   *
   * SEQ:
   *
   * Role A → 1
   * Role B → 2
   * Role C → 3
   *
   * PAR:
   *
   * Role A → 1
   * Role B → 1
   * Role C → 2
   */
  step_order: number;


  /**
   * Informasi role.
   */
  role?: {

    id: string;

    name?: string | null;

    description?: string | null;

    is_active?: boolean;
  };
}


// ======================================================================
// APPROVAL CONFIGURATION
// ======================================================================

/**
 * Konfigurasi approval company.
 *
 * Berasal dari:
 *
 * companies.approval_config
 */
export interface ApprovalConfiguration {

  /**
   * ID konfigurasi company.
   *
   * Undefined jika hanya menggunakan
   * system configuration.
   */
  id?: string;


  /**
   * Company pemilik konfigurasi.
   *
   * NULL digunakan untuk system configuration.
   */
  company_id?: string | null;


  /**
   * Menu/module.
   */
  menu_id: string;


  /**
   * Apakah transaksi membutuhkan approval.
   */
  need_approval: boolean;


  /**
   * Mode workflow.
   */
  workflow_mode: ApprovalWorkflowMode;


  /**
   * Apakah menu secara global
   * mendukung approval.
   */
  support_approval: boolean;


  /**
   * Workflow yang digunakan company.
   */
  workflow_steps:
    ApprovalWorkflowDefinition[];
}


// ======================================================================
// START APPROVAL RESULT
// ======================================================================

/**
 * Hasil ketika transaksi dikirim
 * ke Approval Engine.
 */
export interface StartApprovalResult {

  /**
   * Apakah approval diperlukan.
   */
  required: boolean;


  /**
   * Status approval.
   *
   * NOT_REQUIRED digunakan jika
   * approval tidak diperlukan.
   */
  status:
    | ApprovalRequestStatus
    | "NOT_REQUIRED";


  /**
   * ID approval request.
   */
  request_id?: string;


  /**
   * Step approval yang sedang aktif.
   *
   * current_step dihitung dari
   * approval_request_steps,
   * bukan dari approval_requests.
   */
  current_step?: number | null;


  /**
   * Pesan hasil proses.
   */
  message?: string;
}


// ======================================================================
// APPROVAL ACTION
// ======================================================================

/**
 * Action yang dapat dilakukan approver.
 */
export type ApprovalAction =
  | "APPROVE"
  | "REJECT";


// ======================================================================
// PROCESS APPROVAL INPUT
// ======================================================================

/**
 * Input untuk approve / reject
 * approval request.
 */
export interface ProcessApprovalInput {

  /**
   * ID approval request.
   */
  request_id: string;


  /**
   * Company pemilik approval request.
   */
  company_id: string;


  /**
   * User yang melakukan approve/reject.
   */
  actor_user_id: string;

  /** Set by the authenticated controller for system Super Admin sessions. */
  is_system_super_admin?: boolean;


  /**
   * Action yang dilakukan.
   */
  action: ApprovalAction;


  /**
   * Catatan approver.
   */
  note?: string | null;
}


// ======================================================================
// PROCESS APPROVAL RESULT
// ======================================================================

/**
 * Hasil proses approve / reject.
 */
export interface ProcessApprovalResult {

  /**
   * ID approval request.
   */
  request_id: string;


  /**
   * Status terbaru approval request.
   */
  status:
    ApprovalRequestStatus;


  /**
   * Step approval aktif berikutnya.
   *
   * null jika seluruh approval selesai.
   */
  current_step:
    | number
    | null;


  /**
   * Apakah seluruh approval sudah selesai.
   */
  completed: boolean;


  /**
   * Pesan hasil proses.
   */
  message?: string;

  /** Data hasil tindakan bisnis saat approval selesai. */
  result?: Record<string, any>;

  /** Status pengiriman tautan password awal untuk akun Manpower. */
  password_setup_notification?: {
    sent: boolean;
    error?: string;
    developmentLink?: string;
  } | null;
}


// ======================================================================
// APPROVAL ENGINE OPTIONS
// ======================================================================

/**
 * Opsi tambahan ketika engine dipanggil
 * oleh module bisnis.
 */
export interface ApprovalEngineOptions {

  /**
   * Optional runtime workflow chosen by a business module.
   * Used when approvers are determined from transaction data,
   * while the Approval Config still controls enabled/disabled state.
   */
  workflow_steps?: ApprovalWorkflowDefinition[];

  /**
   * Jika true:
   *
   * - hanya mengecek kebutuhan approval
   * - tidak membuat approval request
   */
  dry_run?: boolean;

  /**
   * Metadata tambahan TIDAK disimpan
   * ke approval_requests karena tabel final
   * tidak memiliki kolom metadata.
   *
   * Properti ini tetap tersedia untuk kebutuhan
   * internal caller jika diperlukan.
   */
  metadata?: Record<
    string,
    unknown
  >;
}

