//================================================================
//apps\web\app\dashboard\[contextUuid]\rfq-center\selesai\page.tsx
//================================================================

"use client";

import { useParams } from "next/navigation";
import { RFQExecutionPage } from "@/shared/base-features/rfq-center";

export default function TenantRFQCompletedRoute() {
  const params = useParams<{ contextUuid: string }>();
  const contextUuid = String(params?.contextUuid ?? "").trim();
  return <RFQExecutionPage mode="TENANT" basePath={`/dashboard/${encodeURIComponent(contextUuid)}/rfq-center/pelaksanaan`} completedOnly />;
}
