export type AdminDataRetentionKey = "audit_log" | "login_activity" | "admin_sessions" | "notification_reads";

export interface AdminDataRetentionPolicy {
  key: AdminDataRetentionKey;
  title: string;
  description: string;
  retention_days: number;
  updated_at: string | null;
}

export interface AdminDataRetentionResponse {
  can_manage: boolean;
  minimum_days: number;
  maximum_days: number;
  cleanup_schedule: string;
  data: AdminDataRetentionPolicy[];
}
