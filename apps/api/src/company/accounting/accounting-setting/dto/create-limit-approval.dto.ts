//====================================================================================
// apps/api/src/company/accounting/accounting-setting/dto/create-limit-approval.dto.ts
//====================================================================================

import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
} from "class-validator";

export class CreateLimitApprovalDto {
  @IsUUID()
  @IsNotEmpty()
  role_id: string;

  @IsNumber()
  nominal: number;

  @IsOptional()
  @IsString()
  keterangan?: string;
}
