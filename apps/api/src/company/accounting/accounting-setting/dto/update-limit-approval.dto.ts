//====================================================================================
// apps/api/src/company/accounting/accounting-setting/dto/update-limit-approval.dto.ts
//====================================================================================

import {
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
} from "class-validator";

export class UpdateLimitApprovalDto {
  @IsOptional()
  @IsUUID()
  role_id?: string;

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
