import type { AdminNotificationSourceKey } from "../types/admin-notification-settings.types";

export const ADMIN_NOTIFICATION_SOURCE_LABELS: Record<AdminNotificationSourceKey, string> = {
  approval: "Approval",
  payment_received: "Penerimaan",
  unit_usaha: "Unit Usaha",
  tenant_seller: "Tenant Seller",
  tenant_company: "Company",
  company_addon: "Add-on Company",
};

export function formatNotificationSettingDate(value?: string | null): string {
  if (!value) return "Belum pernah diubah";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Belum pernah diubah"
    : date.toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
}
