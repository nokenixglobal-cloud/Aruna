//==========================================================================
// apps\api\src\modules\inventory\stock-alerts\dto\create-stock-alert.dto.ts
//==========================================================================

import {
  IsInt,
  IsOptional,
  IsUUID,
  Min,
} from "class-validator";

import { Type } from "class-transformer";

export class CreateStockAlertDto {
  @IsOptional()
  @IsUUID()
  tenant_id?: string;

  @IsOptional()
  @IsUUID()
  unit_uuid?: string;

  @IsUUID()
  product_id: string;

  @IsOptional()
  @IsUUID()
  variant_id?: string;

  @IsUUID()
  warehouse_id: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Type(() => Number)
  min_qty?: number;
}

