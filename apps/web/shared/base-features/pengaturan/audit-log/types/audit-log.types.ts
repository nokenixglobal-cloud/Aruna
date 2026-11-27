//==============================================================================
//apps\web\shared\base-features\pengaturan\audit-log\types\audit-log.types.ts
//==============================================================================
export type AuditLogMode = "SYSTEM" | "COMPANY" | "TENANT";

export interface AuditLogEntry {
  id: string | number;
  actor_user_id?: string | null;
  actor_name: string;
  action: string;
  route: string;
  object_id?: string | null;
  scope_level?: string | null;
  province_id?: string | null;
  kabupaten_id?: string | null;
  province_name?: string | null;
  kabupaten_name?: string | null;
  http_status: number;
  ip_address?: string | null;
  user_agent?: string | null;
  occurred_at: string;
}

export interface AuditLogFilters {
  keyword?: string;
  from?: string;
  to?: string;
  page: number;
  limit: number;
}

export interface AuditLogResult {
  data: AuditLogEntry[];
  page: number;
  limit: number;
  total: number;
  summary: { successful: number; needs_review: number };
}
