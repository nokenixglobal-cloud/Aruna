//=========================================================================
//apps\web\shared\base-features\pengaturan\security\types\security.types.ts
//=========================================================================
export type BusinessSecurityScope = "tenant" | "company";

export interface BusinessSecuritySession {
  session_id: string;
  user_id: string;
  user_name: string;
  email: string;
  created_at: string;
  last_seen_at: string;
  expires_at: string;
  ip_address?: string | null;
  user_agent?: string | null;
  is_current: boolean;
  can_revoke: boolean;
}

export interface BusinessLoginActivity {
  id: number;
  user_name: string;
  email_snapshot: string;
  succeeded: boolean;
  failure_reason?: string | null;
  attempted_at: string;
  ip_address?: string | null;
  user_agent?: string | null;
}

export interface SecurityPagination {
  page: number;
  limit: number;
  total: number;
  page_count: number;
}

export interface BusinessSecurityOverview {
  sessions: BusinessSecuritySession[];
  login_activity: BusinessLoginActivity[];
  summary: { successful_logins: number; failed_logins: number };
  pagination: { sessions: SecurityPagination; login_activity: SecurityPagination };
}
