//======================================================================
//apps\web\app\dashboard\[contextUuid]\pengaturan\notifications\page.tsx
//======================================================================
"use client";

import { useParams } from "next/navigation";
import { NotificationSettingsPage } from "@/shared/base-features/pengaturan/notification-settings";

export default function TenantNotificationSettingsRoute() {
  const params = useParams<{ contextUuid: string }>();
  return <NotificationSettingsPage scope="tenant" contextId={params.contextUuid} />;
}
