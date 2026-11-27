//====================================================================
// apps/web/app/dashboard/[contextUuid]/rfq-center/rfq/create/page.tsx
//====================================================================

"use client";

import { use } from "react";
import { useSearchParams } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { useDashboard } from "@/app/dashboard/_core";
import { RFQCreatePage } from "@/shared/base-features/rfq-center";

type TenantRFQCreateRouteProps = {
  params: Promise<{ contextUuid: string }>;
};

export default function TenantRFQCreateRoute({ params }: TenantRFQCreateRouteProps) {
  const { contextUuid } = use(params);
  const searchParams = useSearchParams();
  const draftId = String(searchParams.get("draftId") ?? "").trim() || undefined;
  const { tenant, loading } = useDashboard();

  if (loading) {
    return (
      <main className="grid min-h-[40vh] place-items-center px-4" aria-live="polite">
        <span className="flex items-center gap-2 text-sm text-[var(--text-soft)]">
          <LoaderCircle size={17} className="animate-spin text-[var(--brand-primary)]" />
          Memuat konteks tenant...
        </span>
      </main>
    );
  }

  if (!contextUuid || tenant?.id !== contextUuid) return null;

  return <RFQCreatePage mode="TENANT" tenantId={contextUuid} draftId={draftId} />;
}
