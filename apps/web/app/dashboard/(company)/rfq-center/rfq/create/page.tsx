//===============================================================
//apps\web\app\dashboard\(company)\rfq-center\rfq\create\page.tsx
//===============================================================

"use client";

import { AlertCircle, LoaderCircle } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useDashboard } from "@/app/dashboard/_core";
import { RFQCreatePage } from "@/shared/base-features/rfq-center";

export default function CompanyRFQCreateRoute() {
  const searchParams = useSearchParams();
  const draftId = String(searchParams.get("draftId") ?? "").trim() || undefined;
  const { company, user, loading } = useDashboard();
  const companyId = [
    company?.company_uuid,
    user?.company?.company_uuid,
    user?.company_uuid,
    user?.company_id,
  ].find((value): value is string => typeof value === "string" && value.trim().length > 0)?.trim();

  if (loading) {
    return (
      <main className="grid min-h-[40vh] place-items-center px-4" aria-live="polite">
        <div className="flex items-center gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--card)] px-5 py-4 text-sm text-[var(--text-soft)] shadow-sm">
          <LoaderCircle size={18} className="animate-spin text-[var(--brand-primary)]" />
          Memuat konteks company...
        </div>
      </main>
    );
  }

  if (!companyId) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6" role="alert">
        <div className="flex gap-3 rounded-2xl border border-amber-500/25 bg-amber-500/5 p-5 text-[var(--fg)]">
          <AlertCircle size={20} className="mt-0.5 shrink-0 text-amber-600" />
          <div>
            <h1 className="font-semibold">Konteks company belum tersedia</h1>
            <p className="mt-1 text-sm text-[var(--text-soft)]">
              Data company belum termuat untuk membuat RFQ. Muat ulang dashboard atau masuk kembali ke akun company.
            </p>
          </div>
        </div>
      </main>
    );
  }

  return <RFQCreatePage mode="COMPANY" companyId={companyId} draftId={draftId} />;
}
