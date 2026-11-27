//===================================================
//apps\api\src\marketplace\cart\dto\add-to-cart.dto.ts
//===================================================

import {
  IsIn,
  IsInt,
  IsNumber,
  IsObject,
  IsOptional,
  IsUUID,
  Min,
} from "class-validator";

export class AddToCartDto {
  @IsOptional()
  @IsIn(["product", "assembled"])
  product_type?: "product" | "assembled";

  @IsOptional()
  @IsUUID()
  product_id?: string;

  @IsOptional()
  @IsUUID()
  product_variant_id?: string;

  @IsOptional()
  @IsUUID()
  assembled_id?: string;

  @IsOptional()
  @IsObject()
  assembled_spec?: Record<string, any>;

  @IsInt()
  @Min(1)
  qty: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  price: number;
}
