//================================================================
// D:\aruna\apps\api\src\settings\security\dto\legal-policy.dto.ts
//================================================================

export class UpdateLegalPolicyDto {
  version?: string;
  is_published?: boolean;

  tos?: string;
  privacy_policy?: string;
  data_policy?: string;
  cookie_policy?: string;

  updated_by?: string;
}

export class GetLegalPolicyDto {
  version?: string;
}
