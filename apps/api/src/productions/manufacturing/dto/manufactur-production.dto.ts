//==============================================================
// apps\api\src\productions\manufacturing\dto\manufactur-production.dto.ts
//==============================================================

import {
  IsIn,
  IsOptional,
  IsString,
} from 'class-validator';

export class ProductionListDto {
  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsString()
  keyword?: string;
}

export class UpdateProductionStatusDto {
  @IsString()
  @IsIn([
    'queue',
    'process',
    'qc',
    'packing',
    'done',
    'completed',
  ])
  status: string;
}