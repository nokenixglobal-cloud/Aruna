//================================================================================
// apps\api\src\modules\inventory\stock-movements\dto\update-stock-movement.dto.ts
//================================================================================

import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
} from "class-validator";

import { Type } from "class-transformer";

import { MovementDirection } from "../../inventory/enums/movement-direction.enum";

export class UpdateStockMovementDto {
  //=======================================================================
  // OWNERSHIP
  //=======================================================================

  @IsOptional()
  @IsUUID()
  tenant_id?: string;

  @IsOptional()
  @IsUUID()
  unit_uuid?: string;

  //=======================================================================
  // INVENTORY REFERENCE
  //=======================================================================

  @IsOptional()
  @IsUUID()
  product_id?: string;

  @IsOptional()
  @IsUUID()
  variant_id?: string;

  @IsOptional()
  @IsUUID()
  warehouse_id?: string;

  //=======================================================================
  // MOVEMENT
  //=======================================================================

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  quantity?: number;

  @IsOptional()
  @IsEnum(MovementDirection)
  movement_direction?: MovementDirection;

  @IsOptional()
  @IsString()
  movement_reason?: string;

  @IsOptional()
  @IsString()
  movement_type?: string;

  //=======================================================================
  // STOCK SNAPSHOT
  //=======================================================================

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  qty_before?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  qty_after?: number;

  //=======================================================================
  // COST
  //=======================================================================

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  cost_price?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  cost_per_unit?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  total_cost?: number;

  //=======================================================================
  // REFERENCE
  //=======================================================================

  @IsOptional()
  @IsUUID()
  reference_id?: string;

  @IsOptional()
  @IsString()
  reference_type?: string;

  @IsOptional()
  @IsString()
  source?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsUUID()
  created_by?: string;
}

