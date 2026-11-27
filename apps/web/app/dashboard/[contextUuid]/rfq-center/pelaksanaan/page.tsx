//====================================================================
//apps\web\app\dashboard\[contextUuid]\rfq-center\pelaksanaan\page.tsx
//====================================================================

"use client";

import { useParams } from "next/navigation";
import { AlertCircle, LoaderCircle } from "lucide-react";
import { useDashboard } from "@/app/dashboard/_core";
import { RFQExecutionPage } from "@/shared/base-features/rfq-center";

export default function TenantRFQExecutionRoute() {
  const params=useParams<{contextUuid:string}>();
  const contextUuid=String(params?.contextUuid??"").trim();
  const {tenant,loading}=useDashboard();
  if(loading)return <main className="grid min-h-[35vh] place-items-center text-sm text-[var(--text-soft)]"><LoaderCircle size={17} className="mr-2 inline animate-spin"/>Memuat konteks tenant...</main>;
  if(tenant?.id!==contextUuid)return <main role="alert" className="rounded-2xl border border-amber-500/25 bg-amber-500/5 p-5"><div className="flex gap-3"><AlertCircle size={20} className="text-amber-600"/><div><h1 className="font-semibold">Konteks tenant tidak ditemukan</h1><p className="mt-1 text-sm text-[var(--text-soft)]">Pilih tenant yang sesuai untuk mengakses pelaksanaan RFQ.</p></div></div></main>;
  return <RFQExecutionPage mode="TENANT" basePath={`/dashboard/${encodeURIComponent(contextUuid)}/rfq-center/pelaksanaan`}/>;
}
