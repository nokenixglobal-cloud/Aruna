// ============================================================================
// D:\aruna\apps\api\src\company\approval-config\dto\update-approval-config.dto.ts
// ============================================================================

import { IsUUID, IsBoolean, IsInt, IsOptional, IsIn } from "class-validator";

export class UpdateApprovalConfigDto {

  @IsUUID()
  menu_id: string;

  @IsOptional()
  @IsBoolean()
  need_approval?: boolean;

  @IsOptional()
  @IsInt()
  approval_level?: number;

  @IsOptional()
  @IsIn(["SEQ", "PAR"])
  workflow_mode?: string;

}