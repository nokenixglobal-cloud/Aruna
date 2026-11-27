//=======================================================================================
// apps/api/src/company/accounting/tax-types/dto/create-tax-type.dto.ts
//=======================================================================================

import {
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  IsIn,
  IsNumber,
  Min,
} from "class-validator";

export class CreateTaxTypeDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(50)
  code: string;

  @IsNotEmpty()
  @IsString()
  @IsIn(["PPN", "PPh"])
  category: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(50)
  type: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(150)
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsNotEmpty()
  @IsNumber({ maxDecimalPlaces: 4 })
  @Min(0)
  rate: number;

  @IsOptional()
  is_active?: boolean;
}