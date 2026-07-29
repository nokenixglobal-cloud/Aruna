// -----------------------------------------------------------------------
// D:\aruna\apps\api\src\system\settings\pricing\dto\update-pricing.dto.ts
// -----------------------------------------------------------------------

import {
  IsBoolean,
  IsInt,
  IsNumber,
  IsOptional,
  Min,
  Max,
} from 'class-validator';

export class UpdatePricingDto {
  @IsOptional()
  @IsInt()
  @Min(0)
  price?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  discount_rp?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  discount_pct?: number;

  // dihitung otomatis oleh service
  @IsOptional()
  @IsInt()
  @Min(0)
  final_price?: number;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}
