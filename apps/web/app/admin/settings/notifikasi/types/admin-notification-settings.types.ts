import type { AdminNotificationSoundType } from "../../../components/admin-notification-sound";

export type AdminNotificationSourceKey =
  | "approval"
  | "payment_received"
  | "unit_usaha"
  | "tenant_seller"
  | "tenant_company"
  | "company_addon";

export interface AdminNotificationSourceSetting {
  key: AdminNotificationSourceKey;
  title: string;
  description: string;
  is_enabled: boolean;
  updated_at?: string | null;
}

export interface AdminNotificationSettingsResponse {
  can_manage: boolean;
  notification_sound: {
    enabled: boolean;
    type: AdminNotificationSoundType;
  };
  data: AdminNotificationSourceSetting[];
}

