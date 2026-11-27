//=====================================================================
// apps\api\src\core\onboarding-step\dto\create-onboarding-step.dto.ts
//=====================================================================

import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
} from "class-validator";

export class CreateOnboardingStepDto {

  @IsUUID()
  menu_id: string;

  @IsOptional()
  @IsString()
  company_type_kode?: string | null;

  @IsOptional()
  @IsUUID()
  bidang_usaha_id?: string | null;

  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string | null;

  @IsOptional()
  @IsInt()
  order_number?: number;

  @IsOptional()
  @IsBoolean()
  is_required?: boolean;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}