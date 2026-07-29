//============================================================
// D:\aruna\apps\api\src\settings\security\dto\sessions.dto.ts
//============================================================

export class CreateSessionDto {
  user_id: string;
  device_info?: string;
  ip_address?: string;
  location?: string;
}

export class EndSessionDto {
  session_id: number;
}

export class FilterSessionDto {
  user_id?: string;
}
