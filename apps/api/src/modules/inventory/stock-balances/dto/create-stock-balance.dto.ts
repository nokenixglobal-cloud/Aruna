//==============================================================================
// apps\api\src\modules\inventory\stock-balances\dto\create-stock-balance.dto.ts
//==============================================================================

import {
  IsInt,
  IsNumber,
  IsOptional,
  IsUUID,
  Min,
} from "class-validator";

import { Type } from "class-transformer";

export class CreateStockBalanceDto {
  //==========================================================================
  // INVENTORY REFERENCE
  //==========================================================================

  @IsUUID()
  product_id: string;

  @IsOptional()
  @IsUUID()
  variant_id?: string;

  @IsUUID()
  warehouse_id: string;

  //==========================================================================
  // SCOPE / OWNERSHIP
  //==========================================================================

  @IsOptional()
  @IsUUID()
  tenant_id?: string;

  @IsOptional()
  @IsUUID()
  unit_uuid?: string;

  @IsOptional()
  @IsUUID()
  company_id?: string;

  //==========================================================================
  // STOCK
  //==========================================================================

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  qty_on_hand?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  qty_reserved?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  qty_available?: number;
}
