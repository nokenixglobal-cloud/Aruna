//======================================================================
// D:\aruna\apps\api\src\modules\production\population\dto\create-cost.dto.ts
//======================================================================

import {
  IsUUID,
  IsString,
  IsOptional,
  IsNumber,
  IsDateString,
} from 'class-validator';

export class CreateCostDto {
  @IsUUID()
  batch_id: string;

  @IsUUID()
  unit_uuid: string;

  @IsDateString()
  cost_date: string;

  @IsString()
  cost_type: string;

  @IsNumber()
  amount: number;

  @IsOptional()
  @IsString()
  notes?: string;
}