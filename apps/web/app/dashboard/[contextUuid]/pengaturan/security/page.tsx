//==================================================================
//apps\web\app\dashboard\[contextUuid]\pengaturan\security\page.tsx
//==================================================================
"use client";

import { useParams } from "next/navigation";
import { SecuritySettingsPage } from "@/shared/base-features/pengaturan/security";

export default function TenantSecuritySettingsRoute() {
  const params = useParams<{ contextUuid: string }>();
  const routeContextId = params.contextUuid;
  const contextId = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(routeContextId)
    ? routeContextId
    : undefined;
  return <SecuritySettingsPage
    scope="tenant"
    contextId={contextId}
    accessRulesHref={`/dashboard/${routeContextId}/pengaturan/access-rules`}
  />;
}
