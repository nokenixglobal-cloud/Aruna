"use client";

import { use } from "react";
import { LoaderCircle } from "lucide-react";
import { useDashboard } from "@/app/dashboard/_core";
import { RFQCreatePage } from "@/shared/base-features/rfq-center";

export default function TenantRFQDraftEditRoute({ params }: { params: Promise<{ contextUuid: string; id: string }> }) {
  const { contextUuid, id } = use(params);
  const { tenant, loading } = useDashboard();
  if (loading) return <main className="grid min-h-[35vh] place-items-center text-sm text-[var(--text-soft)]"><LoaderCircle size={17} className="mr-2 animate-spin" />Memuat konteks tenant...</main>;
  if (!contextUuid || tenant?.id !== contextUuid) return null;
  return <RFQCreatePage mode="TENANT" tenantId={contextUuid} draftId={id} />;
}
