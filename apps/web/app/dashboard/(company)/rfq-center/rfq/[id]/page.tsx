"use client";

import { useParams } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { useDashboard } from "@/app/dashboard/_core";
import RFQDraftPreviewPage from "@/shared/base-features/rfq-center/rfq-management/components/RFQDraftPreviewPage";

export default function CompanyRFQDraftPreviewRoute() {
  const params = useParams<{ id: string }>();
  const id = String(params?.id ?? "").trim();
  const { company, user, loading } = useDashboard();
  const companyId = [company?.company_uuid, user?.company?.company_uuid, user?.company_uuid, user?.company_id]
    .find((value): value is string => typeof value === "string" && value.trim())?.trim();
  if (loading) return <main className="grid min-h-[35vh] place-items-center text-sm text-[var(--text-soft)]"><LoaderCircle size={17} className="mr-2 animate-spin" />Memuat konteks company...</main>;
  if (!companyId || !id) return null;
  return <RFQDraftPreviewPage mode="COMPANY" contextId={companyId} rfqId={id} listHref="/dashboard/rfq-center/rfq" editHref={`/dashboard/rfq-center/rfq/create?draftId=${encodeURIComponent(id)}`} />;
}
