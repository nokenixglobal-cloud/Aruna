//==============================================================================
// apps/api/src/modules/inventory/stock-history/dto/query-stock-history.dto.ts
//==============================================================================

import { Type } from 'class-transformer';
import {
  IsDateString,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
} from 'class-validator';

export const STOCK_HISTORY_SOURCES = [
  'STOCK_IN',
  'STOCK_OUT',
  'STOCK_OPNAME',
] as const;

export type StockHistorySource =
  (typeof STOCK_HISTORY_SOURCES)[number];

export class QueryStockHistoryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 20;

  @IsOptional()
  @IsUUID()
  tenant_id?: string | null;

  @IsOptional()
  @IsUUID()
  unit_uuid?: string | null;

  @IsOptional()
  @IsUUID()
  warehouse_id?: string;

  @IsOptional()
  @IsUUID()
  product_id?: string;

  @IsOptional()
  @IsUUID()
  variant_id?: string;

  @IsOptional()
  @IsIn(STOCK_HISTORY_SOURCES)
  source?: StockHistorySource;

  @IsOptional()
  @IsDateString()
  date_from?: string;

  @IsOptional()
  @IsDateString()
  date_to?: string;

  @IsOptional()
  @IsString()
  search?: string;
}
