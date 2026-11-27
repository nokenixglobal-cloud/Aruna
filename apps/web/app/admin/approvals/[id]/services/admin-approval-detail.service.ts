//===========================================================================
//apps\web\app\admin\approvals\[id]\services\admin-approval-detail.service.ts
//===========================================================================

import { approvalsService } from "@/shared/base-features/approvals-center/legacy/services/approvals.service";
import type { ApprovalDetailResponse } from "@/shared/base-features/approvals-center/legacy/types/approval.types";
import type { AdminApprovalDetail, TenantApplication } from "../types/types";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

async function readResponse(response: Response, fallback: string) {
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const message = Array.isArray(body?.message) ? body.message.join(", ") : body?.message;
    throw new Error(message || fallback);
  }
  return body;
}

export async function loadAdminApprovalDetail(id: string): Promise<AdminApprovalDetail> {
  if (id.startsWith("tenant-")) {
    const tenantId = id.slice("tenant-".length);
    const response = await fetch(`${API}/admin/tenant-onboarding/${tenantId}`, {
      credentials: "include",
      cache: "no-store",
    });
    const body = await readResponse(response, "Detail pengajuan tenant gagal dimuat.");
    if (!body?.application) throw new Error("Pengajuan tenant tidak ditemukan.");
    return { kind: "tenant", application: body.application as TenantApplication };
  }

  const result = await approvalsService.getApproval(id);
  if (!result) throw new Error("Data approval tidak ditemukan.");

  const raw = result as any;
  const normalized: ApprovalDetailResponse = {
    ...raw,
    approval: raw.approval ?? raw,
    data: {
      ...(raw.data ?? {}),
      setup_application: raw.setup_application ?? raw.data?.setup_application ?? null,
      user_verification: raw.user_verification ?? raw.data?.user_verification ?? null,
      setup_user_phone: raw.setup_user_phone ?? raw.data?.setup_user_phone ?? null,
    },
  };

  if (normalized.approval.entity_type === "setup_draft_verification") {
    return { kind: "company_verification", detail: normalized };
  }
  return normalized.approval.entity_type === "setup_draft"
    ? { kind: "company", detail: normalized }
    : { kind: "other", detail: normalized };
}

export async function approveAdminApproval(id: string, detail: AdminApprovalDetail) {
  if (detail.kind === "tenant") {
    const response = await fetch(`${API}/admin/tenant-onboarding/${detail.application.id}/approve`, {
      method: "POST",
      credentials: "include",
    });
    await readResponse(response, "Gagal menyetujui pengajuan tenant.");
    return;
  }

  if (detail.kind === "company_verification") {
    const response = await fetch(`${API}/approvals/system/company-verification/${id}/approve`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    await readResponse(response, "Gagal menyetujui verifikasi Company.");
    return;
  }

  await approvalsService.approve(id);
}

export async function rejectAdminApproval(id: string, detail: AdminApprovalDetail, reason: string) {
  if (detail.kind === "tenant") {
    const response = await fetch(`${API}/admin/tenant-onboarding/${detail.application.id}/reject`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason }),
    });
    await readResponse(response, "Gagal menolak pengajuan tenant.");
    return;
  }

  if (detail.kind === "company_verification") {
    const response = await fetch(`${API}/approvals/system/company-verification/${id}/reject`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ note: reason }),
    });
    await readResponse(response, "Gagal menolak verifikasi Company.");
    return;
  }

  await approvalsService.reject(id, { note: reason });
}
