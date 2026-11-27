//==============================================
//apps\web\app\admin\settings\audit-log\page.tsx
//==============================================
"use client";

import { AuditLogPage } from "@/shared/base-features/pengaturan/audit-log";
import { useAdminSettingsModuleAccess } from "../hooks/useAdminSettingsModuleAccess";

export default function AdminAuditLogSettingsPage() {
  const access = useAdminSettingsModuleAccess();
  return <AuditLogPage mode="SYSTEM" access={access} backHref="/admin/settings" />;
}
