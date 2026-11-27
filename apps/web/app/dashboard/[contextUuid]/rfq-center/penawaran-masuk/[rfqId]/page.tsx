//================================================================================
//apps\web\app\dashboard\[contextUuid]\rfq-center\penawaran-masuk\[rfqId]\page.tsx
//================================================================================
"use client";

import { useParams } from "next/navigation";
import { AlertCircle, LoaderCircle } from "lucide-react";
import { useDashboard } from "@/app/dashboard/_core";
import { IncomingOffersPage } from "@/shared/base-features/rfq-center/penawaran-masuk";

export default function TenantIncomingOffersRoute() {
  const params = useParams<{ contextUuid: string; rfqId: string }>();
  const contextUuid = String(params?.contextUuid ?? "").trim();
  const rfqId = String(params?.rfqId ?? "").trim();
  const { tenant, loading } = useDashboard();

  if (loading) return <main className="grid min-h-[35vh] place-items-center text-sm text-[var(--text-soft)]"><span><LoaderCircle size={17} className="mr-2 inline animate-spin text-[var(--brand-primary)]" />Memuat konteks tenant...</span></main>;
  if (!contextUuid || tenant?.id !== contextUuid || !rfqId) return <main className="mx-auto w-full max-w-3xl py-8" role="alert"><div className="flex gap-3 rounded-2xl border border-amber-500/25 bg-amber-500/5 p-5"><AlertCircle size={20} className="mt-0.5 shrink-0 text-amber-600" /><div><h1 className="font-semibold">Konteks tenant atau RFQ belum tersedia</h1><p className="mt-1 text-sm text-[var(--text-soft)]">Halaman ini hanya tersedia untuk tenant aktif dengan tautan RFQ yang valid.</p></div></div></main>;
  return <IncomingOffersPage mode="TENANT" contextId={contextUuid} rfqId={rfqId} />;
}
