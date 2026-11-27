// ======================================================================
// apps/web/shared/base-features/approvals-center/services/approval-engine.api.ts
// ======================================================================

/**
 * Approval Engine API Client
 *
 * Backend:
 * /approval-engine
 *
 * Endpoint:
 *
 * GET  /approval-engine/configuration
 * GET  /approval-engine/requests
 * GET  /approval-engine/request/:requestId
 * POST /approval-engine/check
 * POST /approval-engine/start
 * POST /approval-engine/process
 */


// ======================================================================
// TYPES
// ======================================================================

export type ApprovalWorkflowMode =
  | "SEQ"
  | "PAR";

export type ApprovalRequestStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "CANCELLED";

export type ApprovalStepStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "SKIPPED";

export type ApprovalAction =
  | "APPROVE"
  | "REJECT";

export interface ApprovalEngineContext {
  company_id: string;
  scope: "company" | "system" | string;
}


// ======================================================================
// WORKFLOW
// ======================================================================

export interface ApprovalWorkflowRole {
  id: string;

  name?: string | null;

  description?: string | null;

  is_active?: boolean;
}

export interface ApprovalWorkflowDefinition {
  id?: string;

  company_id: string;

  menu_id: string;

  company_role_id: string;

  step_order: number;

  role?: ApprovalWorkflowRole;
}


// ======================================================================
// CONFIGURATION
// ======================================================================

export interface ApprovalConfiguration {
  id?: string;

  company_id?: string | null;

  menu_id: string;

  need_approval: boolean;

  workflow_mode: ApprovalWorkflowMode;

  support_approval: boolean;

  workflow_steps:
    ApprovalWorkflowDefinition[];
}


// ======================================================================
// REQUEST CONTEXT
// ======================================================================

export interface ApprovalRequestContext {
  company_id: string;

  menu_id: string;

  entity_type: string;

  entity_id: string;

  requested_by?: string | null;

  metadata?: Record<
    string,
    unknown
  >;
}


// ======================================================================
// CHECK RESPONSE
// ======================================================================

export interface ApprovalCheckResponse {
  required: boolean;
}


// ======================================================================
// START APPROVAL RESPONSE
// ======================================================================

export interface StartApprovalResponse {
  required: boolean;

  status:
    | ApprovalRequestStatus
    | "NOT_REQUIRED";

  request_id?: string;

  current_step?: number | null;

  message?: string;
}


// ======================================================================
// PROCESS APPROVAL INPUT
// ======================================================================

export interface ProcessApprovalInput {
  request_id: string;

  company_id: string;

  actor_user_id: string;

  action: ApprovalAction;

  note?: string | null;
}


// ======================================================================
// PROCESS APPROVAL RESPONSE
// ======================================================================

export interface ProcessApprovalResponse {
  request_id: string;

  status: ApprovalRequestStatus;

  current_step?: number | null;

  completed: boolean;

  message?: string;

  password_setup_notification?: {
    sent: boolean;
    error?: string;
    developmentLink?: string;
  } | null;
}


// ======================================================================
// APPROVAL REQUEST LIST ITEM
// ======================================================================

export interface ApprovalRequestListItem {
  id: string;

  company_id: string;

  menu_id: string;

  entity_type: string;

  entity_id: string;

  requested_by:
    | string
    | null;

  menu_label?:
    | string
    | null;

  request_title?:
    | string
    | null;

  requester_name?:
    | string
    | null;

  status:
    ApprovalRequestStatus;

  workflow_mode:
    ApprovalWorkflowMode;

  current_step:
    number | null;

  metadata:
    Record<string, unknown>
    | null;

  total_steps: number;

  pending_steps: number;

  approved_steps: number;

  rejected_steps: number;

  created_at: string;

  updated_at: string;
}


// ======================================================================
// APPROVAL REQUEST STEP DETAIL
// ======================================================================

export interface ApprovalRequestStepDetail {
  id: string;

  request_id: string;

  company_id: string;

  company_role_id: string;

  role_name:
    | string
    | null;

  role_description:
    | string
    | null;

  step_order: number;

  status:
    ApprovalStepStatus;

  acted_by:
    | string
    | null;

  note:
    | string
    | null;

  acted_at:
    | string
    | null;

  created_at: string;

  updated_at: string;
}


// ======================================================================
// APPROVAL REQUEST DETAIL
// ======================================================================

export interface ApprovalRequestDetail {
  id: string;

  company_id: string;

  menu_id: string;

  menu_label?: string | null;

  menu_route?: string | null;

  requester_name?: string | null;

  request_title?: string | null;

  entity_type: string;

  entity_id: string;

  requested_by:
    | string
    | null;

  status:
    ApprovalRequestStatus;

  workflow_mode:
    ApprovalWorkflowMode;

  current_step:
    number | null;

  metadata:
    Record<string, unknown>
    | null;

  business_data?: Record<string, unknown> | null;

  created_at: string;

  updated_at: string;

  steps:
    ApprovalRequestStepDetail[];
}


// ======================================================================
// API ERROR
// ======================================================================

export interface ApprovalApiError {
  message?:
    | string
    | string[];

  statusCode?: number;

  error?: string;
}


// ======================================================================
// BASE URL
// ======================================================================

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ??
  "/api";


// ======================================================================
// ERROR HANDLER
// ======================================================================

async function parseApiError(
  response: Response,
): Promise<never> {

  let error:
    | ApprovalApiError
    | null =
    null;

  try {
    error =
      (await response.json()) as
        ApprovalApiError;
  } catch {
    // Response bukan JSON.
  }

  const message =
    Array.isArray(
      error?.message,
    )
      ? error.message.join(", ")
      : error?.message ??
        error?.error ??
        `Request gagal (${response.status}).`;

  throw new Error(
    message,
  );
}


// ======================================================================
// REQUEST HELPER
// ======================================================================

async function request<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {

  const response =
    await fetch(
      `${API_BASE_URL}${path}`,
      {
        ...options,

        headers: {
          "Content-Type":
            "application/json",

          ...(options?.headers ?? {}),
        },

        credentials:
          "include",
      },
    );

  if (!response.ok) {
    await parseApiError(
      response,
    );
  }

  return response.json() as
    Promise<T>;
}


// ======================================================================
// AUTHENTICATED CONTEXT
// ======================================================================

export async function getApprovalEngineContext(): Promise<ApprovalEngineContext> {
  return request<ApprovalEngineContext>(
    "/approval-engine/context",
    { method: "GET" },
  );
}


// ======================================================================
// GET CONFIGURATION
//
// GET /approval-engine/configuration
// ======================================================================

export async function getApprovalConfiguration(
  companyId: string,
  menuId: string,
): Promise<ApprovalConfiguration> {

  if (!companyId) {
    throw new Error(
      "Company ID wajib diisi.",
    );
  }

  if (!menuId) {
    throw new Error(
      "Menu ID wajib diisi.",
    );
  }

  const params =
    new URLSearchParams({
      menu_id:
        menuId,
    });

  return request<ApprovalConfiguration>(
    `/approval-engine/configuration?${params.toString()}`,
    {
      method:
        "GET",
    },
  );
}


// ======================================================================
// GET APPROVAL REQUESTS
//
// GET /approval-engine/requests
//
// Optional:
// ?status=PENDING
// Actor ditentukan backend dari sesi autentikasi.
// ======================================================================

export async function getApprovalRequests(
  companyId: string,
  options?: {
    status?:
      ApprovalRequestStatus;
  },
): Promise<ApprovalRequestListItem[]> {

  if (!companyId) {
    throw new Error(
      "Company ID wajib diisi.",
    );
  }

  const params = new URLSearchParams();

  if (
    options?.status
  ) {
    params.set(
      "status",
      options.status,
    );
  }

  const query = params.toString();

  return request<
    ApprovalRequestListItem[]
  >(
    `/approval-engine/requests${query ? `?${query}` : ""}`,
    {
      method:
        "GET",
    },
  );
}


// ======================================================================
// GET PENDING APPROVAL REQUESTS
//
// Shortcut untuk mengambil daftar permintaan Approval Engine.
//
// ======================================================================

export async function getPendingApprovalRequests(
  companyId: string,
): Promise<ApprovalRequestListItem[]> {

  return getApprovalRequests(
    companyId,
    {
      status:
        "PENDING",

    },
  );
}


// ======================================================================
// GET APPROVAL REQUEST DETAIL
//
// GET /approval-engine/request/:requestId
//
// Company context ditentukan backend dari sesi autentikasi.
// ======================================================================

export async function getApprovalRequest(
  requestId: string,
): Promise<ApprovalRequestDetail> {

  if (!requestId) {
    throw new Error(
      "Approval request ID wajib diisi.",
    );
  }

  return request<
    ApprovalRequestDetail
  >(
    `/approval-engine/request/${encodeURIComponent(
      requestId,
    )}`,
    {
      method:
        "GET",
    },
  );
}


// ======================================================================
// CHECK APPROVAL
//
// POST /approval-engine/check
// ======================================================================

export async function checkApproval(
  context: ApprovalRequestContext,
): Promise<ApprovalCheckResponse> {

  return request<ApprovalCheckResponse>(
    "/approval-engine/check",
    {
      method:
        "POST",

      body:
        JSON.stringify(
          context,
        ),
    },
  );
}


// ======================================================================
// START APPROVAL
//
// POST /approval-engine/start
// ======================================================================

export async function startApproval(
  context: ApprovalRequestContext,
): Promise<StartApprovalResponse> {

  return request<StartApprovalResponse>(
    "/approval-engine/start",
    {
      method:
        "POST",

      body:
        JSON.stringify(
          context,
        ),
    },
  );
}


// ======================================================================
// PROCESS APPROVAL
//
// POST /approval-engine/process
//
// APPROVE / REJECT
// ======================================================================

export async function processApproval(
  input: Pick<ProcessApprovalInput, "request_id" | "action" | "note">,
): Promise<ProcessApprovalResponse> {

  return request<ProcessApprovalResponse>(
    "/approval-engine/process",
    {
      method:
        "POST",

      body:
        JSON.stringify(
          input,
        ),
    },
  );
}


// ======================================================================
// APPROVE HELPER
// ======================================================================

export async function approveRequest(
  params: {
    request_id: string;

    note?: string | null;
  },
): Promise<ProcessApprovalResponse> {

  return processApproval({
    request_id:
      params.request_id,

    action:
      "APPROVE",

    note:
      params.note ??
      null,
  });
}


// ======================================================================
// REJECT HELPER
// ======================================================================

export async function rejectRequest(
  params: {
    request_id: string;

    note?: string | null;
  },
): Promise<ProcessApprovalResponse> {

  return processApproval({
    request_id:
      params.request_id,

    action:
      "REJECT",

    note:
      params.note ??
      null,
  });
}

