//======================================================================
// D:\aruna\apps\api\src\modules\production\population\dto\create-daily-log.dto.ts
//======================================================================

import {
  IsUUID,
  IsOptional,
  IsNumber,
  IsDateString,
  IsString,
} from 'class-validator';

export class CreateDailyLogDto {
  @IsUUID()
  batch_id: string;

  @IsUUID()
  unit_uuid: string;

  @IsDateString()
  log_date: string;

  @IsOptional()
  @IsNumber()
  alive_qty?: number;

  @IsOptional()
  @IsNumber()
  dead_qty?: number;

  @IsOptional()
  @IsNumber()
  culled_qty?: number;

  @IsOptional()
  @IsNumber()
  avg_weight_kg?: number;

  @IsOptional()
  @IsNumber()
  feed_kg?: number;

  @IsOptional()
  @IsNumber()
  water_liter?: number;

  @IsOptional()
  @IsString()
  notes?: string;
}