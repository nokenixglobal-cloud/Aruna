//=======================================================================================
//apps\web\shared\base-features\rfq-center\rfq-marketplace\types\rfq-marketplace.types.ts
//=======================================================================================

export type RFQMarketplaceMode = "COMPANY" | "TENANT";

export type PublicRFQRecord = Record<string, any>;

export type RFQMarketplaceAccessUser = {
  company_id?: string | null;
  tenant_id?: string | null;
  roles?: Array<{ name?: string | null; scope?: string | null; scope_code?: string | null; source?: string | null; company_id?: string | null }>;
};

export type PublicRFQUser = RFQMarketplaceAccessUser & Record<string, any>;

export type PublicRFQMarketplaceState = {
  rfqs: PublicRFQRecord[];
  followedRfqIds: string[];
  loading: boolean;
  error: string;
  loginRequired: boolean;
  accessDenied: boolean;
};
