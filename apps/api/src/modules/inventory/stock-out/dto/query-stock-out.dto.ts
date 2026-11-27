//===================================================================
// apps\api\src\modules\inventory\stock-out\dto\query-stock-out.dto.ts
//===================================================================

import { Type } from 'class-transformer';

import {
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';

export class QueryStockOutDto {
  // =================================================================
  // PAGINATION
  // =================================================================

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 20;

  // =================================================================
  // SCOPE
  // =================================================================

  @IsOptional()
  @IsUUID()
  tenant_id?: string | null;

  @IsOptional()
  @IsUUID()
  unit_uuid?: string | null;

  // =================================================================
  // INVENTORY FILTER
  // =================================================================

  @IsOptional()
  @IsUUID()
  product_id?: string;

  @IsOptional()
  @IsUUID()
  variant_id?: string;

  @IsOptional()
  @IsUUID()
  warehouse_id?: string;

  // =================================================================
  // STOCK OUT FILTER
  // =================================================================

  @IsOptional()
  @IsString()
  reference_number?: string;

  @IsOptional()
  @IsString()
  reason?: string;

  // =================================================================
  // DATE FILTER
  // =================================================================

  @IsOptional()
  @IsDateString()
  date_from?: string;

  @IsOptional()
  @IsDateString()
  date_to?: string;

  // =================================================================
  // SEARCH
  // =================================================================

  @IsOptional()
  @IsString()
  search?: string;
}