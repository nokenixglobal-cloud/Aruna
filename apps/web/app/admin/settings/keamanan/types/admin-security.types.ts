export interface AdminSecuritySession {
  session_id: string;
  admin_name: string;
  email?: string;
  user_agent?: string | null;
  ip_address?: string | null;
  created_at: string;
  last_seen_at: string;
  expires_at: string;
  is_current?: boolean;
  can_revoke?: boolean;
}

export interface AdminLoginActivity {
  id: number;
  admin_name: string;
  attempted_at: string;
  ip_address?: string | null;
  succeeded: boolean;
  email_snapshot?: string;
  failure_reason?: string | null;
  user_agent?: string | null;
}

export interface AdminSecurityOverview {
  sessions: AdminSecuritySession[];
  login_activity: AdminLoginActivity[];
  summary: {
    successful_logins: number;
    failed_logins: number;
  };
  pagination: {
    sessions: AdminSecurityPagination;
    login_activity: AdminSecurityPagination;
  };
}

export interface AdminSecurityPagination {
  page: number;
  limit: number;
  total: number;
  page_count: number;
}
