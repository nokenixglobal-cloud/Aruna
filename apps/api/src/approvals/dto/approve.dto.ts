//==========================================
// apps\api\src\approvals\dto\approve.dto.ts
//==========================================

import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';

export enum ApprovalEntityType {
  SETUP_DRAFT = 'setup_draft',
  SETUP_DRAFT_VERIFICATION = 'setup_draft_verification',
  TENANT_ONBOARDING_REQUEST = 'tenant_onboarding_request',
}

export class ApproveDto {
  @IsEnum(ApprovalEntityType)
  entity_type: ApprovalEntityType;

  @IsUUID()
  entity_id: string;

  @IsOptional()
  @IsString()
  note?: string;
}
