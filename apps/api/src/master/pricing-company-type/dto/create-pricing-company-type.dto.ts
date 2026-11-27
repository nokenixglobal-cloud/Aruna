import { IsBoolean, IsIn, IsInt, IsNotEmpty, IsNumber, IsOptional, IsUUID, Max, Min } from "class-validator";

export class CreatePricingCompanyTypeDto {
  @IsNotEmpty()
  @IsUUID()
  company_type_id!: string;

  @IsIn(["MONTHLY", "YEARLY"])
  billing_cycle!: "MONTHLY" | "YEARLY";

  @IsInt()
  @Min(0)
  price!: number;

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
  @IsBoolean()
  is_active?: boolean;
}
