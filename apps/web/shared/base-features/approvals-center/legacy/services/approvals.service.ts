// ============================================================
// apps\web\shared\base-features\approvals\services\approvals.service.ts
// ============================================================

import {
  ApprovalActionPayload,
  ApprovalDetailResponse,
  ApprovalFilters,
  ApprovalListResponse,
} from "../types/approval.types";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api";

class ApprovalsService {
  // ==========================================================
  // REQUEST
  // ==========================================================

private async request<T>(
  url: string,
  options?: RequestInit,
): Promise<T> {
  const response =
    await fetch(
      `${API_URL}${url}`,
      {
        credentials: "include",
        cache: "no-store",
        ...options,
      },
    );

  const raw =
    await response.text();

  let data: any = null;

  try {
    data =
      raw
        ? JSON.parse(raw)
        : null;
  } catch {
    data = raw;
  }

  if (!response.ok) {
    console.error(
      "[APPROVAL API ERROR]",
      `STATUS=${response.status}`,
      `STATUS_TEXT=${response.statusText}`,
      `URL=${API_URL}${url}`,
      `RESPONSE=${raw}`,
    );

    throw new Error(
      typeof data === "string"
        ? data
        : data?.message ||
          data?.error ||
          `Approval API error (${response.status})`,
    );
  }

  return data as T;
}

  // ==========================================================
  // LIST
  //
  // Tidak lagi mengirim scope.
  //
  // Backend menentukan approval berdasarkan:
  // - authenticated user
  // - permission
  // - company context
  // - approval.company_id
  // ==========================================================

  async getApprovals(
    filters: ApprovalFilters = {},
  ): Promise<ApprovalListResponse> {
    const params =
      new URLSearchParams();

    if (
      filters.status &&
      filters.status !== "all"
    ) {
      params.set(
        "status",
        filters.status,
      );
    }

    if (
      filters.entity_type &&
      filters.entity_type !== "all"
    ) {
      params.set(
        "entity_type",
        filters.entity_type,
      );
    }

    if (
      filters.search?.trim()
    ) {
      params.set(
        "search",
        filters.search.trim(),
      );
    }

    const query =
      params.toString();

    return this.request<ApprovalListResponse>(
      query
        ? `/approvals?${query}`
        : `/approvals`,
    );
  }

  // ==========================================================
  // DETAIL
  // ==========================================================

  async getApproval(
    id: string,
  ): Promise<ApprovalDetailResponse> {
    return this.request<ApprovalDetailResponse>(
      `/approvals/${id}`,
    );
  }

  // ==========================================================
  // APPROVE
  //
  // Tidak lagi mengirim scope.
  // Backend menentukan hak approval dari session/user
  // dan company context approval.
  // ==========================================================

  async approve(
    id: string,
    payload: ApprovalActionPayload = {},
  ) {
    return this.request(
      `/approvals/${id}/approve`,
      {
        method: "POST",

        headers: {
          "Content-Type":
            "application/json",
        },

        body: JSON.stringify(
          payload,
        ),
      },
    );
  }

  // ==========================================================
  // REJECT
  //
  // Tidak lagi mengirim scope.
  // ==========================================================

  async reject(
    id: string,
    payload: ApprovalActionPayload = {},
  ) {
    return this.request(
      `/approvals/${id}/reject`,
      {
        method: "POST",

        headers: {
          "Content-Type":
            "application/json",
        },

        body: JSON.stringify(
          payload,
        ),
      },
    );
  }
}

export const approvalsService =
  new ApprovalsService();