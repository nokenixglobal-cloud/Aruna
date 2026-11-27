//================================================================================
// apps/api/src/modules/inventory/stock-opname/dto/create-stock-opname-item.dto.ts
//================================================================================

import { Type } from "class-transformer";
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from "class-validator";

export class CreateStockOpnameItemDto {
  @IsUUID()
  @IsNotEmpty()
  product_id: string;

  @IsOptional()
  @IsUUID()
  variant_id?: string | null;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  system_qty: number;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  counted_qty: number;

  @IsOptional()
  @IsString()
  notes?: string;
}