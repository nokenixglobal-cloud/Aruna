export type OrganizationUnit = {
  unit_uuid: string;
  unit_name: string;
};

export type OrganizationCompany = {
  company_name: string;
  units?: OrganizationUnit[];
};

export type OrganizationJob = {
  id: string;
  name: string;
  is_active?: boolean;
  approval_status?: "pending" | "approved" | "rejected" | null;
};

export type OrganizationPosition = {
  id: string;
  unit_id?: string | null;
  unit_usaha?: string | null;
  approval_status?: "pending" | "approved" | "rejected" | null;
  jabatan?: { id: string; name: string } | null;
};

export type OrganizationOverviewData = {
  company: OrganizationCompany;
  jobs: OrganizationJob[];
  positions: OrganizationPosition[];
};

export type PlacementSummary = {
  id: string;
  name: string;
  kind: "Kantor Pusat" | "Unit Usaha";
  positionCount: number;
  approvedCount: number;
  pendingCount: number;
  rejectedCount: number;
};

export type JobUsageSummary = {
  id: string;
  name: string;
  active: boolean;
  approvalStatus?: string | null;
  placementCount: number;
};
