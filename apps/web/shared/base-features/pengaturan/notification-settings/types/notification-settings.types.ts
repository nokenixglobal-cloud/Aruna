//==============================================================================
//apps\web\shared\base-features\pengaturan\notification-settings\types\notification-settings.types.ts
//==============================================================================
export type NotificationSettingsScope = "company" | "tenant";

export type BusinessNotificationSourceKey =
  | "transaksi"
  | "chat"
  | "promo"
  | "system";

export interface BusinessNotificationSource {
  key: BusinessNotificationSourceKey;
  title: string;
  description: string;
  is_enabled: boolean;
  updated_at: string | null;
}

export interface BusinessNotificationSettingsResponse {
  scope: NotificationSettingsScope;
  data: BusinessNotificationSource[];
}
