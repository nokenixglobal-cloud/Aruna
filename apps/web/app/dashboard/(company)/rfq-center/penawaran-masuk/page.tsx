//====================================================================
//apps\web\app\dashboard\(company)\rfq-center\penawaran-masuk\page.tsx
//====================================================================
"use client";

import { useDashboard } from "@/app/dashboard/_core";
import { AlertCircle, LoaderCircle } from "lucide-react";
import { IncomingOffersInboxPage } from "@/shared/base-features/rfq-center/penawaran-masuk";

export default function CompanyIncomingOffersInboxRoute() {
  const { company, user, loading } = useDashboard();
  const companyId = [company?.company_uuid, user?.company?.company_uuid, user?.company_uuid, user?.company_id]
    .find((value): value is string => typeof value === "string" && value.trim().length > 0)?.trim();

  if (loading) return <main className="grid min-h-[35vh] place-items-center text-sm text-[var(--text-soft)]"><span><LoaderCircle size={17} className="mr-2 inline animate-spin text-[var(--brand-primary)]"/>Memuat konteks company...</span></main>;
  if (!companyId) return <main className="mx-auto w-full max-w-3xl py-8" role="alert"><div className="flex gap-3 rounded-2xl border border-amber-500/25 bg-amber-500/5 p-5"><AlertCircle size={20} className="mt-0.5 shrink-0 text-amber-600"/><div><h1 className="font-semibold">Konteks company tidak ditemukan</h1><p className="mt-1 text-sm text-[var(--text-soft)]">Buka menu ini dari dashboard company yang aktif.</p></div></div></main>;
  return <IncomingOffersInboxPage mode="COMPANY" contextId={companyId}/>;
}
