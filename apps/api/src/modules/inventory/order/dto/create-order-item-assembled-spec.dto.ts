//======================================================================
// apps/api/src/modules/inventory/order/dto/create-order-item-assembled-spec.dto.ts
//======================================================================

import {
  IsArray,
  IsNumber,
  IsOptional,
  Min,
} from "class-validator";

export class CreateOrderItemAssembledSpecDto {
  //====================================================================
  // MATERIALS
  //====================================================================

  @IsArray()
  materials: any[];

  //====================================================================
  // COST
  //====================================================================

  @IsOptional()
  @IsNumber()
  @Min(0)
  overhead?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  labor?: number;

  @IsOptional()
  @IsNumber()
  profit?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  subtotal_material?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  total_price?: number;
}