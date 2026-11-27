//==========================================================================
//apps\web\app\dashboard\(company)\rfq-center\penawaran\[id]\edit\page.tsx
//==========================================================================
"use client";

import { useParams } from "next/navigation";
import { AlertCircle, LoaderCircle } from "lucide-react";
import { useDashboard } from "@/app/dashboard/_core";
import { RFQOfferSubmissionPage } from "@/shared/base-features/rfq-center";

export default function CompanyRFQOfferEditRoute() {
  const params = useParams<{ id: string }>();
  const { company, user, loading } = useDashboard();
  const contextId = [company?.company_uuid, user?.company?.company_uuid, user?.company_uuid, user?.company_id]
    .find((value): value is string => typeof value === "string" && value.trim().length > 0)?.trim() ?? "";
  const bidderName = [company?.company_name, user?.company?.company_name, user?.nama]
    .find((value): value is string => typeof value === "string" && value.trim().length > 0)?.trim() ?? "Company";
  const rfqId = String(params?.id ?? "").trim();

  if (loading) return <div className="grid min-h-[35vh] place-items-center text-sm text-[var(--text-soft)]"><span><LoaderCircle size={17} className="mr-2 inline animate-spin" />Memuat konteks company...</span></div>;
  if (!contextId) return <div role="alert" className="flex items-start gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-5 text-sm"><AlertCircle size={19} className="mt-0.5 shrink-0 text-amber-600" /><span>Akun ini belum memiliki konteks company untuk mengubah penawaran.</span></div>;

  return <RFQOfferSubmissionPage mode="COMPANY" contextId={contextId} rfqId={rfqId} bidderName={bidderName} />;
}
