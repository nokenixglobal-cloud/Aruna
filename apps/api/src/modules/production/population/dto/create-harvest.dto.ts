//======================================================================
// D:\aruna\apps\api\src\modules\production\population\dto\create-harvest.dto.ts
//======================================================================

import {
  IsUUID,
  IsOptional,
  IsNumber,
  IsDateString,
  IsString,
} from 'class-validator';

export class CreateHarvestDto {
  @IsUUID()
  batch_id: string;

  @IsUUID()
  unit_uuid: string;

  @IsDateString()
  harvest_date: string;

  @IsNumber()
  qty: number;

  @IsOptional()
  @IsNumber()
  total_weight_kg?: number;

  @IsOptional()
  @IsNumber()
  avg_weight_kg?: number;

  @IsOptional()
  @IsNumber()
  price_total?: number;

  @IsOptional()
  @IsString()
  buyer_name?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}