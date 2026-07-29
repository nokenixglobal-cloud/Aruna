//======================================================================
// D:\aruna\apps\api\src\modules\production\population\dto\create-population.dto.ts
// SEMPURNAKAN
//======================================================================

import {
  IsUUID,
  IsString,
  IsOptional,
  IsNumber,
  IsDateString,
  IsArray,
  IsNotEmpty,
} from 'class-validator';

import { Type } from 'class-transformer';

export class CreatePopulationDto {
  //====================================================
  // ROUTE PARAM
  //====================================================

  @IsOptional()
  @IsUUID()
  unit_uuid?: string;

  //====================================================
  // IDENTITAS BATCH
  //====================================================

  @IsString()
  @IsNotEmpty()
  batch_code: string;

  @IsOptional()
  @IsString()
  batch_name?: string;

  //====================================================
  // MASTER DATA
  //====================================================

  @IsOptional()
  @IsUUID()
  animal_category_id?: string;

  @IsOptional()
  @IsUUID()
  animal_type_id?: string;

  @IsOptional()
  @IsUUID()
  source_type_id?: string;

  @IsOptional()
  @IsUUID()
  supplier_uuid?: string;

  @IsOptional()
  @IsUUID()
  warehouse_id?: string;

  @IsOptional()
  @IsUUID()
  product_unit_id?: string;

  //====================================================
  // TANGGAL
  //====================================================

  @IsOptional()
  @IsDateString()
  entry_date?: string;

  //====================================================
  // QTY
  //====================================================

  @Type(() => Number)
  @IsNumber()
  start_qty: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  avg_age_days?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  avg_weight_kg?: number;

  //====================================================
  // BIAYA
  //====================================================

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  purchase_total?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  transport_total?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  other_cost_total?: number;

  //====================================================
  // CATATAN
  //====================================================

  @IsOptional()
  @IsString()
  notes?: string;

  //====================================================
  // MEDIA
  //====================================================

  @IsOptional()
  @IsString()
  document_url?: string;

  @IsOptional()
  @IsString()
  image_url?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  gallery?: string[];

  @IsOptional()
  @IsString()
  video_url?: string;
}