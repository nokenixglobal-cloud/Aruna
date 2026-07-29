//=============================================================
// D:\aruna\apps\api\src\settings\security\dto\audit-log.dto.ts
//=============================================================

export class CreateAuditLogDto {
  user_id?: string;
  tenant_id?: string;
  role_name?: string;
  action_type?: string;
  description?: string;
  ip_address?: string;
  user_agent?: string;
}

export class FilterAuditLogDto {
  start_date?: string;
  end_date?: string;
  user_id?: string;
  tenant_id?: string;
  role_name?: string;
  action_type?: string;
  keyword?: string;
  page?: number;
  limit?: number;
}
