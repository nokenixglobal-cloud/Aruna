//=========================================================================
//apps\web\app\dashboard\[contextUuid]\rfq-center\pelaksanaan\[id]\page.tsx
//=========================================================================
"use client";

import { useParams } from "next/navigation";
import { RFQExecutionPage } from "@/shared/base-features/rfq-center";

export default function TenantRFQExecutionDetailRoute() {
  const params=useParams<{contextUuid:string;id:string}>();
  const contextUuid=String(params?.contextUuid??"").trim();
  return <RFQExecutionPage mode="TENANT" basePath={`/dashboard/${encodeURIComponent(contextUuid)}/rfq-center/pelaksanaan`} executionId={String(params?.id??"")}/>;
}
