//==================================================================
//apps\web\app\dashboard\[contextUuid]\rfq-center\negosiasi\page.tsx
//==================================================================

"use client";

import { useParams, useSearchParams } from "next/navigation";
import { AlertCircle, LoaderCircle } from "lucide-react";
import { useDashboard } from "@/app/dashboard/_core";
import { RFQNegotiationPage, RFQNegotiationsListPage } from "@/shared/base-features/rfq-center/negosiasi";

export default function TenantRFQNegotiationRoute() {
  const params = useParams<{ contextUuid: string }>();
  const searchParams = useSearchParams();
  const contextUuid = String(params?.contextUuid ?? "").trim();
  const rfqId = String(searchParams.get("rfqId") ?? "").trim();
  const offerId = String(searchParams.get("offerId") ?? "").trim();
  const { tenant, loading } = useDashboard();

  if (loading) return <main className="grid min-h-[35vh] place-items-center text-sm text-[var(--text-soft)]"><span><LoaderCircle size={17} className="mr-2 inline animate-spin text-[var(--brand-primary)]" />Memuat konteks tenant...</span></main>;
  if (!contextUuid || tenant?.id !== contextUuid) return <main className="mx-auto w-full max-w-3xl py-8" role="alert"><div className="flex gap-3 rounded-2xl border border-amber-500/25 bg-amber-500/5 p-5"><AlertCircle size={20} className="mt-0.5 shrink-0 text-amber-600" /><div><h1 className="font-semibold">Konteks tenant belum tersedia</h1><p className="mt-1 text-sm text-[var(--text-soft)]">Halaman ini hanya tersedia untuk tenant yang sedang aktif.</p></div></div></main>;

  if (!rfqId || !offerId) return <RFQNegotiationsListPage mode="TENANT" contextId={contextUuid} />;
  return <RFQNegotiationPage mode="TENANT" contextId={contextUuid} rfqId={rfqId} offerId={offerId} />;
}
