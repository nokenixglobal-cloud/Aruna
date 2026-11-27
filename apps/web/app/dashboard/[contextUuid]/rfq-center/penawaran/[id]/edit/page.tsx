//============================================================================
//apps\web\app\dashboard\[contextUuid]\rfq-center\penawaran\[id]\edit\page.tsx
//============================================================================

"use client";

import { useParams } from "next/navigation";
import { AlertCircle, LoaderCircle } from "lucide-react";
import { useDashboard } from "@/app/dashboard/_core";
import { RFQOfferSubmissionPage } from "@/shared/base-features/rfq-center";

export default function TenantRFQOfferEditRoute() {
  const params = useParams<{ contextUuid: string; id: string }>();
  const { tenant, loading } = useDashboard();
  const contextUuid = String(params?.contextUuid ?? "").trim();
  const bidderName = String(tenant?.name ?? "Tenant").trim() || "Tenant";
  const rfqId = String(params?.id ?? "").trim();

  if (loading) return <div className="grid min-h-[35vh] place-items-center text-sm text-[var(--text-soft)]"><span><LoaderCircle size={17} className="mr-2 inline animate-spin" />Memuat konteks tenant...</span></div>;
  if (!contextUuid || tenant?.id !== contextUuid) return <div role="alert" className="flex items-start gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-5 text-sm"><AlertCircle size={19} className="mt-0.5 shrink-0 text-amber-600" /><span>Konteks tenant tidak ditemukan untuk mengubah penawaran.</span></div>;

  return <RFQOfferSubmissionPage mode="TENANT" contextId={contextUuid} rfqId={rfqId} bidderName={bidderName} />;
}
