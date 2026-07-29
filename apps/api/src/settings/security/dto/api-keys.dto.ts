//============================================================
// D:\aruna\apps\api\src\settings\security\dto\api-keys.dto.ts
//============================================================

export class CreateApiKeyDto {
  user_id: string;
  tenant_id?: string;

  name: string;
  scopes: string[];            // ['read','finance','admin']
  scope_tenant?: string;       // 'global' atau 'restricted'

  expired_at?: string;
}

export class RevokeApiKeyDto {
  id: number;
}

export class ValidateApiKeyDto {
  api_key: string;
}
