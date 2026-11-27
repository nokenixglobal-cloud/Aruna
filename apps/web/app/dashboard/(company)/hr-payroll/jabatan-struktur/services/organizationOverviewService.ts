import type { OrganizationCompany, OrganizationJob, OrganizationPosition } from "../types";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

function unwrap<T>(payload: unknown): T {
  if (payload && typeof payload === "object" && "data" in payload) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

async function get<T>(path: string): Promise<T> {
  const response = await fetch(`${API}${path}`, { credentials: "include", cache: "no-store" });
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message = Array.isArray(payload?.message) ? payload.message.join(", ") : payload?.message;
    throw new Error(message || "Ringkasan organisasi gagal dimuat.");
  }
  return unwrap<T>(payload);
}

export async function fetchOrganizationOverview() {
  const [company, jobs, positions] = await Promise.all([
    get<OrganizationCompany>("/core/company/me"),
    get<OrganizationJob[]>("/company-hrd/jabatan"),
    get<OrganizationPosition[]>("/company-hrd/struktur-posisi"),
  ]);

  return {
    company,
    jobs: Array.isArray(jobs) ? jobs : [],
    positions: Array.isArray(positions) ? positions : [],
  };
}
