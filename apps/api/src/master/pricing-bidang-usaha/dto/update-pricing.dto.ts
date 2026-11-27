// -----------------------------------------------------------------------
// apps/api/src/master/pricing-bidang-usaha/dto/update-pricing.dto.ts
// -----------------------------------------------------------------------

import {

  IsBoolean,

  IsIn,

  IsInt,

  IsNumber,

  IsOptional,

  IsUUID,

  Min,

  Max,

} from "class-validator";

export class UpdatePricingDto {

  @IsOptional()

  @IsUUID()

  bidang_usaha_id?: string;

  @IsOptional()

  @IsIn([
    "MONTHLY",
    "YEARLY",
  ])

  billing_cycle?: string;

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