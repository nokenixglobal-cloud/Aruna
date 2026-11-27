//======================================================
// apps/api/src/master/pricing-addon/dto/update-pricing-addon.dto.ts
//======================================================

import {
  IsBoolean,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsUUID,
  Max,
  Min,
} from "class-validator";

export class UpdatePricingAddonDto {

  @IsOptional()
  @IsUUID()
  addon_module_id?: string;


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


  @IsOptional()
  @IsInt()
  @Min(0)
  final_price?: number;


  @IsOptional()
  @IsIn([
    "MONTHLY",
    "YEARLY",
  ])
  billing_cycle?:
    | "MONTHLY"
    | "YEARLY";


  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}