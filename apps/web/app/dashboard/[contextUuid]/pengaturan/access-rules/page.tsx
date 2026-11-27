//=====================================================================
//apps\web\app\dashboard\[contextUuid]\pengaturan\access-rules\page.tsx
//=====================================================================
"use client";

import { useParams } from "next/navigation";
import { AccessRulesPage } from "@/shared/base-features/pengaturan/access-rules";

export default function TenantAccessRulesRoute() {
  const params = useParams<{ contextUuid: string }>();
  const contextId = params.contextUuid;

  return (
    <AccessRulesPage
      mode="TENANT"
      contextId={contextId}
      backHref={`/dashboard/${contextId}/pengaturan/security`}
    />
  );
}
