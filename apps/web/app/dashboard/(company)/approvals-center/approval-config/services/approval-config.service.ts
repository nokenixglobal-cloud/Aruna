// ======================================================================
// apps\web\app\dashboard\(company)\approvals-center\approval-config\services\approval-config.service.ts
// ======================================================================

import axios from "@/lib/axios";

import type {
  ApprovalConfig,
  ApprovalCompanyRole,
  ApprovalWorkflowStep,
  UpdateApprovalWorkflowStepPayload,
} from "../types/approval-config.types";


// ======================================================================
// WORKFLOW FORM PAYLOAD
// ======================================================================

type ApprovalWorkflowFormStepPayload = {
  role_ids?: string[];
  role_id?: string;
  step_order: number;
};


// ======================================================================
// UPDATE PAYLOAD
// ======================================================================

export type UpdateApprovalConfigPayload = {
  menu_id: string;
  need_approval: boolean;
  workflow_mode?: "SEQ" | "PAR";
  workflow_steps?:
    | UpdateApprovalWorkflowStepPayload[]
    | ApprovalWorkflowFormStepPayload[];
};


// ======================================================================
// API RESPONSE TYPES
// ======================================================================

type NestedResponse<T> = {
  data?: T | { data?: T };
};

type ApprovalConfigResponse =
  | ApprovalConfig[]
  | NestedResponse<ApprovalConfig[]>;

type ApprovalRoleResponse =
  | ApprovalCompanyRole[]
  | NestedResponse<ApprovalCompanyRole[]>;

type ApprovalWorkflowResponse =
  | ApprovalWorkflowStep[]
  | NestedResponse<ApprovalWorkflowStep[]>;


// ======================================================================
// GET APPROVAL CONFIG
// ======================================================================
//
// Backend:
// GET /company/:companyId/approval-config
//
// Backend bertanggung jawab menentukan:
// - COMPANY menu berdasarkan company_type
// - Shared Level 3 (level = 3, parent_id = NULL)
// - UNIT menu
// - support_approval
// - konfigurasi company
//
// FE hanya menerima dan menormalisasi response.
// ======================================================================

export async function getApprovalConfig(
  companyId: string,
): Promise<ApprovalConfig[]> {
  assertCompanyId(companyId);

  const response =
    await axios.get<ApprovalConfigResponse>(
      `/company/${companyId}/approval-config`,
      {
        withCredentials: true,
      },
    );

  return normalizeArrayResponse(
    response.data,
  );
}

export async function getApprovalAddonStatus(
  companyId: string,
): Promise<boolean> {
  assertCompanyId(companyId);
  const response = await axios.get<{ active?: boolean }>(
    `/company/${companyId}/approval-config/addon-status`,
    { withCredentials: true },
  );
  return response.data?.active === true;
}


// ======================================================================
// GET COMPANY ROLES
// ======================================================================
//
// Backend:
// GET /company/:companyId/approval-config/roles
// ======================================================================

export async function getCompanyRoles(
  companyId: string,
): Promise<ApprovalCompanyRole[]> {
  assertCompanyId(companyId);

  const response =
    await axios.get<ApprovalRoleResponse>(
      `/company/${companyId}/approval-config/roles`,
      {
        withCredentials: true,
      },
    );

  return normalizeArrayResponse(
    response.data,
  );
}


// ======================================================================
// GET WORKFLOW BY MENU
// ======================================================================
//
// Backend:
// GET /company/:companyId/approval-config/:menuId/workflow
// ======================================================================

export async function getApprovalWorkflow(
  companyId: string,
  menuId: string,
): Promise<ApprovalWorkflowStep[]> {
  assertCompanyId(companyId);

  if (!menuId) {
    throw new Error(
      "Menu ID wajib diisi.",
    );
  }

  const response =
    await axios.get<ApprovalWorkflowResponse>(
      `/company/${companyId}/approval-config/${menuId}/workflow`,
      {
        withCredentials: true,
      },
    );

  return normalizeArrayResponse(
    response.data,
  );
}


// ======================================================================
// UPDATE APPROVAL CONFIG
// ======================================================================
//
// UI:
//   role_ids: ["A", "B"]
//
// Backend:
//   role_id + step_order
//
// SEQ:
//   Step 1 → Role A
//   Step 2 → Role B
//
// PAR:
//   Step 1 → Role A
//   Step 1 → Role B
// ======================================================================

export async function updateApprovalConfig(
  companyId: string,
  payload: UpdateApprovalConfigPayload,
): Promise<ApprovalConfig> {
  assertCompanyId(companyId);

  if (!payload?.menu_id) {
    throw new Error(
      "Menu ID wajib diisi.",
    );
  }

  if (
    typeof payload.need_approval !==
    "boolean"
  ) {
    throw new Error(
      "need_approval wajib berupa boolean.",
    );
  }

  const workflowMode =
    payload.workflow_mode ?? "SEQ";

  if (
    workflowMode !== "SEQ" &&
    workflowMode !== "PAR"
  ) {
    throw new Error(
      "Workflow mode harus SEQ atau PAR.",
    );
  }

  const workflowSteps =
    normalizeWorkflowPayload(
      payload.workflow_steps,
      workflowMode,
      payload.need_approval,
    );

  const requestPayload = {
    menu_id: payload.menu_id,
    need_approval:
      payload.need_approval,
    workflow_mode: workflowMode,
    workflow_steps: workflowSteps,
  };

  const response =
    await axios.put(
      `/company/${companyId}/approval-config`,
      requestPayload,
      {
        withCredentials: true,
      },
    );

  return normalizeSingleConfigResponse(
    response.data,
  );
}


// ======================================================================
// NORMALIZE WORKFLOW PAYLOAD
// ======================================================================
//
// UI:
//   {
//     role_ids: ["A", "B"],
//     step_order: 1
//   }
//
// Backend:
//   [
//     { role_id: "A", step_order: 1 },
//     { role_id: "B", step_order: 1 }
//   ]
// ======================================================================

function normalizeWorkflowPayload(
  steps:
    | UpdateApprovalWorkflowStepPayload[]
    | ApprovalWorkflowFormStepPayload[]
    | undefined,
  workflowMode: "SEQ" | "PAR",
  needApproval: boolean,
): UpdateApprovalWorkflowStepPayload[] {
  if (!needApproval || !Array.isArray(steps)) {
    return [];
  }

  const result: UpdateApprovalWorkflowStepPayload[] =
    [];

  // --------------------------------------------------------------------
  // SEQUENTIAL
  // --------------------------------------------------------------------

  if (workflowMode === "SEQ") {
    for (const step of steps) {
      const stepOrder =
        Number(step.step_order);

      if (
        !Number.isInteger(stepOrder) ||
        stepOrder < 1
      ) {
        continue;
      }

      for (const roleId of getRoleIdsFromStep(step)) {
        result.push({
          role_id: roleId,
          step_order: stepOrder,
        });
      }
    }

    return sortWorkflowPayload(result);
  }

  // --------------------------------------------------------------------
  // PARALLEL
  //
  // Semua role ditempatkan pada step 1.
  // --------------------------------------------------------------------

  const roleIds = new Set<string>();

  for (const step of steps) {
    for (const roleId of getRoleIdsFromStep(step)) {
      roleIds.add(roleId);
    }
  }

  return Array.from(roleIds).map(
    (roleId) => ({
      role_id: roleId,
      step_order: 1,
    }),
  );
}


// ======================================================================
// GET ROLE IDS FROM STEP
// ======================================================================

function getRoleIdsFromStep(
  step:
    | UpdateApprovalWorkflowStepPayload
    | ApprovalWorkflowFormStepPayload,
): string[] {
  const roleIds: string[] = [];

  // --------------------------------------------------------------------
  // UI FORMAT
  // --------------------------------------------------------------------

  if (
    Array.isArray(
      (step as ApprovalWorkflowFormStepPayload)
        .role_ids,
    )
  ) {
    for (const roleId of
      (step as ApprovalWorkflowFormStepPayload)
        .role_ids ?? []) {
      if (typeof roleId !== "string") {
        continue;
      }

      const normalized =
        roleId.trim();

      if (normalized) {
        roleIds.push(normalized);
      }
    }
  }

  // --------------------------------------------------------------------
  // BACKEND / LEGACY FORMAT
  // --------------------------------------------------------------------

  const roleId =
    (step as UpdateApprovalWorkflowStepPayload)
      .role_id;

  if (typeof roleId === "string") {
    const normalized =
      roleId.trim();

    if (normalized) {
      roleIds.push(normalized);
    }
  }

  return Array.from(
    new Set(roleIds),
  );
}


// ======================================================================
// SORT WORKFLOW PAYLOAD
// ======================================================================

function sortWorkflowPayload(
  steps: UpdateApprovalWorkflowStepPayload[],
): UpdateApprovalWorkflowStepPayload[] {
  return [...steps].sort(
    (a, b) =>
      a.step_order !== b.step_order
        ? a.step_order - b.step_order
        : a.role_id.localeCompare(
            b.role_id,
          ),
  );
}


// ======================================================================
// NORMALIZE ARRAY RESPONSE
// ======================================================================
//
// Mendukung:
//
// 1. [...]
// 2. { data: [...] }
// 3. { data: { data: [...] } }
// ======================================================================

function normalizeArrayResponse<T>(
  responseData:
    | T[]
    | NestedResponse<T[]>,
): T[] {
  if (Array.isArray(responseData)) {
    return responseData;
  }

  const data =
    responseData?.data;

  if (Array.isArray(data)) {
    return data;
  }

  if (
    data &&
    typeof data === "object" &&
    !Array.isArray(data) &&
    Array.isArray(data.data)
  ) {
    return data.data;
  }

  return [];
}


// ======================================================================
// NORMALIZE SINGLE CONFIG RESPONSE
// ======================================================================
//
// Mendukung:
//
// 1. ApprovalConfig
// 2. { data: ApprovalConfig }
// 3. { data: { data: ApprovalConfig } }
// ======================================================================

function normalizeSingleConfigResponse(
  responseData: unknown,
): ApprovalConfig {
  if (
    !responseData ||
    typeof responseData !== "object" ||
    Array.isArray(responseData)
  ) {
    throw new Error(
      "Response konfigurasi approval tidak valid.",
    );
  }

  const value =
    responseData as Record<
      string,
      unknown
    >;

  const data = value.data;

  if (
    data &&
    typeof data === "object" &&
    !Array.isArray(data)
  ) {
    const nested =
      data as Record<
        string,
        unknown
      >;

    if (
      nested.data &&
      typeof nested.data === "object" &&
      !Array.isArray(nested.data)
    ) {
      return nested.data as ApprovalConfig;
    }

    return data as ApprovalConfig;
  }

  return value as ApprovalConfig;
}


// ======================================================================
// VALIDATE COMPANY ID
// ======================================================================

function assertCompanyId(
  companyId: string,
): void {
  if (!companyId) {
    throw new Error(
      "Company ID wajib diisi.",
    );
  }
}

