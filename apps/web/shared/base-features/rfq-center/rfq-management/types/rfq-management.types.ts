//=====================================================================================
//apps\web\shared\base-features\rfq-center\rfq-management\types\rfq-management.types.ts
//=====================================================================================

export type RFQManagementPageProps =
  | { mode: "COMPANY"; companyId: string }
  | { mode: "TENANT"; tenantId: string };

export type ManagedRFQStatus = "draft" | "published" | "closed";
export type RFQManagementFilter = "all" | ManagedRFQStatus;

export type ManagedRFQ = {
  id: string;
  code: string;
  title: string;
  description: string;
  status: ManagedRFQStatus;
  statusLabel: string;
  statusColor: "gray" | "blue" | "emerald";
  type: string;
  offers: number;
  estimatedBudget: number | null;
  deadline: string;
  updated: string;
  city: string;
  requestingUnitName: string;
  coverImageUrl: string;
  coverImageName: string;
};

