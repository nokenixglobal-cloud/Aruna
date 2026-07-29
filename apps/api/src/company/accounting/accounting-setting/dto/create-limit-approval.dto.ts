//=============================================================================================
// D:\aruna\apps\api\src\company\accounting\accounting-setting\dto\create-limit-approval.dto.ts
//=============================================================================================

import { IsNumber, IsOptional, IsString } from "class-validator";

export class CreateLimitApprovalDto {
  @IsNumber()
  nominal: number;

  @IsOptional()
  @IsString()
  keterangan?: string;
}
