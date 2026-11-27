"use client";

import { use } from "react";
import { LoaderCircle } from "lucide-react";
import { useDashboard } from "@/app/dashboard/_core";
import RFQDraftPreviewPage from "@/shared/base-features/rfq-center/rfq-management/components/RFQDraftPreviewPage";

export default function TenantRFQDraftPreviewRoute({ params }: { params: Promise<{ contextUuid: string; id: string }> }) {
  const { contextUuid, id } = use(params);
  const { tenant, loading } = useDashboard();
  if (loading) return <main className="grid min-h-[35vh] place-items-center text-sm text-[var(--text-soft)]"><LoaderCircle size={17} className="mr-2 animate-spin" />Memuat konteks tenant...</main>;
  if (!contextUuid || tenant?.id !== contextUuid) return null;
  return <RFQDraftPreviewPage mode="TENANT" contextId={contextUuid} rfqId={id} listHref={`/dashboard/${encodeURIComponent(contextUuid)}/rfq-center/rfq-center`} editHref={`/dashboard/${encodeURIComponent(contextUuid)}/rfq-center/rfq/create?draftId=${encodeURIComponent(id)}`} />;
}
