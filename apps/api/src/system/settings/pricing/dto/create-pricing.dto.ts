// -----------------------------------------------------------------------
// D:\aruna\apps\api\src\system\settings\pricing\dto\create-pricing.dto.ts
// -----------------------------------------------------------------------

import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  Max,
} from 'class-validator';

export class CreatePricingDto {
  @IsNotEmpty()
  @IsString()
  bidang_usaha_kode: string;

  @IsInt()
  @Min(0)
  price: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  discount_rp?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  discount_pct?: number;

  // dihitung backend
  @IsOptional()
  @IsInt()
  @Min(0)
  final_price?: number;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}
