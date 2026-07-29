//=============================================================================================
// D:\aruna\apps\api\src\company\accounting\accounting-setting\dto\update-limit-approval.dto.ts
//=============================================================================================

import { IsOptional, IsNumber, IsString, IsBoolean } from "class-validator";

export class UpdateLimitApprovalDto {
  @IsOptional()
  @IsNumber()
  nominal?: number;

  @IsOptional()
  @IsString()
  keterangan?: string;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}
