//=======================================================================================
// apps/api/src/company/accounting/tax-types/dto/update-tax-type.dto.ts
//=======================================================================================

import {
  IsOptional,
  IsString,
  MaxLength,
  IsIn,
  IsBoolean,
  IsNumber,
  Min,
} from "class-validator";

export class UpdateTaxTypeDto {
  /* =========================================================
     CODE
  ========================================================= */

  @IsOptional()
  @IsString()
  @MaxLength(50)
  code?: string;

  /* =========================================================
     TAX CLASSIFICATION
  ========================================================= */

  @IsOptional()
  @IsString()
  @IsIn(["PPN", "PPh"])
  category?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  type?: string;

  /* =========================================================
     INFORMATION
  ========================================================= */

  @IsOptional()
  @IsString()
  @MaxLength(150)
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  /* =========================================================
     TAX RATE
  ========================================================= */

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 4 })
  @Min(0)
  rate?: number;

  /* =========================================================
     STATUS
  ========================================================= */

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}