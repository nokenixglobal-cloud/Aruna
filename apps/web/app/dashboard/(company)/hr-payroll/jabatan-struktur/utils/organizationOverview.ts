import type { JobUsageSummary, OrganizationOverviewData, PlacementSummary } from "../types";

export function summarizePlacements(data: OrganizationOverviewData): PlacementSummary[] {
  const positionsByUnit = new Map<string, OrganizationOverviewData["positions"]>();
  for (const position of data.positions) {
    const key = position.unit_id || "__company__";
    positionsByUnit.set(key, [...(positionsByUnit.get(key) ?? []), position]);
  }

  const summarize = (id: string, name: string, kind: PlacementSummary["kind"], rows: OrganizationOverviewData["positions"]): PlacementSummary => ({
    id,
    name,
    kind,
    positionCount: rows.length,
    approvedCount: rows.filter((row) => row.approval_status === "approved").length,
    pendingCount: rows.filter((row) => row.approval_status === "pending").length,
    rejectedCount: rows.filter((row) => row.approval_status === "rejected").length,
  });

  const placements = [summarize("__company__", `${data.company.company_name || "Company"} · Kantor Pusat`, "Kantor Pusat", positionsByUnit.get("__company__") ?? [])];
  for (const unit of data.company.units ?? []) {
    placements.push(summarize(unit.unit_uuid, unit.unit_name, "Unit Usaha", positionsByUnit.get(unit.unit_uuid) ?? []));
  }

  const knownIds = new Set(["__company__", ...(data.company.units ?? []).map((unit) => unit.unit_uuid)]);
  for (const [unitId, rows] of positionsByUnit) {
    if (!knownIds.has(unitId)) {
      placements.push(summarize(unitId, rows[0]?.unit_usaha || "Unit tidak terdaftar", "Unit Usaha", rows));
    }
  }
  return placements;
}

export function summarizeJobUsage(data: OrganizationOverviewData): JobUsageSummary[] {
  const usage = new Map<string, number>();
  for (const position of data.positions) {
    const jobId = position.jabatan?.id;
    if (jobId) usage.set(jobId, (usage.get(jobId) ?? 0) + 1);
  }
  return data.jobs.map((job) => ({
    id: job.id,
    name: job.name,
    active: job.is_active !== false,
    approvalStatus: job.approval_status,
    placementCount: usage.get(job.id) ?? 0,
  }));
}

export function countOrganizationStatuses(data: OrganizationOverviewData) {
  return {
    jobs: data.jobs.length,
    positions: data.positions.length,
    approved: data.positions.filter((position) => position.approval_status === "approved").length,
    pending: data.positions.filter((position) => position.approval_status === "pending").length,
  };
}
