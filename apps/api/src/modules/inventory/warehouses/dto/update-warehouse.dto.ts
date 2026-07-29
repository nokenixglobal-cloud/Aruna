//========================================================================
// D:\aruna\apps\api\src\modules\inventory\warehouses\dto\update-warehouse.dto.ts
//========================================================================

import {
  IsString,
  IsOptional,
  IsBoolean,
  IsUUID,
  IsNumber,
} from "class-validator";

import { Type } from "class-transformer";

export class UpdateWarehouseDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  code?: string;

  @IsOptional()
  @IsString()
  type?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  capacity?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  temperature?: number;

  @IsOptional()
  @IsUUID()
  product_unit_id?: string;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}