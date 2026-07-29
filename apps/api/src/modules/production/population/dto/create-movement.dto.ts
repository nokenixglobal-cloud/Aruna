//======================================================================
// D:\aruna\apps\api\src\modules\production\population\dto\create-movement.dto.ts
//======================================================================

import {
  IsUUID,
  IsString,
  IsOptional,
  IsNumber,
  IsDateString,
} from 'class-validator';

export class CreateMovementDto {
  @IsUUID()
  batch_id: string;

  @IsUUID()
  unit_uuid: string;

  @IsDateString()
  movement_date: string;

  @IsString()
  movement_type: string;
  // IN / OUT / DEATH / TRANSFER / ADJUSTMENT / HARVEST

  @IsNumber()
  qty: number;

  @IsOptional()
  @IsNumber()
  avg_weight_kg?: number;

  @IsOptional()
  @IsUUID()
  from_warehouse_id?: string;

  @IsOptional()
  @IsUUID()
  to_warehouse_id?: string;

  @IsOptional()
  @IsString()
  reference_no?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}