//==================================================================
//apps\web\app\dashboard\[contextUuid]\pengaturan\audit-log\page.tsx
//==================================================================
"use client";

import { useParams } from "next/navigation";
import { AuditLogPage } from "@/shared/base-features/pengaturan/audit-log";

export default function TenantAuditLogPage() {
  const params = useParams<{ contextUuid: string }>();
  return <AuditLogPage mode="TENANT" contextId={params.contextUuid} />;
}
