// ------------------------------------------------------------------
// apps/api/src/master/pricing-bidang-usaha/dto/create-pricing.dto.ts
// ------------------------------------------------------------------

import {

  IsBoolean,

  IsIn,

  IsInt,

  IsNotEmpty,

  IsNumber,

  IsOptional,

  IsUUID,

  Min,

  Max,

} from "class-validator";

export class CreatePricingDto {

  @IsNotEmpty()

  @IsUUID()

  bidang_usaha_id: string;

  @IsOptional()

  @IsIn([
    "MONTHLY",
    "YEARLY",
  ])

  billing_cycle?: string;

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