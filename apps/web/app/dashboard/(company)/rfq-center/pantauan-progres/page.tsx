"use client";

import { AlertCircle, LoaderCircle } from "lucide-react";
import { useDashboard } from "@/app/dashboard/_core";
import { PantauanProgresPage } from "@/shared/base-features/rfq-center";

export default function CompanyPantauanProgresRoute() {
  const { company, user, loading } = useDashboard();
  const companyId = [company?.company_uuid, user?.company?.company_uuid, user?.company_uuid, user?.company_id]
    .find((value): value is string => typeof value === "string" && value.trim().length > 0)?.trim();

  if (loading) return <main className="grid min-h-[35vh] place-items-center text-sm text-[var(--text-soft)]"><LoaderCircle size={17} className="mr-2 inline animate-spin"/>Memuat konteks company...</main>;
  if (!companyId) return <main role="alert" className="rounded-2xl border border-amber-500/25 bg-amber-500/5 p-5"><div className="flex gap-3"><AlertCircle size={20} className="text-amber-600"/><div><h1 className="font-semibold">Konteks company belum tersedia</h1><p className="mt-1 text-sm text-[var(--text-soft)]">Masuk ke dashboard company untuk memantau progres RFQ.</p></div></div></main>;

  return <PantauanProgresPage mode="COMPANY" basePath="/dashboard/rfq-center/pantauan-progres"/>;
}
