//===========================================================================
// apps/api/src/modules/inventory/stock-opname/dto/create-stock-opname.dto.ts
//===========================================================================

import { Type } from "class-transformer";
import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from "class-validator";

import { CreateStockOpnameItemDto } from "./create-stock-opname-item.dto";

export class CreateStockOpnameDto {
  @IsOptional()
  @IsUUID()
  tenant_id?: string | null;

  @IsOptional()
  @IsUUID()
  unit_uuid?: string | null;

  @IsUUID()
  @IsNotEmpty()
  warehouse_id: string;

  @IsDateString()
  @IsNotEmpty()
  opname_date: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  status?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsUUID()
  created_by?: string | null;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateStockOpnameItemDto)
  items: CreateStockOpnameItemDto[];
}