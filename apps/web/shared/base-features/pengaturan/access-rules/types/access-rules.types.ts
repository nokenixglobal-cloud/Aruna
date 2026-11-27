export type AccessRulesMode = "SYSTEM" | "COMPANY" | "TENANT";

export interface AccessRulesPolicy {
  is_enabled: boolean;
  restricted_roles: string[];
  start_time: string;
  end_time: string;
  allow_mobile: boolean;
  allow_desktop: boolean;
  allowed_ips: string[];
}

export interface AccessRoleOption {
  value: string;
  label: string;
}

export interface AccessRulesPayload {
  rules: AccessRulesPolicy;
  role_options: AccessRoleOption[];
}
